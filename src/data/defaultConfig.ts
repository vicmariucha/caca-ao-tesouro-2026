import type { Clue, GameConfig, GameProgress } from './types';

export const emptyClue: Clue = { type: 'Geral', letter: '', location: '', text: '', hint: '', image: '' };

/**
 * Todos os dados iniciais da missão.
 * As edições feitas no /admin ficam no localStorage e têm prioridade sobre
 * este arquivo até alguém clicar em "Restaurar padrões".
 *
 * Nos enigmas, o trecho entre colchetes ("[a]cordo") aparece em vermelho,
 * sem os colchetes. É a letra escondida da pista.
 */
export const defaultConfig: GameConfig = {
  pin: '2027',
  title: '',
  subtitle: 'Família Raulino',
  location: 'Sorocaba — Vale do Lago, Bloco M17',
  originCode: 'VALE DO LAGO // BLOCO M17',

  lock: {
    enabled: true,
    target: '2027-01-01T00:00:00-03:00',
  },

  videos: {
    agentM: '/videos/agente-m.mp4',
    bianca: '/videos/bianca.mp4',
    // A explosão começa em 2:24,5 de um vídeo de 2:28,65.
    blastLead: 4.15,
  },

  transcript:
    'Saudações, Raulinos. Aqui é o Agente M. Há exatamente um ano, vocês foram convocados para uma missão de extrema importância: encontrar um tesouro escondido nesta casa. O desafio não foi fácil. Vocês enfrentaram enigmas que pareciam impossíveis de serem solucionados. Mas, contra todas as probabilidades, vocês conseguiram. Trabalhando juntos, encontraram o tesouro e cumpriram a missão que permitiu a chegada de 2026. Raulinos, escutem bem... eu preciso da ajuda de vocês mais uma vez. Há algumas semanas, nossos sistemas interceptaram uma mensagem criptografada, transmitida de um lugar extremamente distante. Sua origem permanece desconhecida, e seu conteúdo, um mistério. Tudo o que sabemos é que essa mensagem carrega informações de importância incalculável. Nem os melhores agentes da CIA, FBI e Interpol foram capazes de decifrá-la. Até que nossas investigações revelaram algo inesperado. A chave para desvendar a mensagem... está na cidade de Sorocaba. Mais precisamente, no bloco M17 do Vale do Lago. Nossas análises indicam que, mais uma vez, pistas foram espalhadas pela casa onde vocês estão. Juntas, elas revelarão a chave para a verdade que buscamos. Raulinos e agregados... o destino dessa missão está em suas mãos. Há um ano atrás, vocês provaram que são capazes de realizar o impossível. Agora, preciso que façam isso mais uma vez. Encontrem as pistas. Decifrem os enigmas. Descubram a mensagem. Vocês são a nossa última esperança. Boa sorte.',

  clues: [
    {
      type: 'Geral',
      letter: 'A',
      location: 'Entregue pelo Agente M. Resposta: lareira',
      text: 'Enquanto durmo, sou frio e silencioso. Quando [a]cordo, danço, ilumino e aqueço. Procurem entre aqueles que me dão vida.',
      hint: 'Lembra de algo que precisa de lenha para funcionar?',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'C',
      location: 'Escondida na lareira. Resposta: plaquinha da cozinha',
      text: 'Em uma língua que não é a nossa, um desejo de proteção repousa sobre este lar. Mas a verdadeira revelação não está nas palavras, e sim naquilo que elas es[c]ondem.',
      hint: 'Procurem na cozinha uma plaquinha com uma frase em outro idioma.',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'N',
      location: 'Escondida na plaquinha da cozinha. Resposta: dinossauro perto da piscina',
      text: 'Não perte[n]ço a este tempo, embora tenha nascido nele. Minha existência é uma imitação, e minha verdadeira forma permanece desconhecida.',
      hint: 'Ele é bem antigo… e hoje vigia a área da piscina.',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'A',
      location: 'Escondida no dinossauro perto da piscina. Resposta: pia do banheiro principal',
      text: 'Acima de mim, tudo se renova. [A]baixo de mim, tudo segue seu caminho. Entre esses dois mundos, um segredo repousa.',
      hint: 'Pensem na água: por cima ela chega limpa, por baixo vai embora pelo cano. Em qual cômodo?',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'I',
      location: 'Escondida na pia do banheiro principal. Resposta: churrasqueira',
      text: 'Sou palco de um r[i]tual tão antigo quanto a própria civilização. Nele, a paciência é recompensada e o tempo determina o resultado. Meu trabalho termina quando a espera se transforma em celebração.',
      hint: 'Onde o fogo trabalha devagar nos domingos em família.',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'B',
      location: 'Escondida na churrasqueira. Resposta: escudo do Capitão América',
      text: 'Antes de ser forte, fui considerado fraco. Não foi minha força [b]ruta que me tornou digno, mas meus princípios.',
      hint: 'Um soldado franzino que virou super-herói. O que ele carrega no braço?',
      image: '',
    },
  ],

  passwordClue: {
    text: 'O código esconde um nome.\nNOME + 27',
    hint: 'Reorganizem as seis letras até formar um nome. Depois completem com o número 27.',
    location: 'Escondida no escudo do Capitão América',
  },
  password: 'BIANCA27',

  finalClue: {
    type: 'Geral',
    letter: '',
    location: 'Chave da moto no fundo da piscina -> Baú da moto (revelação dos gêmeos)',
    text: `Raulinos... ainda não acabou. Existe mais um segredo a ser descoberto.
Para encontrá-lo, procurem aquele que percorre grandes distâncias sem jamais caminhar.
Sobre duas rodas ele viaja, mas é atrás de si que guarda aquilo que vocês procuram.
Para libertá-lo, procurem nas profundezas onde o céu se reflete, mas as estrelas jamais afundam.`,
    hint: '',
    image: '',
  },

  closing:
    'Raulinos e agregados, a mensagem foi decifrada e a missão está completa. Mais uma vez, vocês provaram que juntos são capazes do impossível. A chegada de 2027 está autorizada. Feliz Ano Novo!',

  finalFile: {
    text: 'São dois! A família Raulino vai crescer em dobro: vêm aí os gêmeos.',
    image: '',
  },

  labels: {
    classification: 'CLASSIFICAÇÃO: ULTRASSECRETO',
    lockStatus: 'PROTOCOLO DE BLOQUEIO ATIVO // LIBERAÇÃO AGENDADA',
    unlocked: 'TRANSMISSÃO LIBERADA',
    openButton: 'Acessar transmissão do Agente M',
    destroyedTitle: 'ARQUIVO DESTRUÍDO',
    destroyedText: 'Esta mensagem se autodestruiu e não pode mais ser acessada. Só a transcrição sobreviveu.',
    startButton: 'Iniciar missão',
    slotsTitle: 'Código interceptado',
    letterLabel: 'Letra encontrada',
    letterButton: 'Registrar letra',
    letterDenied: 'ACESSO NEGADO // LETRA NÃO CONFERE',
    hintButton: 'Solicitar apoio do Agente M',
    hintTitle: 'Apoio do Agente M',
    granted: 'ACESSO CONCEDIDO',
    allSolved: 'Código completo. Encontrem a última pista na casa.',
    anagramOpenButton: 'Encontramos a última pista',
    anagramTitle: 'Decifragem final',
    passwordPrompt: 'Sigam a última pista e montem a senha.',
    passwordButton: 'Validar senha',
    passwordDenied: 'ACESSO NEGADO // COMBINAÇÃO INVÁLIDA',
    biancaTitle: 'Transmissão da Agente B',
    biancaButton: 'Abrir última transmissão',
    finalTitle: 'Última transmissão',
    doneButton: 'Confirmar missão cumprida',
    doneHeadline: '2027',
    revealButton: 'Revelar arquivo final no telão',
  },

  options: {
    highlightLetters: true,
    showCategory: false,
    typingEffect: true,
    selfDestruct: true,
    showTranscript: true,
    showPasswordClue: false,
    finalStage: true,
    doubleConfirm: true,
    scanlines: true,
  },

  appearance: {
    accent: '#00e5ff',
    textScale: 100,
  },

  sound: {
    volume: 80,
    ambient: true,
    typing: true,
  },
};

export const defaultProgress: GameProgress = {
  stage: 'lock',
  solved: 1,
  hintsEnabled: false,
  hints: [],
  videoDestroyed: false,
  finalFileRevealed: false,
  broadcast: '',
};
