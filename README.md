# Missão de Ano Novo — Família Raulino

Missão em grupo, feita para uma TV espelhada. React + Vite + Tailwind CSS + TypeScript.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
npm run dev
```

- Jogo: <http://localhost:5173>
- Administração: <http://localhost:5173/admin> (PIN padrão: `2027`)

Depois do `npm install`, o jogo funciona sem internet, desde que os vídeos sejam locais. Deixe o terminal aberto durante a festa.

## Onde colocar os vídeos

Dentro de `public/videos/`, com estes nomes:

| Arquivo | Etapa |
| --- | --- |
| `agente-m.mp4` | Transmissão inicial |
| `bianca.mp4` | Vídeo da Agente B |

Use MP4 com vídeo H.264 e áudio AAC. Vídeo de iPhone (`.MOV`, HEVC) pode não abrir no Chrome. Para converter com o ffmpeg:

```bash
ffmpeg -i original.mov -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -movflags +faststart bianca.mp4
```

Para conferir: `/admin` > Vídeos > **Testar vídeo**. Também dá para usar um link direto de MP4 ou do YouTube, mas o YouTube depende da internet e mostra o título do vídeo na tela.

No GitHub, cada arquivo pode ter até 100 MB (25 MB se enviado pelo site). Se o `.mp4` não existir, o jogo procura o mesmo nome com `.mov`.

## Publicar no Vercel

O build cria a página `/admin` e o `vercel.json` redireciona os demais endereços para o jogo. Depois de enviar os arquivos ao GitHub, o Vercel publica sozinho.

O que você edita no `/admin` fica salvo no navegador em que editou. Para mudar o computador da festa a partir de outro aparelho, use o controle pelo celular ou exporte em **Dados** e importe lá. Para mudar o padrão de todos, edite `src/data/defaultConfig.ts`.

## Como usar o `/admin`

- **Ao vivo:** liberar ou esconder o apoio do Agente M (começa oculto), cronômetro, etapa atual, liberar pista, resetar e mandar um recado do Agente M para a tela.
- **Pistas:** editar, adicionar, duplicar, reordenar e excluir pistas; pista da senha e senha.
- **Vídeos e final:** vídeos, última transmissão (pode ser desligada), encerramento e arquivo final.
- **Textos:** nome da família, transcrição e todos os botões e avisos das telas.
- **Aparência e som:** cor, tamanho dos textos, efeitos, volume e teste de cada som.
- **Dados:** exportar, importar, restaurar os padrões e trocar o PIN.

Respostas, enigmas e locais ficam borrados até você clicar em **Mostrar respostas** ou no próprio campo.

### Controlar sem mostrar spoiler na TV

Espelhar mostra tudo o que está na tela do notebook. Para usar o `/admin` durante a festa, troque para **estender** a tela (Windows: `Win + P` > Estender), deixe o jogo na TV e o `/admin` no notebook. As duas janelas ficam sincronizadas, desde que estejam no **mesmo navegador do mesmo computador**.

## Como as pistas avançam

A letra da Pista 1 já vem registrada, porque aparece no vídeo do Agente M. A tela mostra a Pista 1; o grupo a segue, acha a Pista 2 na casa e digita a letra dela. Só então a Pista 2 aparece na tela, e assim por diante. A Pista 7 (senha) também não aparece na tela, a menos que você ligue essa opção em **Pistas**.

## Controlar pelo celular

1. No computador da festa: `/admin` > **Ao vivo** > **Controle pelo celular** > **Gerar código**.
2. No celular: abra o `/admin` do site publicado, entre com o PIN e digite o código em **Este é o celular**.

Funciona com o jogo no Vercel ou em `localhost`, e o celular pode estar no 4G. O computador precisa ter internet e o jogo aberto. Não há banco de dados: as mudanças vão criptografadas por servidores MQTT públicos (EMQX, HiveMQ e Eclipse), que não têm garantia de funcionamento. Se todos caírem, o jogo continua normalmente e só o controle remoto para.

## Vídeo que se autodestrói

O vídeo do Agente M só passa uma vez: perto do fim aparece uma contagem, a tela explode e o arquivo fica inacessível, mesmo recarregando a página. Para ver de novo num ensaio, use `/admin` > **Ao vivo** > **Vídeo do Agente M**, ou resete o progresso. Se trocar o vídeo, ajuste em **Vídeos e final** quando a explosão começa. Para desligar: **Aparência e som** > **Autodestruir o vídeo**.

## Ensaio e checklist

1. Em `/admin`, clique em **Adiantar para agora** e jogue do começo ao fim, com som, na TV.
2. Teste os dois vídeos.
3. Clique em **Resetar progresso da festa**.
4. Clique em **Voltar para a meia-noite de 01/01/2027** e confira se o bloqueio está ativo. O reset **não** faz isso sozinho.
5. Clique em **Exportar JSON** e guarde uma cópia.
6. Desligue a suspensão automática do computador.

O cronômetro usa o relógio do computador: deixe a hora em ajuste automático.

## Bom saber

- As edições ficam no `localStorage`, separado por navegador e por endereço. Para passar para outro computador, use Exportar e Importar JSON (os arquivos de vídeo vão à parte). Não use janela anônima.
- Se a porta 5173 estiver ocupada, o Vite avisa e para. Feche o outro terminal em vez de trocar a porta, senão as edições não aparecem.
- Nos enigmas, a letra entre colchetes (`es[c]ondem`) aparece em vermelho, sem os colchetes.
- O PIN só evita curiosos: quem abrir o código do site consegue ver as respostas.

## Estrutura

```
src/
  data/        defaultConfig.ts (todos os dados iniciais) e tipos
  hooks/       useGame (estado, regras e localStorage) e useNow
  pages/       GamePage e AdminPage
  components/  peças do HUD, stages/ (uma tela por etapa) e admin/
  lib/         áudio, tempo, texto, vídeo e imagem
```