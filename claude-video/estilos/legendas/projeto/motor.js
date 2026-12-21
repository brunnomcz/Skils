// Legenda com destaque: legendas de fala em duas camadas sobre o vídeo de quem fala.
// Camada 1 (base): 1 a 3 palavras brancas, cada palavra estala no instante em que é dita, troca em corte seco.
// Camada 2 (destaque): nas frases-chave, a legenda vira uma composição empilhada com contraste de escala
// (palavra pequena leve + palavra-herói gigante na cor de destaque com brilho), anotações desenhadas
// (risco, sublinhado, seta com letra de mão) e um soco de câmera no mesmo quadro.
// Um relógio só (studio.js): render(t) desenha tudo a partir de t. Sem Math.random, Date.now ou timers.

const S = STUDIO, W = 1080, H = 1920;
const css = getComputedStyle(document.documentElement);
const COR = { destaque: css.getPropertyValue('--destaque').trim() || '#B6FF2E' };

// ------------------------------------------------------------------ o roteiro (a única parte que muda por vídeo)
// tempos em segundos do vídeo. Cada palavra entra no instante em que é falada (venha da transcrição com tempos).
// base:     { tipo:'base', t, fim, palavras:[[texto, t, 'caps'?], ...] }
// destaque: { tipo:'destaque', t, fim, y, soco, linhas:[{ estilo:'leve'|'heroi'|'serifa'|'acento'|'base', txt, t, dx, tam, decodifica }],
//             anot:[{ tipo:'risco'|'sublinhado', linha, t }] }
// vinheta:  { tipo:'vinheta', t, fim, txt, tam }
// seta:     { tipo:'seta', t, fim, txt, x, y, ponta:[x,y] }
const LARGURA_MAX = 940;                  // margem de 70 px de cada lado (zona segura do Reels)
const Y_BASE = 1150;                       // centro da legenda base: no peito, abaixo do rosto
const ROTEIRO = [
  { tipo: 'base', t: 0.00, fim: 0.62, palavras: [['Todo', 0.05], ['mundo', 0.24]] },
  { tipo: 'base', t: 0.62, fim: 1.30, palavras: [['acha', 0.62], ['que', 0.86]] },
  { tipo: 'destaque', t: 1.30, fim: 3.20, y: 1140, soco: 1.12,
    linhas: [{ estilo: 'leve', txt: 'o segredo é', t: 1.30, dx: -150 },
             { estilo: 'heroi', txt: 'talento', t: 1.52, tam: 150 }],
    anot: [{ tipo: 'risco', linha: 1, t: 2.40 }] },
  { tipo: 'base', t: 3.20, fim: 3.78, palavras: [['mas', 3.22], ['quem', 3.40]] },
  { tipo: 'base', t: 3.78, fim: 4.40, palavras: [['chega', 3.80], ['lá', 4.08]] },
  { tipo: 'base', t: 4.40, fim: 5.05, palavras: [['faz', 4.42], ['outra', 4.58, 'caps'], ['coisa', 4.82]] },
  { tipo: 'destaque', t: 5.05, fim: 7.10, y: 1130, soco: 1,
    linhas: [{ estilo: 'serifa', txt: 'Repete', t: 5.05, dx: -170 },
             { estilo: 'base', txt: 'o mesmo', t: 5.42, dx: 150, tam: 50 },
             { estilo: 'acento', txt: 'todo santo dia', t: 5.72, dx: 20 }],
    anot: [{ tipo: 'sublinhado', linha: 2, t: 6.25 }] },
  { tipo: 'vinheta', t: 7.10, fim: 7.86, txt: 'constância', tam: 128 },
  { tipo: 'base', t: 7.86, fim: 8.50, palavras: [['isso', 7.88], ['cria', 8.10]] },
  { tipo: 'destaque', t: 8.50, fim: 9.95, y: 1150, soco: 1.1,
    linhas: [{ estilo: 'leve', txt: 'um padrão de', t: 8.50, dx: 170 },
             { estilo: 'heroi', txt: 'comportamento', t: 8.80, tam: 96, decodifica: true }] },
  { tipo: 'base', t: 9.95, fim: 10.45, palavras: [['que', 9.97], ['muda', 10.12]] },
  { tipo: 'base', t: 10.45, fim: 10.95, palavras: [['tudo.', 10.47, 'caps']] },
  { tipo: 'seta', t: 10.95, fim: 11.95, txt: 'esse é você', x: 300, y: 1210, ponta: [470, 1000] },
  { tipo: 'base', t: 11.95, fim: 12.60, palavras: [['e', 11.97], ['o', 12.10], ['resto', 12.22]] },
  { tipo: 'base', t: 12.60, fim: 14.00, palavras: [['vem', 12.62], ['junto.', 12.86, 'caps']] },
];

// ------------------------------------------------------------------ números do movimento (medidos nas referências)
const M = {
  palavra: 0.13,        // estalo da palavra base: blur 10 → 0, escala 0,86 → 1, sobe 12 px
  letra: 0.022,         // escalonamento das letras da linha leve
  heroi: 0.34,          // herói: blur 24 → 0, escala 1,28 → 1, expo.out
  brilho: 0.55,         // o brilho do herói estoura e assenta nesse tempo
  saida: 0.14,          // saída do destaque: blur 0 → 10 e some (power2.in). A base não sai: é corte seco.
  traco: 0.24,          // risco, sublinhado e seta se desenham nesse tempo (power2.inOut)
  maoLetra: 0.045,      // letra de mão: uma letra a cada 0,045 s
  decodifica: 0.035,    // herói decodificado: cada letra embaralha até pousar com esse atraso
};

// ------------------------------------------------------------------ montar o DOM uma vez
const camada = document.getElementById('legendas');
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, cls, pai) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pai) pai.appendChild(e); return e; };
const letras = (pai, txt) => [...txt].map(ch => { const s = el('span', 'l', pai); s.textContent = ch === ' ' ? '\u00a0' : ch; return s; });

const CARTELAS = ROTEIRO.map(c => {
  const box = el('div', 'cartela', camada); c.box = box;
  if (c.tipo === 'base') {
    box.style.top = Y_BASE + 'px'; const ln = el('div', 'linha base', box);
    c.ws = c.palavras.map(([txt, t, mod], i) => { const w = el('span', 'w' + (mod === 'caps' ? ' caps' : ''), ln); w.textContent = txt; if (i < c.palavras.length - 1) ln.appendChild(document.createTextNode(' ')); return { w, t }; });
  } else if (c.tipo === 'destaque') {
    box.style.top = c.y + 'px';
    c.ls = c.linhas.map(L => {
      const ln = el('div', 'linha', box);
      const cls = { leve: 'leve', heroi: 'heroi', serifa: 'serifa', acento: 'serifa acento', base: 'base' }[L.estilo];
      const w = el('span', 'w ' + cls, ln);
      if (L.tam) w.style.fontSize = L.tam + 'px';
      if (L.dx) ln.style.left = L.dx + 'px';
      ln.style.marginTop = L.estilo === 'heroi' ? '-6px' : L.estilo === 'leve' ? '0' : '-14px';
      let ls = null, brilho = null;
      if (L.estilo === 'leve' || L.decodifica) ls = letras(w, L.txt); else w.textContent = L.txt;
      if (L.estilo === 'heroi') { brilho = el('span', 'heroi-brilho', w); brilho.textContent = L.txt; brilho.setAttribute('aria-hidden', 'true'); }
      return { L, ln, w, ls, brilho };
    });
  } else if (c.tipo === 'vinheta') {
    box.style.top = (H / 2) + 'px'; const ln = el('div', 'linha vinheta', box);
    if (c.tam) ln.style.fontSize = c.tam + 'px'; c.ls = letras(ln, c.txt);
  } else if (c.tipo === 'seta') {
    box.style.top = '0px'; box.style.height = H + 'px';
    const lab = el('div', 'linha mao', box); lab.style.position = 'absolute'; lab.style.left = c.x + 'px'; lab.style.top = c.y + 'px';
    c.ls = letras(lab, c.txt);
  }
  // anotações: um svg por cartela, caminhos calculados depois que as fontes chegam
  c.svg = document.createElementNS(NS, 'svg'); c.svg.setAttribute('class', 'anot');
  c.svg.setAttribute('width', W); c.svg.setAttribute('height', H); c.svg.style.display = 'none'; camada.appendChild(c.svg);
  return c;
});

// caminhos medidos no texto real (refeito quando as fontes carregam; o studio.js redesenha)
let medido = false;
function medir() {
  for (const c of CARTELAS) {
    c.svg.innerHTML = ''; c.paths = [];
    const show = c.box.style.display, tr = c.box.style.transform; c.box.style.display = 'block';
    if (c.tipo !== 'seta') c.box.style.transform = 'translateY(-50%)';
    if (c.ls) for (const o of c.ls) if (o.w) { o.w.style.transform = 'none'; o.w.style.filter = 'none'; }
    // a palavra-herói é grande, mas nunca passa de LARGURA_MAX: a fonte encolhe até caber
    const cabe = e => { let fs = parseFloat(getComputedStyle(e).fontSize); while (e.getBoundingClientRect().width > LARGURA_MAX && fs > 24) { fs -= 2; e.style.fontSize = fs + 'px'; } };
    if (c.tipo === 'destaque') for (const o of c.ls) if (o.L.estilo === 'heroi') cabe(o.w);
    if (c.tipo === 'vinheta') cabe(c.box.firstChild);
    const add = (d, w, cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke-width', w); if (cls) p.setAttribute('class', cls); c.svg.appendChild(p); const n = p.getTotalLength(); p.style.strokeDasharray = n; p.style.strokeDashoffset = n; return { p, n }; };
    if (c.anot) for (const a of c.anot) {
      const r = c.ls[a.linha].w.getBoundingClientRect(), root = document.getElementById('root').getBoundingClientRect();
      const x0 = r.left - root.left - 14, x1 = r.right - root.left + 14, ym = r.top - root.top + r.height * 0.52, yb = r.bottom - root.top + 6;
      if (a.tipo === 'risco') a.d = add(`M${x0},${ym + 6} C${x0 + (x1 - x0) * 0.35},${ym - 4} ${x0 + (x1 - x0) * 0.7},${ym + 10} ${x1},${ym - 2}`, 9);
      else a.d = add(`M${x0 + 20},${yb + 4} C${x0 + (x1 - x0) * 0.3},${yb + 18} ${x0 + (x1 - x0) * 0.75},${yb - 2} ${x1 - 10},${yb + 2}`, 7, 'branco');
    }
    if (c.tipo === 'seta') {
      const [px, py] = c.ponta, sx = c.x + 40, sy = c.y - 18;
      c.corpo = add(`M${sx},${sy} C${sx - 30},${sy - 90} ${px - 70},${py + 70} ${px},${py}`, 7, 'branco');
      c.cabeca = add(`M${px - 38},${py + 14} L${px},${py} L${px + 4},${py + 40}`, 7, 'branco');
    }
    c.box.style.display = show; c.box.style.transform = tr;
  }
  medido = document.fonts.check("900 100px 'Archivo'");
}

// ------------------------------------------------------------------ fundo da demonstração (no uso real, é o vídeo)
const cv = document.getElementById('cv'), g = cv.getContext('2d');
const fixo = document.createElement('canvas'); fixo.width = W; fixo.height = H;
(function pintaFixo() {
  const f = fixo.getContext('2d');
  const gr = f.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0E2A1A'); gr.addColorStop(0.55, '#08180F'); gr.addColorStop(1, '#030806');
  f.fillStyle = gr; f.fillRect(0, 0, W, H);
  // estante ao fundo: faixas verticais escuras
  f.fillStyle = 'rgba(0,0,0,.28)'; for (let x = 40; x < W; x += 260) f.fillRect(x, 0, 26, 1100);
  // pessoa (silhueta), sem rosto desenhado: o rosto é a zona que a legenda nunca cobre
  const pele = f.createRadialGradient(540, 680, 40, 540, 700, 210); pele.addColorStop(0, '#3A2C26'); pele.addColorStop(1, '#17110E');
  f.fillStyle = pele; f.beginPath(); f.ellipse(540, 700, 150, 190, 0, 0, Math.PI * 2); f.fill();
  f.fillStyle = '#1C1410'; f.fillRect(490, 860, 100, 90);
  const roupa = f.createLinearGradient(0, 900, 0, H); roupa.addColorStop(0, '#13203A'); roupa.addColorStop(1, '#070C16');
  f.fillStyle = roupa; f.beginPath(); f.moveTo(120, H); f.bezierCurveTo(130, 1050, 300, 930, 540, 925); f.bezierCurveTo(780, 930, 950, 1050, 960, H); f.fill();
  // luz de recorte quente no ombro
  f.strokeStyle = 'rgba(255,190,90,.22)'; f.lineWidth = 6; f.beginPath(); f.moveTo(800, 960); f.bezierCurveTo(900, 1010, 940, 1100, 952, 1300); f.stroke();
  // tudo levemente fora de foco, como um set filmado com lente aberta
  const copia = document.createElement('canvas'); copia.width = W; copia.height = H; copia.getContext('2d').drawImage(fixo, 0, 0);
  f.filter = 'blur(6px)'; f.drawImage(copia, 0, 0); f.filter = 'none';
})();
const rng = S.rng(7), BOKEH = Array.from({ length: 11 }, () => ({ x: rng() * W, y: 120 + rng() * 820, r: 26 + rng() * 60, q: rng() < 0.6, f: rng() * 6.28 }));
function fundo(t) {
  // quem fala nunca fica parado: balanço leve de cabeça e ombros (no uso real, o próprio vídeo faz isso)
  const bx = 14 * Math.sin(t * 1.7) + 6 * Math.sin(t * 4.1), by = 6 * Math.sin(t * 2.3);
  g.fillStyle = '#030806'; g.fillRect(0, 0, W, H);
  g.drawImage(fixo, bx - 20, by - 20, W + 40, H + 40);
  g.globalCompositeOperation = 'lighter';
  for (const b of BOKEH) {
    const x = b.x + Math.sin(t * 0.3 + b.f) * 8, a = 0.16 + 0.05 * Math.sin(t * 0.8 + b.f);
    const rg = g.createRadialGradient(x, b.y, 0, x, b.y, b.r); const c = b.q ? '255,200,110' : '120,220,140';
    rg.addColorStop(0, `rgba(${c},${a})`); rg.addColorStop(0.7, `rgba(${c},${a * 0.5})`); rg.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = rg; g.beginPath(); g.arc(x, b.y, b.r, 0, 6.29); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// ------------------------------------------------------------------ animações
const clamp = v => Math.max(0, Math.min(1, v));
const estala = (w, t, t0) => {                    // palavra base
  const p = S.seg(t, t0, M.palavra, 'power3.out');
  w.style.opacity = t < t0 ? 0 : Math.min(1, p * 1.6);
  w.style.filter = `blur(${(1 - p) * 10}px)`;
  w.style.transform = `translateY(${(1 - p) * 12}px) scale(${0.86 + 0.14 * p})`;
};
const GLIFOS = 'ABCDEFGHJKLMNOPRSTUVXZ#%&$@0123456789';
function anima(c, t) {
  const lt = t - c.t, fimP = 1 - S.seg(t, c.fim - M.saida, M.saida, 'power2.in');
  if (c.tipo === 'base') { for (const { w, t: t0 } of c.ws) estala(w, t, t0); return; }
  if (c.tipo === 'destaque') {
    c.box.style.opacity = fimP; c.svg.style.opacity = fimP; c.box.style.filter = `blur(${(1 - fimP) * 10}px)`; c.box.style.transform = `scale(${1 + (1 - fimP) * 0.04})`;
    for (const o of c.ls) {
      const { L, w, ls, brilho } = o, t0 = L.t;
      if (L.estilo === 'leve') {
        w.style.opacity = 1;
        ls.forEach((s, i) => { const p = S.seg(t, t0 + i * M.letra, 0.16, 'power2.out'); s.style.opacity = t < t0 + i * M.letra ? 0 : p; s.style.filter = `blur(${(1 - p) * 6}px)`; s.style.transform = `translateY(${(1 - p) * 8}px)`; });
      } else if (L.estilo === 'heroi') {
        const p = S.seg(t, t0, M.heroi, 'expo.out');
        w.style.opacity = t < t0 ? 0 : clamp(p * 2.5);
        w.style.filter = `blur(${(1 - p) * 24}px)`;
        w.style.transform = `scale(${1.28 - 0.28 * p})`;
        const pico = t < t0 ? 0 : Math.exp(-Math.max(0, t - t0 - 0.08) / M.brilho * 2.2);
        brilho.style.opacity = 0.55 + 0.45 * pico; brilho.style.filter = `blur(${22 + 18 * pico}px)`;
        const riscado = c.anot && c.anot.some(a => a.tipo === 'risco' && a.linha === c.ls.indexOf(o) && t > a.t + M.traco);
        if (riscado) w.style.opacity = 0.5 + 0.5 * (1 - S.seg(t, c.anot[0].t + M.traco, 0.25));
        if (L.decodifica && ls) {
          const r = S.rng(1000 + Math.floor(t * 24));
          ls.forEach((s, i) => { const pousa = t0 + 0.05 + i * M.decodifica; s.textContent = t >= pousa ? L.txt[i] : GLIFOS[Math.floor(r() * GLIFOS.length)]; });
        }
      } else {                                    // serifa, acento, base pequena: desliza 30 px saindo do desfoque
        const p = S.seg(t, t0, 0.32, 'expo.out');
        w.style.opacity = t < t0 ? 0 : clamp(p * 1.8);
        w.style.filter = `blur(${(1 - p) * 14}px)`;
        w.style.transform = `translateX(${(1 - p) * 30}px)`;
      }
    }
    if (c.anot) c.anot.forEach(a => { const p = S.seg(t, a.t, M.traco, 'power2.inOut'); a.d.p.style.strokeDashoffset = a.d.n * (1 - p); });
    return;
  }
  if (c.tipo === 'vinheta') {                     // corte seco para um campo da cor; letras acendem como neon com falha
    const r = S.rng(77 + Math.floor(t * 30));
    c.ls.forEach((s, i) => { const on = lt > 0.03 * i + 0.04; s.style.opacity = !on ? 0 : lt < 0.03 * i + 0.22 ? (r() < 0.55 ? 1 : 0.25) : 1; });
    c.box.style.transform = `translateY(-50%) scale(${0.97 + 0.05 * S.seg(t, c.t, c.fim - c.t, 'none')})`;
    return;
  }
  if (c.tipo === 'seta') {
    c.box.style.opacity = fimP; c.svg.style.opacity = fimP;
    const p1 = S.seg(t, c.t, M.traco + 0.08, 'power2.inOut'), p2 = S.seg(t, c.t + M.traco + 0.02, 0.12, 'power2.out');
    c.corpo.p.style.strokeDashoffset = c.corpo.n * (1 - p1); c.cabeca.p.style.strokeDashoffset = c.cabeca.n * (1 - p2);
    c.ls.forEach((s, i) => { s.style.opacity = t >= c.t + 0.3 + i * M.maoLetra ? 1 : 0; });
  }
}

// ------------------------------------------------------------------ o relógio
const palco = document.getElementById('palco'), campo = document.getElementById('vinheta-campo');
window.__timelines = window.__timelines || {};
S.play(function render(t) {
  if (!medido) medir();
  fundo(t);
  let ativa = null;
  for (const c of CARTELAS) {
    const on = t >= c.t && t < c.fim;
    c.box.style.display = on ? 'block' : 'none'; c.svg.style.display = on ? 'block' : 'none';
    if (on) { ativa = c; anima(c, t); }
  }
  for (const c of CARTELAS) if (c.tipo !== 'vinheta' && c.tipo !== 'seta' && c.box.style.display === 'block') { const tr = c.box.style.transform || ''; if (!/translateY\(-50%\)/.test(tr)) c.box.style.transform = 'translateY(-50%) ' + tr; }
  // câmera: empurrão lento contínuo + soco seco (corte para 1,1x) nos destaques que pedem
  const soco = ativa && ativa.soco ? ativa.soco : 1;
  palco.style.transform = `scale(${(1 + 0.025 * t / S.D) * soco})`;
  campo.style.display = ativa && ativa.tipo === 'vinheta' ? 'block' : 'none';
}, { loop: false });
