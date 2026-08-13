# STANISLAUSKI — site comercial

Site de **serviços** de Victor Soffi (STANISLAUSKI): integrações, IA aplicada e
infraestrutura. É o par comercial do portfólio técnico — o portfólio fala com
recrutador, este site fala com quem vai **contratar**.

- **Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · three.js (R3F) · Motion · Lenis
- **Idiomas:** `pt` (padrão) e `en`, gerados estaticamente
- **Contato:** WhatsApp e e-mail diretos — sem backend, sem formulário, sem banco

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm build && pnpm start
pnpm typecheck
```

---

## Onde mexer no conteúdo

Quase tudo o que você vai querer editar está em `content/`, não nos componentes.

| Arquivo | O que tem |
| --- | --- |
| `content/site.ts` | Contatos, WhatsApp, links, lista de casos, tags de stack. **Nada disso é traduzido.** |
| `content/dictionaries/pt.ts` | Todo o texto em português |
| `content/dictionaries/en.ts` | Todo o texto em inglês |
| `content/dictionaries/types.ts` | O contrato das duas línguas |

`types.ts` é proposital: se você adicionar uma chave lá e esquecer de traduzir,
**o build quebra**. É a trava que impede um idioma de ficar órfão do outro.

### Adicionar um caso novo

1. Em `content/site.ts`: acrescente o id em `CaseId` e um objeto em `cases`
   (ano, link, repositório, imagem, stack).
2. Em `pt.ts` e `en.ts`: acrescente o mesmo id em `work.items`.

O TypeScript aponta o que faltou nos dois arquivos.

### Trocar telefone ou e-mail

Só em `content/site.ts` → `site`. Todo link de WhatsApp e `mailto` da página
sai dali. O número fica em formato E.164 sem sinais (`5541988887251`), como o
`wa.me` exige.

---

## A travessia

A página não é um documento com fundo animado: é uma **travessia**. A rolagem
move a câmera por um corredor de placa de circuito e a informação de cada
**estação** aparece na chegada. As estações têm um Z real no mundo — chegar numa
delas é chegar mesmo, não uma coincidência de animação.

São 15 estações: posição · 5 serviços · 7 trabalhos · processo · contato. Uma
estação = uma unidade de informação; uma parada com sete casos dentro seria uma
parede de texto no meio do corredor.

| Arquivo | Papel |
| --- | --- |
| `content/journey.ts` | A ordem dos pontos. Não depende do idioma: PT e EN percorrem o mesmo caminho. |
| `components/webgl/journey.ts` | A geometria: quanto a câmera anda por estação (`GAP`) e a que distância fica o marcador (`LEAD`). |
| `components/webgl/Corridor.tsx` | Traços de PCB, vias e pulsos, mais o marcador de cada estação. |
| `components/webgl/Scene.tsx` | O voo: a câmera é o único objeto que se move. |
| `components/webgl/LogoPlane.tsx` | O logotipo, corroído por limiar de ruído antes da partida. |
| `components/journey/JourneyScroller.tsx` | O trilho: dá distância de rolagem e publica as medidas reais. |
| `components/journey/JourneyStage.tsx` | O palco fixo: mostra a estação em que a travessia está. |
| `components/journey/StationContent.tsx` | O conteúdo de uma estação, usado nos dois modos. |
| `components/layout/BackdropHUD.tsx` | Camada de instrumento entre a cena e o texto. |

O desenho do corredor sai do próprio logotipo, que tem traços de circuito dentro
das letras: a marca se desfaz no hero e vira o caminho.

### A demo de pipeline

A estação de pipelines não descreve o serviço: demonstra. O botão **INJETAR
EVENTO** solta um pulso com identidade (`evt_a3f2`) num trilho autoral do
corredor, atravessando quatro portões — recebido → fila → dedup → processado —
enquanto o painel imprime o log com a latência **real** de cada trecho (o número
que o visitante lê é o tempo que ele acabou de assistir).

O roteiro é fixo no começo de propósito: o primeiro voo sempre passa limpo, o
segundo sempre cai na **dead-letter** e é reprocessado — quem clicou de novo
merece ver a falha ser absorvida, que é o argumento comercial inteiro. Do
terceiro em diante a falha vira sorteio.

| Arquivo | Papel |
| --- | --- |
| `lib/pipeline-demo.ts` | A máquina de estados. Publica um sinal contínuo (posição, flashes) mutado por rAF e uma loja de linhas de log — a mesma divisão sinal/loja do resto do site. |
| `components/journey/PipelineDemo.tsx` | O painel: botão + log de altura fixa (painel de estação não pode mudar de tamanho com interação). |
| `components/webgl/EventRail.tsx` | O trilho, os portões e o pulso protagonista. Deriva as posições de `cameraZ`, então sobrevive a mudanças no `GAP`. |

Tudo simulação client-side — o site continua estático, e o painel diz isso em
texto: assumir a simulação é postura; fingir dado real seria cara de template.
No modo documento (e sem WebGL) a máquina é a mesma e o log conta a história
sozinho. Um evento por vez: o botão desabilita durante o voo.

### Dois modos de apresentação

| Modo | Quando | O que é |
| --- | --- | --- |
| Travessia | padrão | Corredor em WebGL, palco fixo, uma estação por vez. |
| Documento | `prefers-reduced-motion` | As mesmas estações empilhadas em fluxo normal. Sem cena, sem nada preso na tela. |

O modo é escolhido depois da montagem e o padrão é a travessia, para o HTML
servido ser sempre o mesmo e não haver divergência de hidratação.

### Degradação — não é enfeite

| Situação | O que acontece |
| --- | --- |
| `prefers-reduced-motion` | Modo documento. Sem canvas. |
| Sem WebGL | Fallback estático com o logotipo em HTML. |
| ≤4 núcleos, ≤4GB, tela estreita ou toque | `low`: menos traços e pulsos, sem pós-processamento, DPR travado. |
| Desktop com folga | `high`: corredor cheio, bloom, vinheta. |
| Aba em segundo plano | O loop de render para. |

A cena **nunca** entra no bundle inicial: `three` + `postprocessing` só chegam
por import dinâmico, depois que o cliente confirma que dá conta.

---

## Decisões que parecem estranhas e não são

- **O trilho de rolagem é `pointer-events-none`** — ele é alto e transparente,
  mas transparente não quer dizer atravessável: ficava sobre o palco fixo e
  engolia todo clique. Os links "visitar" não respondiam. Os eventos voltam
  pontualmente para o hero, que é quem precisa deles.
- **O palco sai de cena antes do rodapé chegar** — passado o centro da última
  estação, a opacidade do palco cai até zero. Sem isso os dois disputam a tela e
  o rodapé corta os botões de contato ao meio.
- **A cauda de rolagem fica FORA do trilho** — o trilho é medido para converter
  pixels em posição de travessia; incluir a folga final esticaria a janela de
  cada estação.
- **Altura do trilho em `svh`, não `vh`** — em celular a barra do navegador entra
  e sai, `vh` muda junto e a travessia inteira ganharia e perderia comprimento
  durante a rolagem.
- **Nenhuma estação participa da altura de outra** — cada uma é uma camada de
  tela cheia. Trocar de estação não pode mexer em layout: numa versão anterior,
  abrir um item mudava a altura, a altura mudava quem estava no centro e isso
  mudava o item ativo. A lista pulava a cada meia rolada de dedo.
- **Sem aberração cromática no pós-processamento** — em linhas de 1px ela produz
  franjas vermelhas e ciano pela tela inteira. O corredor é feito de linhas de
  1px.
- **Véu do logotipo em preto puro** — qualquer cor diferente de zero é escrita
  em espaço linear dentro do composer e convertida para sRGB no passe final:
  um `0.024` inofensivo vira um retângulo cinza atrás da marca.
- **Raio mínimo dos traços do corredor** — em perspectiva todos convergem para o
  ponto de fuga, que é exatamente onde ficam o marcador da estação e o texto. O
  vazio em torno do eixo é o que mantém o miolo da tela legível.
- **`RevealLine` observa o invólucro, não o texto** — o IntersectionObserver
  recorta pela área visível dos ancestrais. Observar o texto deslocado para
  fora do `overflow: hidden` cria um impasse em que ele nunca aparece.
- **`.line-clip` tem padding e margem negativa iguais** — `line-height: 0.86`
  faz o acento das maiúsculas subir acima da caixa da linha, e a máscara o
  decepava: em português isso mutila Á, Ã, É, Ó e Ç em todo título. O padding
  devolve a área do recorte, a margem negativa tira do fluxo. É por causa dessa
  folga que o deslocamento inicial em `RevealLine` é 135% e não 100%.
- **Redirect da raiz é 307, não 308** — um permanente ficaria gravado no cache
  do navegador e travaria a escolha de idioma para sempre.

---

## O que ainda não existe

- Imagem de Open Graph própria (hoje só metadados de texto).
- `site.url` aponta para `https://stanislauski.com` — ajuste antes de publicar.
- Nenhuma analítica instalada.
