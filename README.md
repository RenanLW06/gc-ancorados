# Site do GC Ancorados (v5)

Site estático (HTML, CSS e JavaScript puros, sem build). Abra o `index.html` ou envie a pasta inteira para qualquer hospedagem (GitHub Pages, Netlify, Cloudflare Pages).

## Onde fica cada coisa

```
index.html          conteúdo e textos da página
css/
  fonts.css         fontes locais (Big Shoulders Display e Hanken Grotesk)
  variables.css     cores, fontes, tamanhos e espaços (comece por aqui)
  base.css          reset, layout base, acessibilidade, movimento reduzido
  components.css    botões, cabeçalho, fotos com tom azul, lightbox, ondas, corda
  sections.css      cada seção + ajustes para tablet e celular
  effects.css       animações: aparecer ao rolar, título letra a letra, inclinação, bolhas, âncora
js/
  config.js         WhatsApp, mensagens, horários e duração dos eventos (edite aqui)
  header.js         barra de progresso, cabeçalho, menu mobile, destaque do menu ao rolar
  animations.js     revelar ao rolar, título do hero, parallax, destaque ao toque
  effects.js        brilho do cursor, inclinação 3D, botões magnéticos (só com mouse)
  countdown.js      contagem regressiva, aviso "Próximo GC", botão "Adicionar à agenda" (.ics)
  gallery.js        pilha de fotos e ampliação (lightbox)
  contact.js        escolha de assunto e mensagem pronta para o WhatsApp
  main.js           liga tudo (carregar por último)
assets/             logo (transparente), favicon, fontes, fotos (normal e -sm) e og.jpg
```

## Como editar

- **WhatsApp, mensagens e horários:** `js/config.js`. Para o número, troque também `5585987990440` nos links do `index.html`.
- **Duração do GC e do culto:** `js/config.js` (hoje 90 min, valor provisório; só afeta o arquivo de agenda).
- **Local do GC:** não é fixo, é passado pelo WhatsApp. Deixe `location` vazio no config.
- **Trocar uma foto:** substitua o arquivo em `assets/images/` mantendo o nome (WebP, ~1200 px; versão `-sm` com ~640 px).
- **Tom azul das fotos:** `.photo__media::after` em `css/components.css` (opacity). Ao passar o mouse ou ampliar, aparece a cor original.
- **Imagem de compartilhamento:** no `index.html`, troque `assets/images/og.jpg` pelo endereço completo (https://) depois de publicar.

## Para completar quando tiver a informação

- Endereço do culto (botão "Como chegar").
- Roteiro real de um sábado.
- Autorização dos pais/responsáveis para o uso das fotos dos adolescentes.
