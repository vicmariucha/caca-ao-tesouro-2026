import type { GameConfig, GameProgress } from './types';

/**
 * Todos os dados iniciais da missão.
 * As edições feitas no /admin ficam no localStorage e têm prioridade sobre
 * este arquivo até alguém clicar em "Restaurar Padrões".
 *
 * Atenção: a letra maiúscula fora do lugar em cada enigma (ex.: "esCuro") é
 * proposital. Ela é a letra escondida da pista.
 */
export const defaultConfig: GameConfig = {
  pin: '2027',
  title: 'Caça ao Tesouro 26',
  subtitle: 'Família Raulinos',
  location: 'Sorocaba — Vale do Lago, Bloco M17',
  originCode: 'VALE DO LAGO // BLOCO M17',

  lock: {
    enabled: true,
    target: '2027-01-01T00:00:00-03:00',
  },

  videos: {
    agentM: '/videos/agente-m.mp4',
    bianca: '/videos/bianca.mp4',
  },

  transcript:
    'Saudações, Raulinos. Aqui é o Agente M. Há exatamente um ano, vocês foram convocados para uma missão de extrema importância: encontrar um tesouro escondido nesta casa. O desafio não foi fácil. Vocês enfrentaram enigmas que pareciam impossíveis de serem solucionados. Mas, contra todas as probabilidades, vocês conseguiram. Trabalhando juntos, encontraram o tesouro e cumpriram a missão que permitiu a chegada de 2026. Raulinos, escutem bem... eu preciso da ajuda de vocês mais uma vez. Há algumas semanas, nossos sistemas interceptaram uma mensagem criptografada, transmitida de um lugar extremamente distante. Sua origem permanece desconhecida, e seu conteúdo, um mistério. Tudo o que sabemos é que essa mensagem carrega informações de importância incalculável. Nem os melhores agentes da CIA, FBI e Interpol foram capazes de decifrá-la. Até que nossas investigações revelaram algo inesperado. A chave para desvendar a mensagem... está na cidade de Sorocaba. Mais precisamente, no bloco M17 do Vale do Lago. Nossas análises indicam que, mais uma vez, pistas foram espalhadas pela casa onde vocês estão. Juntas, elas revelarão a chave para a verdade que buscamos. Raulinos e agregados... o destino dessa missão está em suas mãos. Há um ano atrás, vocês provaram que são capazes de realizar o impossível. Agora, preciso que façam isso mais uma vez. Encontrem as pistas. Decifrem os enigmas. Descubram a mensagem. Vocês são a nossa última esperança. Boa sorte.',

  clues: [
    {
      type: 'Geral',
      letter: 'A',
      location: 'Lareira (entre as lenhas)',
      text: 'Enquanto durmo, sou frio e silencioso. Quando Acordo, danço, ilumino e aqueço. Procurem entre aqueles que me dão vida.',
      hint: 'Lembra de algo que precisa de lenha para funcionar?',
      image: '',
    },
    {
      type: 'Familiar',
      letter: 'C',
      location: 'Despensa ou armário da cozinha (atrás do pacote de arroz)',
      text: 'Existem labirintos que se repetem em espelhos distantes. Duas equipes aguardavam no mesmo nome, mas sob tetos diferentes, enquanto a voz que sabia a verdade silenciava no esCuro. Hoje, o encontro finalmente acontece onde a base da mesa descansa seca, aguardando o fogo.',
      hint: 'Se quiserem achar sem atravessar Sorocaba, confiram onde ficam os grãos secos na cozinha.',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'N',
      location: 'Boneco de Dinossauro na área da piscina',
      text: 'Não perteNço a este tempo, embora tenha nascido nele. Minha existência é uma imitação, e minha verdadeira forma permanece desconhecida.',
      hint: 'Ele é bem antigo… e hoje vigia a área da piscina.',
      image: '',
    },
    {
      type: 'Familiar',
      letter: 'A',
      location: 'Embaixo da escada (pa cá pa lá)',
      text: 'Um guia improviso já nos provou que a convicção vale mais do que a geografia. Entre opostos repetidos sem descanso, ninguém soube para onde ir, e mesmo assim a história ficou para sempre. Esqueçam a esquerda e a direita: olhem sob a estrutura que une dois Andares.',
      hint: 'Pra cá, pra lá… e bem embaixo de quem liga o térreo ao segundo andar.',
      image: '',
    },
    {
      type: 'Geral',
      letter: 'I',
      location: 'Churrasqueira',
      text: 'Sou palco de um rItual tão antigo quanto a própria civilização. Nele, a paciência é recompensada e o tempo determina o resultado. Meu trabalho termina quando a espera se transforma em celebração.',
      hint: 'Onde o fogo trabalha devagar nos domingos em família.',
      image: '',
    },
    {
      type: 'Familiar',
      letter: 'B',
      location: 'Mesa da sala de jantar (onde a família ora antes das refeições)',
      text: 'Muito antes de caminhar sobre duas rodas, um pequeno gesto elevou ao alto a primeira gratidão desta casa. Com um frasco erguido aos céus, nasceu uma Benção que virou história.',
      hint: 'Onde a família se reúne para agradecer antes de comer.',
      image: '',
    },
  ],

  password: 'BIANCA',

  finalClue: {
    type: 'Familiar',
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
    text: 'São dois! A família Raulinos vai crescer em dobro: vêm aí os gêmeos.',
    image: '',
  },
};

export const defaultProgress: GameProgress = {
  stage: 'lock',
  solved: 0,
  hints: [],
  finalFileRevealed: false,
};
