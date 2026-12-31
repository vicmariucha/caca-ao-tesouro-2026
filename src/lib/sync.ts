import type { MqttClient } from 'mqtt';
import { useSyncExternalStore } from 'react';
import type { GameConfig, GameProgress } from '../data/types';
import { applyRemote, getState, LOCAL_IMAGE, subscribe } from '../hooks/useGame';

/**
 * Controle remoto sem banco de dados.
 *
 * O computador da festa cria uma sala e continua sendo o dono dos dados. O
 * celular entra com o código, e os dois trocam mensagens por servidores MQTT
 * públicos e gratuitos. Tudo vai criptografado com uma chave tirada do código,
 * que nunca é enviado.
 *
 * As mensagens saem pelos três servidores ao mesmo tempo. Basta um funcionar.
 */
const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://mqtt.eclipseprojects.io:443/mqtt',
];

const ROOM_KEY = 'raulino27.sala';
const CODE_LENGTH = 10;
/** Sem 0/O, 1/I/L, para ninguém errar ao digitar. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const PING_EVERY = 5000;
const PEER_TIMEOUT = 16000;

type Role = 'host' | 'remote';
interface Room {
  code: string;
  role: Role;
}

type Message = { id: string; from: string } & (
  | { type: 'ping'; hash: number }
  | { type: 'pong'; progress: GameProgress; hash: number }
  | { type: 'full'; config: GameConfig; progress: GameProgress }
  | { type: 'patch'; config?: Partial<GameConfig>; progress?: Partial<GameProgress> }
);
type Outgoing = Message extends infer M ? (M extends Message ? Omit<M, 'id' | 'from'> : never) : never;

export interface SyncStatus {
  room: Room | null;
  /** Quantos dos servidores estão conectados. */
  servers: number;
  /** O outro aparelho respondeu nos últimos segundos. */
  peer: boolean;
  /** Celular: já recebeu os dados do computador. */
  ready: boolean;
}

// ---------------------------------------------------------------- estado

const me = crypto.randomUUID?.() ?? String(Math.random());
let status: SyncStatus = { room: null, servers: 0, peer: false, ready: false };
const watchers = new Set<() => void>();

/** Só uma aba fica conectada; as outras do mesmo navegador recebem o estado dela por aqui. */
const tabs = 'BroadcastChannel' in window ? new BroadcastChannel('raulino27.sala') : null;
let connectedTab = false;

function setStatus(patch: Partial<SyncStatus>) {
  const next = { ...status, ...patch };
  if (Object.entries(next).every(([key, value]) => status[key as keyof SyncStatus] === value)) return;
  status = next;
  watchers.forEach((watcher) => watcher());
  shareStatus();
}

function shareStatus() {
  const { servers, peer, ready } = status;
  if (connectedTab) tabs?.postMessage({ servers, peer, ready });
}

if (tabs) {
  tabs.onmessage = ({ data }) => {
    if (data === 'pergunta') shareStatus();
    else if (!connectedTab && status.room) setStatus(data as Partial<SyncStatus>);
  };
}

export const useSyncStatus = () =>
  useSyncExternalStore(
    (watcher) => {
      watchers.add(watcher);
      return () => watchers.delete(watcher);
    },
    () => status,
  );

function readRoom(): Room | null {
  try {
    const room = JSON.parse(localStorage.getItem(ROOM_KEY) ?? 'null') as Room | null;
    return room?.code && (room.role === 'host' || room.role === 'remote') ? room : null;
  } catch {
    return null;
  }
}

function writeRoom(room: Room | null) {
  try {
    if (room) localStorage.setItem(ROOM_KEY, JSON.stringify(room));
    else localStorage.removeItem(ROOM_KEY);
  } catch {
    /* sem localStorage, a sala vale só até recarregar */
  }
}

export const cleanCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CODE_LENGTH);
export const isCodeComplete = (value: string) => cleanCode(value).length === CODE_LENGTH;
export const formatCode = (code: string) => (code.length > 5 ? `${code.slice(0, 5)}-${code.slice(5)}` : code);

// ---------------------------------------------------------------- criptografia

async function digest(text: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

async function openKeys(code: string) {
  const topicHash = await digest(`raulino/sala/${code}`);
  const key = await crypto.subtle.importKey('raw', await digest(`raulino/chave/${code}`), 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);
  const hex = [...topicHash.slice(0, 16)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return { key, topic: `raulino27/${hex}` };
}

// ---------------------------------------------------------------- comparação dos dados

/** Imagens enviadas são grandes demais: viajam só como um aviso (LOCAL_IMAGE). */
const withoutImages = <T>(value: T): T =>
  JSON.parse(
    JSON.stringify(value, (_, item) => (typeof item === 'string' && item.startsWith('data:') ? LOCAL_IMAGE : item)),
  );

function hashOf(value: unknown): number {
  const text = JSON.stringify(value);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = (hash * 33 + text.charCodeAt(i)) | 0;
  return hash;
}

type Snapshot = Record<string, string>;
const snapshot = (value: object): Snapshot =>
  Object.fromEntries(Object.entries(withoutImages(value)).map(([key, item]) => [key, JSON.stringify(item)]));

/** Só os campos que mudaram desde `before`. */
function changed(before: Snapshot, after: Snapshot): Record<string, unknown> | undefined {
  const keys = Object.keys(after).filter((key) => after[key] !== before[key]);
  return keys.length ? Object.fromEntries(keys.map((key) => [key, JSON.parse(after[key])])) : undefined;
}

// ---------------------------------------------------------------- conexão

/** Liga a sala nesta aba. Devolve a função que desliga. */
function connect(room: Room): () => void {
  const isHost = room.role === 'host';
  let closed = false;
  let clients: MqttClient[] = [];
  let keys: Awaited<ReturnType<typeof openKeys>> | null = null;
  let ready = isHost;
  let lastPeer = 0;
  let lastEdit = 0;
  let editTimer = 0;
  const seen = new Set<string>();

  let sentConfig = snapshot(getState().config);
  let sentProgress = snapshot(getState().progress);

  const configHash = () => hashOf(withoutImages(getState().config));

  const send = async (message: Outgoing) => {
    if (!keys || closed) return;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(JSON.stringify({ ...message, id: crypto.randomUUID(), from: me }));
    const secret = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keys.key, plain));
    const packet = new Uint8Array(iv.length + secret.length);
    packet.set(iv);
    packet.set(secret, iv.length);
    // Edições esperam a conexão voltar; "estou aqui" antigo não interessa a ninguém.
    const keep = message.type === 'patch';
    for (const client of clients) {
      if (client.connected || keep) client.publish(keys.topic, packet as never, { qos: keep ? 1 : 0 });
    }
  };

  const sendFull = () => {
    const { config, progress } = getState();
    void send({ type: 'full', config: withoutImages(config), progress });
  };
  const sendPong = () => void send({ type: 'pong', progress: getState().progress, hash: configHash() });
  const sendPing = () => void send({ type: 'ping', hash: ready ? configHash() : 0 });

  /** Envia o que mudou aqui desde a última troca. */
  const flush = () => {
    window.clearTimeout(editTimer);
    editTimer = 0;
    if (!ready) return;
    const nextConfig = snapshot(getState().config);
    const nextProgress = snapshot(getState().progress);
    const config = changed(sentConfig, nextConfig) as Partial<GameConfig> | undefined;
    const progress = changed(sentProgress, nextProgress) as Partial<GameProgress> | undefined;
    if (!config && !progress) return;
    sentConfig = nextConfig;
    sentProgress = nextProgress;
    lastEdit = Date.now();
    void send({ type: 'patch', config, progress });
  };

  let applying = false;
  const receive = (config?: Partial<GameConfig>, progress?: Partial<GameProgress>) => {
    // Antes de aceitar dados de fora, envia o que ainda estava na fila daqui.
    flush();
    applying = true;
    applyRemote(config, progress, isHost ? '' : LOCAL_IMAGE);
    applying = false;
    sentConfig = snapshot(getState().config);
    sentProgress = snapshot(getState().progress);
  };

  const handle = (message: Message) => {
    lastPeer = Date.now();
    setStatus({ peer: true });
    if (isHost) {
      if (message.type === 'ping') {
        flush();
        if (message.hash === configHash()) sendPong();
        else if (message.hash === 0 || Date.now() - lastEdit > 1500) sendFull();
      } else if (message.type === 'patch') {
        receive(message.config, message.progress);
        // Confirma: quem controla passa a ver exatamente o que está no computador.
        sendPong();
      }
      return;
    }
    // Logo depois de uma edição daqui, uma resposta antiga desfaria o que foi digitado.
    const editing = editTimer !== 0 || Date.now() - lastEdit < 1500;
    if (message.type === 'full' && !(ready && editing)) {
      if (!ready) {
        // Primeira resposta: os dados do computador valem mais do que os daqui.
        sentConfig = snapshot(getState().config);
        sentProgress = snapshot(getState().progress);
        ready = true;
      }
      receive(message.config, message.progress);
      setStatus({ ready: true });
    } else if (message.type === 'patch' && ready) {
      receive(message.config, message.progress);
    } else if (message.type === 'pong' && ready && !editing) {
      receive(undefined, message.progress);
    }
  };

  const onPacket = async (packet: Uint8Array) => {
    if (!keys || closed) return;
    try {
      const bytes = new Uint8Array(packet);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, keys.key, bytes.slice(12));
      const message = JSON.parse(new TextDecoder().decode(plain)) as Message;
      // A mesma mensagem chega por até três servidores.
      if (closed || message.from === me || seen.has(message.id)) return;
      seen.add(message.id);
      if (seen.size > 500) seen.delete(seen.values().next().value!);
      handle(message);
    } catch {
      /* mensagem de outra origem ou corrompida: ignora */
    }
  };

  const unsubscribe = subscribe(() => {
    if (applying || !ready) return;
    // Progresso vai na hora; texto digitado espera uma pausa curta.
    if (changed(sentProgress, snapshot(getState().progress))) {
      flush();
    } else if (changed(sentConfig, snapshot(getState().config))) {
      window.clearTimeout(editTimer);
      editTimer = window.setTimeout(flush, 500);
    }
  });

  const countServers = () => setStatus({ servers: clients.filter((client) => client.connected).length });

  void (async () => {
    const [{ default: mqtt }, opened] = await Promise.all([import('mqtt'), openKeys(room.code)]);
    if (closed) return;
    keys = opened;
    clients = BROKERS.map((url) => {
      const client = mqtt.connect(url, { reconnectPeriod: 3000, connectTimeout: 8000, keepalive: 30, clean: true });
      client.on('connect', () => {
        client.subscribe(opened.topic, { qos: 1 }, () => (isHost ? sendPong() : sendPing()));
        countServers();
      });
      client.on('close', countServers);
      client.on('error', countServers);
      client.on('message', (_, packet) => void onPacket(packet));
      return client;
    });
  })();

  // Só o celular pergunta: abas em segundo plano no computador têm relógio lento,
  // mas respondem na hora quando chega mensagem.
  const timer = window.setInterval(() => {
    if (!isHost) sendPing();
    if (Date.now() - lastPeer > PEER_TIMEOUT) setStatus({ peer: false });
  }, PING_EVERY);
  const onVisible = () => {
    if (document.visibilityState !== 'visible' || isHost) return;
    clients.forEach((client) => !client.connected && client.reconnect());
    sendPing();
  };
  document.addEventListener('visibilitychange', onVisible);

  return () => {
    flush();
    closed = true;
    unsubscribe();
    window.clearInterval(timer);
    window.clearTimeout(editTimer);
    document.removeEventListener('visibilitychange', onVisible);
    clients.forEach((client) => client.end(true));
  };
}

// ---------------------------------------------------------------- abas

let release: (() => void) | null = null;

/** Só uma aba por navegador conversa com os servidores; as outras seguem pelo localStorage. */
function start() {
  release?.();
  release = null;
  connectedTab = false;
  const room = readRoom();
  setStatus({ room, servers: 0, peer: false, ready: room?.role === 'host' });
  if (!room || !crypto.subtle) return;

  const abort = new AbortController();
  let disconnect: (() => void) | null = null;
  let finish = () => {};
  const run = () => {
    connectedTab = true;
    disconnect = connect(room);
    return new Promise<void>((resolve) => (finish = resolve));
  };
  if (navigator.locks) {
    navigator.locks.request('raulino27.sala', { signal: abort.signal }, run).catch(() => {});
  } else {
    void run();
  }
  tabs?.postMessage('pergunta');
  release = () => {
    abort.abort();
    disconnect?.();
    finish();
  };
}

export const sync = {
  /** Este é o computador da festa: cria a sala. */
  createRoom() {
    const random = crypto.getRandomValues(new Uint32Array(CODE_LENGTH));
    writeRoom({ code: [...random].map((n) => ALPHABET[n % ALPHABET.length]).join(''), role: 'host' });
    start();
  },
  /** Este é o celular: entra na sala do computador. */
  joinRoom(code: string) {
    writeRoom({ code: cleanCode(code), role: 'remote' });
    start();
  },
  leaveRoom() {
    release?.();
    release = null;
    writeRoom(null);
    start();
  },
};

/** Chamado uma vez ao abrir o site. Reconecta sozinho se já havia uma sala. */
export function startSync() {
  // Link do tipo /admin#sala=CODIGO, copiado do painel do computador.
  const linked = location.hash.match(/^#sala=([\w-]+)$/)?.[1];
  if (linked) {
    history.replaceState(null, '', location.pathname);
    if (isCodeComplete(linked) && readRoom()?.role !== 'host') {
      writeRoom({ code: cleanCode(linked), role: 'remote' });
    }
  }
  window.addEventListener('storage', (event) => {
    if (event.key === ROOM_KEY || event.key === null) start();
  });
  start();
}
