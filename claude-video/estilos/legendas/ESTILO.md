# Legenda com destaque
id: legendas
Melhor para: Reels e Shorts de fala (podcast, talking head, conteúdo educativo, storytelling de marca), cortes de entrevista, vídeo de especialista explicando um conceito
Formato: 1080×1920 (9:16), 14 s na demo, sem loop, sem som (no uso real, por cima do vídeo e do áudio da pessoa)
Vídeo na galeria: galeria/videos/legendas.mp4
Peça de partida: projeto/index.html (motor de legendas guiado por um ROTEIRO com os tempos de cada palavra)

## Como usar esta referência
1. Leia esta ficha inteira antes de abrir `projeto/`.
2. A peça nasce da TRANSCRIÇÃO COM TEMPOS da fala (palavra → segundo). Sem tempos não há este estilo.
3. Marque no roteiro quais frases viram destaque (1 a cada 4–8 s de fala, nunca duas seguidas). O resto é legenda base.
4. Troque a cor de destaque e as fontes para a marca; o sistema de duas camadas, os tempos e os efeitos ficam.
5. O código em `projeto/` é apoio: o motor já faz base, destaque, risco, sublinhado, seta, vinheta e decodificação.

---

# Perícia (21 de dezembro de 2026)

Referências: três Reels de fala enviados pela pessoa (07: talking head sobre relógios, 576×1024, 10 s; 08: corte de podcast sobre disciplina, 720×1280, 34 s; 09: explicativo sobre o McDonald's e imóveis, 720×1280, 115 s). Só medimos o método; o conteúdo, as pessoas e as marcas deles não se copiam.

## Mecanismo em uma frase

A legenda trabalha em duas camadas: uma base discreta (1 a 3 palavras brancas no peito, cada palavra estalando no instante em que é dita, troca em corte seco) e, nas frases-chave, um **destaque** que vira composição tipográfica empilhada com contraste brutal de escala (palavra pequena leve em caixa-alta + palavra-herói gigante na cor de destaque com brilho neon), às vezes com anotação desenhada (risco, sublinhado, seta com letra de mão) e um soco de câmera no mesmo quadro.

## Paleta (hex)
- tinta da base: #FFFFFF, com brilho branco suave (0 0 18px a 28 %) e sombra 0 3px 10px preta a 55 %
- **destaque (a única cor)**: neon. Medido: lima #9BE800–#C6FF3A (08), menta #50F0D8 (09), ciano #4FC8FF (07). Demo: #B6FF2E
- destaque claro (topo do gradiente do herói): #E9FFB8
- campo da vinheta: o destaque a 22 % sobre preto #020602, em elipse

## Tipografia (todas gratuitas, Google Fonts)
- Base: Archivo 800, largura 100 %, 64 px (em 1080 de largura), tracking −0,01 em. Palavra enfática da base: Archivo 900 a 75 % de largura, caixa-alta, 1,32×
- Leve (sobre o herói): Archivo 400, largura 112 %, caixa-alta, 40 px, tracking 0,02 em
- Herói: Archivo 900, largura 125 %, caixa-alta, 96–150 px (encolhe até caber em 940 px), tracking −0,035 em, gradiente vertical claro→destaque→destaque escuro
- Serifa editorial: Instrument Serif itálico 128 px (branca, ou na cor de destaque com brilho)
- Mão: Caveat 700 caixa-alta, tracking 0,08 em, 70 px
- `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Instrument+Serif:ital@0;1&family=Caveat:wght@700&display=swap">`

## Easing (números)
- palavra base: 0,13 s power3.out, blur 10→0 px, escala 0,86→1, sobe 12 px. Sem saída: a próxima frase entra em corte seco
- letras da linha leve: escalonamento 0,022 s, cada uma 0,16 s power2.out, blur 6→0, sobe 8 px
- herói: 0,34 s expo.out, blur 24→0 px, escala 1,28→1; brilho estoura (blur 40 px, opacidade 1) e assenta em 0,55 s
- serifa: 0,32 s expo.out, blur 14→0, desliza 30 px na horizontal
- traços (risco, sublinhado, seta): 0,24 s power2.inOut, desenhados da esquerda para a direita
- saída do destaque: 0,14 s power2.in, blur 0→10, escala 1→1,04, some
- letra de mão: 1 letra a cada 0,045 s (sem fade: aparece como escrita)

## Regras de movimento
- Cada palavra entra no tempo exato da fala; nunca antes. A frase base troca inteira, sem saída animada.
- Destaque dura 1,5 a 2,2 s; entra com soco de câmera (corte seco para 1,10–1,12× no vídeo de fundo) e sai com blur rápido.
- A legenda não acompanha o zoom: o texto fica parado enquanto a câmera soca.
- Uma frase-herói por destaque. Uma cor de destaque no vídeo inteiro.
- Linhas do destaque empilhadas em degrau: cada linha deslocada 120–170 px para um lado (nunca todas centradas).
- O herói riscado fica a 50 % depois do risco (a palavra "errada" continua legível).

## Movimentos de assinatura
- **Pequeno + gigante**: "PARE DE / MOTIVAÇÃO / DE ESPERAR", "o segredo é / TALENTO". Razão de tamanho de 3 a 4×.
- **Herói neon**: gradiente vertical + brilho que estoura e assenta, entrando do desfoque grande.
- **Anotação à mão**: risco sobre a palavra negada, sublinhado em pincel, seta curva + rótulo em letra de mão apontando algo no vídeo.
- **Vinheta de uma palavra**: corte seco para campo escuro da cor de destaque, uma palavra em neon acendendo com falha (0,7–0,8 s).
- **Decodificação**: o herói embaralha letras (glifos aleatórios com semente) e cada uma pousa a 0,035 s da anterior.

## Composição
- Legenda no peito, centro em ~60 % da altura (1150 px de 1920). Nunca sobre o rosto (zona de 25 % a 48 % da altura).
- Margem lateral mínima de 70 px; herói até 940 px de largura.
- Base com 1 a 3 palavras (máximo 22 caracteres). Destaque com até 3 linhas.

## Com mídia
- O fundo é o vídeo da pessoa (`media/fala.mp4`), com B-roll cortado em corte seco quando o assunto pede. Grade escura e fria nas referências: o neon precisa de fundo escuro.
- Rótulo de nome (lower third) usa as mesmas fontes: nome em Archivo 900 na cor de destaque + cargo na linha leve.
- Figurinhas e ícones (✓, emoji, logos) só como pontuação de um destaque, pequenos, ao lado do herói.

## Lista de proibições
- Caixa ou tarja atrás da legenda; karaokê colorindo palavra por palavra; legenda de 2 linhas na base.
- Mais de uma cor de destaque; herói sem brilho; brilho na legenda base inteira em cor.
- Fade lento (> 0,2 s) em qualquer entrada; legenda que sai deslizando.
- Texto sobre o rosto; destaques seguidos (o contraste só funciona se a base for maioria).

## Movimento (medido com `pericia-movimento.py`)

| Medida | 07 | 08 | 09 | Nossa demo |
|---|---|---|---|---|
| Amplitude (pico ÷ mediana) | 6,1x | 36,8x | 17,2x | 7,3x |
| Quase-parada | 27 % | 84 % | 68 % | 28 % |
| Picos | 3 | 2 | 13 | 5 |
| Cortes duros | 5 | 8 | 23 | 0 (sem B-roll) |

A demo passa no teste de aceite contra o 07 (a referência mais próxima: talking head com destaques frequentes). Contra 08 e 09 ela não bate, e não deve: ali a energia vem dos cortes de B-roll e da câmera real, não da legenda. Numa peça real, por cima do vídeo da pessoa, meça contra a referência que tiver o mesmo tipo de edição. `ritmo.py --end-hold 1.2` passa (maior buraco 1,1 s, 45 passos com mudança).

Revisão por frames: folha de contato e quadros nos instantes de cada destaque. Não assistido em tempo real.
