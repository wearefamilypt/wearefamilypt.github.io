// jogos.js — cada jogo: {id, name, emoji, desc, min, max, init(n), move(estado, jogada, jogador) -> estado|null, html(estado, jogador, nomes)}
export const hooks = {s: null};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let AC = null;
const beep = (f, d = .3) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.25, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.start(); o.stop(AC.currentTime + d); } catch (e) { /* sem áudio */ } };
const R = n => Math.floor(Math.random() * n);
const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cl = o => JSON.parse(JSON.stringify(o));
const btn = (m, inner, cls = "", dis = false, extra = "") => `<button class="gb ${cls}" data-m="${esc(m)}"${dis ? " disabled" : ""} ${extra}>${inner}</button>`;
const grid = (cols, cells, cls = "") => `<div class="gg ${cls}" style="grid-template-columns:repeat(${cols},1fr)">${cells.join("")}</div>`;
const bar = t => `<p class="gs">${t}</p>`;
const row = h => `<div class="nr">${h}</div>`;
const st = (s, i, names) => s.win == null ? (s.turn === i ? "▶ É a tua vez" : `⏳ Vez de ${esc(names[s.turn])}`) : s.win === -1 ? "🤝 Empate!" : s.win === i ? "🎉 Ganhaste!" : `🏆 Ganhou ${esc(names[s.win])}`;
const PC4 = ["🔴", "🔵", "🟢", "🟡"];

// ---- m,n,k (Galo, Quatro em Linha, Cinco em Linha) ----
const mnk = (id, name, emoji, desc, c, r, k, grav, pc) => ({
  id, name, emoji, desc, min: 2, max: 2,
  init: () => ({b: Array(c * r).fill(-1), turn: 0, win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null;
    m = +m; let x = m;
    if (!(m >= 0 && m < c * r)) { if (!grav || !(m >= 0 && m < c)) return null; }
    if (grav) { if (!(m >= 0 && m < c)) return null; x = -1; for (let y = r - 1; y >= 0; y--) if (s.b[y * c + m] < 0) { x = y * c + m; break; } if (x < 0) return null; }
    else if (s.b[x] >= 0) return null;
    const n = cl(s); n.b[x] = i;
    const cx = x % c, cy = Math.floor(x / c);
    const cnt = (dx, dy) => { let t = 0, a = cx + dx, b = cy + dy; while (a >= 0 && a < c && b >= 0 && b < r && n.b[b * c + a] === i) { t++; a += dx; b += dy; } return t; };
    if ([[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => 1 + cnt(dx, dy) + cnt(-dx, -dy) >= k)) n.win = i;
    else if (n.b.every(v => v >= 0)) n.win = -1; else n.turn = 1 - i;
    return n;
  },
  html: (s, i, names) => bar(st(s, i, names)) + grid(c, s.b.map((v, x) => btn(grav ? x % c : x, v < 0 ? "" : pc[v], c > 9 ? "sm" : "", s.win != null || (!grav && v >= 0))))
});

// ---- Reversi ----
const D8 = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const flips = (b, x, p) => {
  if (b[x] >= 0) return [];
  const out = [], cx = x % 8, cy = x >> 3;
  for (const [dx, dy] of D8) {
    const line = []; let a = cx + dx, y = cy + dy;
    while (a >= 0 && a < 8 && y >= 0 && y < 8 && b[y * 8 + a] === 1 - p) { line.push(y * 8 + a); a += dx; y += dy; }
    if (line.length && a >= 0 && a < 8 && y >= 0 && y < 8 && b[y * 8 + a] === p) out.push(...line);
  }
  return out;
};
const can = (b, p) => b.some((_, x) => flips(b, x, p).length);
const reversi = {id: "reversi", name: "Reversi", emoji: "⚫", desc: "Conquista peças rodeando o adversário.", min: 2, max: 2,
  init: () => { const b = Array(64).fill(-1); b[27] = b[36] = 1; b[28] = b[35] = 0; return {b, turn: 0, win: null}; },
  move(s, m, i) {
    m = +m; if (!(m >= 0 && m < 64) || s.win != null || s.turn !== i) return null;
    const f = flips(s.b, m, i); if (!f.length) return null;
    const n = cl(s); n.b[m] = i; f.forEach(x => n.b[x] = i);
    if (can(n.b, 1 - i)) n.turn = 1 - i; else if (can(n.b, i)) n.turn = i;
    else { const a = n.b.filter(v => v === 0).length, c = n.b.filter(v => v === 1).length; n.win = a === c ? -1 : a > c ? 0 : 1; }
    return n;
  },
  html: (s, i, names) => bar(st(s, i, names)) + bar(`🔴 ${s.b.filter(v => v === 0).length} · 🔵 ${s.b.filter(v => v === 1).length}`) +
    grid(8, s.b.map((v, x) => { const ok = s.win == null && s.turn === i && flips(s.b, x, i).length > 0; return btn(x, v < 0 ? (ok ? "·" : "") : PC4[v], "", !ok); }), "rv")
};

// ---- Nim ----
const nim = {id: "nim", name: "Nim", emoji: "🪵", desc: "Quem tirar o último pau ganha.", min: 2, max: 2,
  init: () => ({p: [3, 5, 7], turn: 0, win: null}),
  move(s, m, i) {
    const [a, c] = String(m).split(",").map(Number);
    if (s.win != null || s.turn !== i || !(c > 0 && s.p[a] >= c)) return null;
    const n = cl(s); n.p[a] -= c; if (n.p.every(v => !v)) n.win = i; else n.turn = 1 - i; return n;
  },
  html: (s, i, names) => bar(st(s, i, names)) + bar("Toca num pau: tiras esse e os da direita na mesma fila.") +
    s.p.map((v, a) => row(Array.from({length: v}, (_, j) => btn(`${a},${v - j}`, "🪵", "wide", s.win != null || s.turn !== i)).join("") || "—")).join("")
};

// ---- Pedra, Papel, Tesoura ----
const PPT = ["🪨", "📄", "✂️"];
const ppt = {id: "ppt", name: "Pedra, Papel, Tesoura", emoji: "✂️", desc: "Melhor de 3 contra um familiar.", min: 2, max: 2,
  init: () => ({pick: [null, null], sc: [0, 0], last: null, win: null}),
  move(s, m, i) {
    m = +m; if (s.win != null || s.pick[i] != null || !(m >= 0 && m <= 2)) return null;
    const n = cl(s); n.pick[i] = m;
    if (n.pick[0] != null && n.pick[1] != null) {
      const [a, b] = n.pick, w = a === b ? -1 : (a - b + 3) % 3 === 1 ? 0 : 1;
      if (w >= 0) n.sc[w]++; n.last = [a, b, w]; n.pick = [null, null];
      if (n.sc[0] >= 2 || n.sc[1] >= 2) n.win = n.sc[0] >= 2 ? 0 : 1;
    }
    return n;
  },
  html: (s, i, names) => bar(`${esc(names[0])} ${s.sc[0]} × ${s.sc[1]} ${esc(names[1])}`) +
    (s.last ? bar(`Última ronda: ${PPT[s.last[0]]} vs ${PPT[s.last[1]]} → ${s.last[2] < 0 ? "empate" : esc(names[s.last[2]])}`) : "") +
    (s.win != null ? bar(s.win === i ? "🎉 Ganhaste!" : `🏆 Ganhou ${esc(names[s.win])}`) : s.pick[i] != null ? bar("Escolhido! À espera do outro…") : "") +
    row(PPT.map((e, k) => btn(k, e, "wide", s.win != null || s.pick[i] != null)).join(""))
};

// ---- Dados (Pig) ----
const pig = {id: "pig", name: "Dados (Pig)", emoji: "🎲", desc: "Arrisca ou guarda. 50 pontos ganham (2–4).", min: 2, max: 4,
  init: n => ({t: Array(n).fill(0), cur: 0, turn: 0, last: null, win: null, n}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null; const n = cl(s);
    if (m === "roll") { const d = R(6) + 1; n.last = d; if (d === 1) { n.cur = 0; n.turn = (i + 1) % s.n; } else n.cur += d; }
    else if (m === "hold") { n.t[i] += n.cur; n.cur = 0; n.last = null; if (n.t[i] >= 50) n.win = i; else n.turn = (i + 1) % s.n; }
    else return null;
    return n;
  },
  html: (s, i, names) => bar(st(s, i, names)) + `<ul class="list">${s.t.map((v, k) => `<li><span>${k === s.turn && s.win == null ? "▶ " : ""}${esc(names[k])}</span><b>${v}</b></li>`).join("")}</ul>` +
    bar(`Dado: ${s.last ?? "—"} · Pontos desta jogada: ${s.cur}`) +
    row(btn("roll", "🎲 Lançar", "wide", s.win != null || s.turn !== i) + btn("hold", "✋ Guardar", "wide", s.win != null || s.turn !== i || !s.cur))
};

// ---- Memória (1–2 jogadores) ----
const EM = ["🎄", "🎅", "🦌", "⭐", "🎁", "🔔", "❄️", "🍪"];
const memoria = {id: "memoria", name: "Memória", emoji: "🃏", desc: "Encontra os pares (1 ou 2 jogadores).", min: 1, max: 2,
  init: n => ({c: sh([...EM, ...EM]), up: [], dn: Array(16).fill(false), sc: Array(n).fill(0), turn: 0, n, tries: 0, win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null; const n = cl(s);
    if (m === "n") { if (s.up.length !== 2) return null; n.up = []; n.turn = (i + 1) % s.n; return n; }
    m = +m; if (!(m >= 0 && m < 16) || s.up.length >= 2 || s.up.includes(m) || s.dn[m]) return null;
    n.up.push(m);
    if (n.up.length === 2) {
      n.tries++; const [a, b] = n.up;
      if (n.c[a] === n.c[b]) {
        n.dn[a] = n.dn[b] = true; n.sc[i]++; n.up = [];
        if (n.dn.every(Boolean)) { const mx = Math.max(...n.sc); n.win = s.n === 1 ? 0 : n.sc.filter(v => v === mx).length > 1 ? -1 : n.sc.indexOf(mx); }
      }
    }
    return n;
  },
  html: (s, i, names) => bar(s.n === 1 ? (s.win != null ? `🎉 Feito em ${s.tries} tentativas!` : `Tentativas: ${s.tries}`) : st(s, i, names) + " · " + s.sc.map((v, k) => `${esc(names[k])}: ${v}`).join(" · ")) +
    grid(4, s.c.map((e, x) => btn(x, s.dn[x] || s.up.includes(x) ? e : "❓", "", s.win != null || s.dn[x] || s.turn !== i || s.up.length >= 2))) +
    (s.up.length === 2 && s.turn === i && s.win == null ? row(btn("n", "Continuar", "wide")) : "")
};

// ---- Cobras e Escadas ----
const SN = {16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78}, LD = {1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100};
const cobras = {id: "cobras", name: "Cobras e Escadas", emoji: "🐍", desc: "Corrida ao 100, com sorte (2–4).", min: 2, max: 4,
  init: n => ({p: Array(n).fill(0), turn: 0, last: null, win: null, n}),
  move(s, m, i) {
    if (m !== "roll" || s.win != null || s.turn !== i) return null;
    const n = cl(s), d = R(6) + 1, q = s.p[i] + d; n.last = [i, d];
    if (q <= 100) n.p[i] = SN[q] ?? LD[q] ?? q;
    if (n.p[i] === 100) n.win = i; else n.turn = d === 6 ? i : (i + 1) % s.n;
    return n;
  },
  html: (s, i, names) => bar(st(s, i, names) + (s.last ? ` · 🎲 ${esc(names[s.last[0]])} tirou ${s.last[1]}` : "")) +
    row(btn("roll", "🎲 Lançar o dado", "wide", s.win != null || s.turn !== i)) +
    grid(10, Array.from({length: 100}, (_, k) => { const rr = 9 - ((k / 10) | 0), cc = k % 10, num = rr * 10 + (rr % 2 ? 10 - cc : cc + 1);
      return `<div class="gc">${num}${SN[num] ? "🐍" : LD[num] ? "🪜" : ""}<br>${s.p.map((v, j) => v === num ? PC4[j] : "").join("")}</div>`; })) +
    bar(s.p.map((v, j) => `${PC4[j]} ${esc(names[j])}: ${v}`).join(" · "))
};

// ---- Adivinha o Número (1–4) ----
const adivinha = {id: "adivinha", name: "Adivinha o Número", emoji: "🔢", desc: "Descobre o número de 1 a 100 (1–4).", min: 1, max: 4,
  init: n => ({x: R(100) + 1, g: 0, turn: 0, n, hint: "", win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null;
    const v = +String(m).split(":")[1]; if (!(v >= 1 && v <= 100)) return null;
    const n = cl(s); n.g++;
    if (v === s.x) n.win = i; else { n.hint = `${v}: ${v < s.x ? "⬆ é maior" : "⬇ é menor"}`; n.turn = (i + 1) % s.n; }
    return n;
  },
  html: (s, i, names) => bar(s.n === 1 ? (s.win != null ? `🎉 Era ${s.x}! (${s.g} tentativas)` : "Pensei num número de 1 a 100.") : st(s, i, names)) + bar(s.hint) +
    (s.win != null ? (s.n > 1 ? bar(`Era o ${s.x}`) : "") : row(`<input id="gin" type="number" min="1" max="100" style="max-width:110px">` + btn("g", "Tentar", "wide", s.turn !== i, 'data-inp="gin"')))
};

// ---- Forca (1–4) ----
const WORDS = ["NATAL", "PRESEPIO", "PRESENTES", "CHAMINE", "ESTRELA", "FAMILIA", "BACALHAU", "RABANADAS", "ARVORE", "CONSOADA", "LAREIRA", "ENFEITES", "FOGUETES", "CHAMPANHE", "DEZEMBRO"];
const forca = {id: "forca", name: "Forca", emoji: "🪢", desc: "Adivinha a palavra (1–4 jogadores).", min: 1, max: 4,
  init: n => ({w: WORDS[R(WORDS.length)], g: [], bad: 0, turn: 0, n, win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i || !/^[A-Z]$/.test(m) || s.g.includes(m)) return null;
    const n = cl(s); n.g.push(m);
    if (!s.w.includes(m)) { n.bad++; if (n.bad >= 7) n.win = -1; else n.turn = (i + 1) % s.n; }
    else if ([...s.w].every(c => n.g.includes(c))) n.win = i;
    return n;
  },
  html: (s, i, names) => bar(s.win == null ? (s.n === 1 ? "" : st(s, i, names) + " · ") + `Erros: ${s.bad}/7` : s.win === -1 ? `💀 Perderam! Era ${s.w}` : s.n === 1 ? "🎉 Ganhaste!" : st(s, i, names)) +
    `<p class="gs" style="font-size:1.6rem;letter-spacing:.3rem">${[...s.w].map(c => s.g.includes(c) || s.win === -1 ? c : "_").join(" ")}</p>` +
    row([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(c => btn(c, c, "sm2", s.win != null || s.turn !== i || s.g.includes(c))).join(""))
};

// ---- Mancala ----
const mancala = {id: "mancala", name: "Mancala", emoji: "🫘", desc: "Semeia e captura sementes.", min: 2, max: 2,
  init: () => ({b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: 0, win: null}),
  move(s, m, i) {
    m = +m; const p = i * 7 + m; if (s.win != null || s.turn !== i || !(m >= 0 && m < 6) || !s.b[p]) return null;
    const n = cl(s), mine = i * 7 + 6, theirs = (1 - i) * 7 + 6; let k = n.b[p], q = p; n.b[p] = 0;
    while (k) { q = (q + 1) % 14; if (q === theirs) continue; n.b[q]++; k--; }
    if (q !== mine && n.b[q] === 1 && q >= i * 7 && q < i * 7 + 6 && n.b[12 - q] > 0) { n.b[mine] += n.b[12 - q] + 1; n.b[12 - q] = 0; n.b[q] = 0; }
    const side = j => n.b.slice(j * 7, j * 7 + 6).reduce((a, v) => a + v, 0);
    if (!side(0) || !side(1)) {
      for (const j of [0, 1]) { n.b[j * 7 + 6] += side(j); for (let t = 0; t < 6; t++) n.b[j * 7 + t] = 0; }
      n.win = n.b[6] === n.b[13] ? -1 : n.b[6] > n.b[13] ? 0 : 1;
    } else n.turn = q === mine ? i : 1 - i;
    return n;
  },
  html: (s, i, names) => { const ob = (1 - i) * 7, mb = i * 7;
    return bar(st(s, i, names)) + bar(`${esc(names[1 - i])}: ${s.b[ob + 6]} — Tu: ${s.b[mb + 6]}`) +
      grid(6, [5, 4, 3, 2, 1, 0].map(t => `<div class="gc t">${s.b[ob + t]}</div>`).concat([0, 1, 2, 3, 4, 5].map(t => btn(t, s.b[mb + t], "", s.win != null || s.turn !== i || !s.b[mb + t])))) +
      bar("Os teus buracos estão em baixo."); }
};

// ---- Corrida ao 100 ----
const corrida = {id: "corrida", name: "Corrida ao 100", emoji: "🏁", desc: "Soma 1 a 10. Quem chegar a 100 ganha.", min: 2, max: 2,
  init: () => ({v: 0, turn: 0, win: null}),
  move(s, m, i) { m = +m; if (s.win != null || s.turn !== i || !(m >= 1 && m <= 10) || s.v + m > 100) return null; const n = cl(s); n.v += m; if (n.v === 100) n.win = i; else n.turn = 1 - i; return n; },
  html: (s, i, names) => bar(st(s, i, names)) + `<p class="gs" style="font-size:2rem">${s.v} / 100</p>` + row([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => btn(k, "+" + k, "wide", s.win != null || s.turn !== i || s.v + k > 100)).join(""))
};

// ---- 2048 ----
const slide = line => { const a = line.filter(Boolean); let sc = 0; for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; sc += a[i]; a.splice(i + 1, 1); } while (a.length < 4) a.push(0); return [a, sc]; };
const spawn = g => { const e = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) g[e[R(e.length)]] = R(10) ? 2 : 4; };
const g2048 = {id: "2048", name: "2048", emoji: "🧮", desc: "Junta números iguais. Setas ou botões.", min: 1, max: 1,
  keys: {ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D"},
  init: () => { const g = Array(16).fill(0); spawn(g); spawn(g); return {g, sc: 0, win: null}; },
  move(s, m) {
    if (s.win != null || !["L", "R", "U", "D"].includes(m)) return null;
    const n = cl(s); let moved = false;
    for (let k = 0; k < 4; k++) {
      const idx = m === "L" ? [0, 1, 2, 3].map(j => k * 4 + j) : m === "R" ? [3, 2, 1, 0].map(j => k * 4 + j) : m === "U" ? [0, 1, 2, 3].map(j => j * 4 + k) : [3, 2, 1, 0].map(j => j * 4 + k);
      const line = idx.map(x => n.g[x]), [res, sc] = slide(line);
      if (res.some((v, j) => v !== line[j])) moved = true;
      idx.forEach((x, j) => n.g[x] = res[j]); n.sc += sc;
    }
    if (!moved) return null; spawn(n.g);
    const merge = n.g.some((v, x) => (x % 4 < 3 && v === n.g[x + 1]) || (x < 12 && v === n.g[x + 4]));
    if (n.g.every(Boolean) && !merge) n.win = -1;
    return n;
  },
  html: s => bar(`Pontos: ${s.sc}${s.win != null ? " · 💀 Fim de jogo" : ""}`) +
    grid(4, s.g.map(v => `<div class="gc t" style="${v ? `background:hsl(${(Math.log2(v) * 32) % 360},65%,62%)` : ""}">${v || ""}</div>`)) +
    `<div class="gg" style="grid-template-columns:repeat(3,1fr);max-width:210px"><span></span>${btn("U", "⬆")}<span></span>${btn("L", "⬅")}${btn("D", "⬇")}${btn("R", "➡")}</div>`
};

// ---- Campo Minado ----
const nb9 = x => { const out = [], cx = x % 9, cy = (x / 9) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = cx + dx, b = cy + dy; if ((dx || dy) && a >= 0 && a < 9 && b >= 0 && b < 9) out.push(b * 9 + a); } return out; };
const minas = {id: "minas", name: "Campo Minado", emoji: "💣", desc: "Descobre tudo sem pisar minas.", min: 1, max: 1,
  init: () => ({m: null, r: Array(81).fill(false), f: Array(81).fill(false), mode: 0, win: null}),
  move(s, m) {
    if (s.win != null) return null; const n = cl(s);
    if (m === "mode") { n.mode = 1 - s.mode; return n; }
    const x = +m; if (!(x >= 0 && x < 81)) return null;
    if (n.mode) { if (n.r[x]) return null; n.f[x] = !n.f[x]; return n; }
    if (n.f[x] || n.r[x]) return null;
    if (!n.m) { n.m = Array(81).fill(false); let k = 0; while (k < 10) { const y = R(81); if (y !== x && !n.m[y]) { n.m[y] = true; k++; } } }
    if (n.m[x]) { n.win = -1; n.r[x] = true; return n; }
    const q = [x];
    while (q.length) { const y = q.pop(); if (n.r[y] || n.f[y]) continue; n.r[y] = true; if (!nb9(y).some(z => n.m[z])) nb9(y).forEach(z => q.push(z)); }
    if (n.r.filter(Boolean).length === 71) n.win = 0;
    return n;
  },
  html: s => { const num = x => nb9(x).filter(z => s.m[z]).length;
    return bar(s.win === 0 ? "🎉 Limpaste o campo!" : s.win === -1 ? "💥 Boom! Perdeste." : "10 minas escondidas") + row(btn("mode", s.mode ? "🚩 Modo bandeira" : "⛏ Modo escavar", "wide")) +
      grid(9, s.r.map((rv, x) => rv ? `<div class="gc open">${s.m[x] ? "💣" : num(x) || ""}</div>` : btn(x, s.f[x] ? "🚩" : s.win === -1 && s.m && s.m[x] ? "💣" : "", "", s.win != null))); }
};

// ---- Quiz de Natal ----
const QS = [
  ["Em que dia se celebra o Natal?", ["24 de dezembro", "25 de dezembro", "6 de janeiro", "1 de janeiro"], 1],
  ["Quantas velas tem a coroa do Advento?", ["3", "4", "5", "7"], 1],
  ["Como se chama a ceia da noite de 24 em Portugal?", ["Merenda", "Consoada", "Ceia de Reis", "Lampreia"], 1],
  ["Que doce é feito com fatias de pão fritas?", ["Rabanadas", "Bolo-rei", "Sonhos", "Filhós de forno"], 0],
  ["Quantas renas puxam o trenó (sem o Rudolfo)?", ["6", "8", "9", "12"], 1],
  ["Em que país nasceu a tradição da árvore de Natal?", ["Alemanha", "Brasil", "Japão", "Egito"], 0],
  ["Que tradição se faz à meia-noite de 31 de dezembro?", ["Comer 12 passas", "Acender uma lareira", "Cantar as janeiras", "Pintar ovos"], 0],
  ["Quantos dias tem o mês de dezembro?", ["30", "31", "29", "28"], 1],
  ["Quem são os Reis Magos?", ["Gaspar, Belchior e Baltasar", "Pedro, Paulo e João", "Hércules, Ulisses e Aquiles", "Noé, Abraão e Moisés"], 0],
  ["Qual é a cor tradicional do fato do Pai Natal?", ["Verde", "Azul", "Vermelho", "Amarelo"], 2]
];
const quiz = {id: "quiz", name: "Quiz de Natal", emoji: "🎅", desc: "Quanto sabes sobre as festas?", min: 1, max: 1,
  init: () => ({o: sh(QS.map((_, i) => i)).slice(0, 8), i: 0, sc: 0, a: null, win: null}),
  move(s, m) {
    const n = cl(s);
    if (m === "n") { if (s.a == null) return null; n.a = null; n.i++; if (n.i >= n.o.length) n.win = 0; return n; }
    const k = +m; if (s.a != null || s.win != null || !(k >= 0 && k < 4)) return null;
    n.a = k; if (k === QS[s.o[s.i]][2]) n.sc++; return n;
  },
  html: s => { if (s.win != null) return bar(`🎉 Acertaste ${s.sc} de ${s.o.length}!`); const q = QS[s.o[s.i]];
    return bar(`Pergunta ${s.i + 1}/${s.o.length} · ${s.sc} pontos`) + bar(esc(q[0])) +
      q[1].map((t, k) => `<p>${btn(k, (s.a != null ? (k === q[2] ? "✅ " : k === s.a ? "❌ " : "") : "") + esc(t), "wide full", s.a != null)}</p>`).join("") + (s.a != null ? row(btn("n", "Seguinte →", "wide")) : ""); }
};

// ---- Puzzle 15 ----
const puzzle = {id: "puzzle15", name: "Puzzle 15", emoji: "🧩", desc: "Ordena os números de 1 a 15.", min: 1, max: 1,
  init: () => { const b = [...Array(15).keys()].map(v => v + 1).concat(0); let z = 15;
    for (let k = 0; k < 300; k++) { const c = [z % 4 > 0 && z - 1, z % 4 < 3 && z + 1, z > 3 && z - 4, z < 12 && z + 4].filter(v => v !== false); const t = c[R(c.length)]; [b[z], b[t]] = [b[t], b[z]]; z = t; }
    return {b, mv: 0, win: null}; },
  move(s, m) {
    const x = +m, z = s.b.indexOf(0), d = Math.abs(x - z);
    if (s.win != null || !(x >= 0 && x < 16) || !(d === 4 || (d === 1 && ((x / 4) | 0) === ((z / 4) | 0)))) return null;
    const n = cl(s); [n.b[x], n.b[z]] = [n.b[z], n.b[x]]; n.mv++; if (n.b.every((v, i) => v === (i + 1) % 16)) n.win = 0; return n;
  },
  html: s => bar(s.win != null ? `🎉 Resolvido em ${s.mv} jogadas!` : `Jogadas: ${s.mv}`) + grid(4, s.b.map((v, x) => btn(x, v || "", v ? "" : "blank", s.win != null)))
};

// ---- Luzes Apagadas ----
const tg = (b, x) => [x, x - 5, x + 5, x % 5 ? x - 1 : -1, x % 5 < 4 ? x + 1 : -1].forEach(y => { if (y >= 0 && y < 25) b[y] ^= 1; });
const luzes = {id: "luzes", name: "Luzes Apagadas", emoji: "💡", desc: "Apaga todas as luzes.", min: 1, max: 1,
  init: () => { const b = Array(25).fill(0); for (let k = 0; k < 12; k++) tg(b, R(25)); if (b.every(v => !v)) tg(b, 12); return {b, mv: 0, win: null}; },
  move(s, m) { const x = +m; if (s.win != null || !(x >= 0 && x < 25)) return null; const n = cl(s); tg(n.b, x); n.mv++; if (n.b.every(v => !v)) n.win = 0; return n; },
  html: s => bar(s.win != null ? `🎉 Tudo apagado em ${s.mv} jogadas!` : `Jogadas: ${s.mv}`) + grid(5, s.b.map((v, x) => btn(x, v ? "💡" : "⚫", "", s.win != null)))
};

// ---- Blackjack ----
const val = h => { let t = h.reduce((a, v) => a + Math.min(v, 10), 0); if (h.includes(1) && t + 10 <= 21) t += 10; return t; };
const nm = v => ({1: "A", 11: "J", 12: "Q", 13: "K"}[v] || v);
const blackjack = {id: "blackjack", name: "Blackjack (21)", emoji: "♠️", desc: "Chega perto de 21 sem passar.", min: 1, max: 1,
  init: () => ({p: [R(13) + 1, R(13) + 1], d: [R(13) + 1], win: null}),
  move(s, m) {
    if (s.win != null) return null; const n = cl(s);
    if (m === "hit") { n.p.push(R(13) + 1); if (val(n.p) > 21) { n.win = -1; return n; } if (val(n.p) < 21) return n; }
    else if (m !== "stand") return null;
    while (val(n.d) < 17) n.d.push(R(13) + 1);
    const a = val(n.p), b = val(n.d); n.win = b > 21 || a > b ? 0 : a === b ? -2 : -1; return n;
  },
  html: s => bar(s.win === 0 ? "🎉 Ganhaste!" : s.win === -1 ? "💀 Perdeste" : s.win === -2 ? "🤝 Empate" : "A tua vez") +
    bar(`Banca: ${s.d.map(nm).join(" ")}${s.win == null ? " 🂠" : ""} (${s.win == null ? "?" : val(s.d)})`) + bar(`Tu: ${s.p.map(nm).join(" ")} (${val(s.p)})`) +
    row(btn("hit", "Pedir carta", "wide", s.win != null) + btn("stand", "Ficar", "wide", s.win != null))
};

// ---- Cobra (canvas, tempo real) ----
const snake = {id: "cobra", name: "Cobra", emoji: "🐍", desc: "Come sem bater. Setas ou deslizar.", min: 1, max: 1,
  run(el) {
    el.innerHTML = '<p class="gs">Pontos: <b id="scs">0</b></p><canvas width="300" height="300" style="display:block;margin:0 auto;max-width:100%;background:#0f2a45;border-radius:12px;touch-action:none"></canvas><div class="gg" style="grid-template-columns:repeat(3,1fr);max-width:200px"><span></span><button class="gb" data-d="U">⬆</button><span></span><button class="gb" data-d="L">⬅</button><button class="gb" data-d="D">⬇</button><button class="gb" data-d="R">➡</button></div><p class="gs" id="scm">Toca no ecrã para recomeçar quando perderes.</p>';
    const cv = el.querySelector("canvas"), x = cv.getContext("2d"), N = 15, S = 20, D = {U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0]};
    let sn, dir, nd, food, sc, dead;
    const spawnF = () => { let f; do f = [R(N), R(N)]; while (sn.some(p => p[0] === f[0] && p[1] === f[1])); return f; };
    const reset = () => { sn = [[7, 7], [6, 7], [5, 7]]; dir = nd = [1, 0]; sc = 0; dead = false; food = spawnF(); };
    const turn = k => { const d = D[k]; if (d && !(d[0] === -dir[0] && d[1] === -dir[1])) nd = d; };
    const key = e => { const k = {ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R"}[e.key]; if (k) { e.preventDefault(); turn(k); } };
    document.addEventListener("keydown", key);
    el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => turn(b.dataset.d));
    let sx = 0, sy = 0;
    cv.ontouchstart = e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
    cv.ontouchend = e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 20) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U")); };
    cv.onclick = () => { if (dead) reset(); };
    const tick = () => {
      if (!dead) {
        dir = nd; const h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || sn.some(p => p[0] === h[0] && p[1] === h[1])) dead = true;
        else { sn.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { sc++; food = spawnF(); } else sn.pop(); }
      }
      el.querySelector("#scs").textContent = sc; if (hooks.s) hooks.s(sc);
      x.clearRect(0, 0, 300, 300); x.fillStyle = "#e63946"; x.fillRect(food[0] * S + 2, food[1] * S + 2, S - 4, S - 4);
      sn.forEach((p, k) => { x.fillStyle = dead ? "#888" : k ? "#2a9d8f" : "#8ce99a"; x.fillRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2); });
      if (dead) { x.fillStyle = "#fff"; x.font = "bold 22px sans-serif"; x.textAlign = "center"; x.fillText("Fim! Toca para recomeçar", 150, 150); }
    };
    reset(); const t = setInterval(tick, 130);
    return {stop() { clearInterval(t); document.removeEventListener("keydown", key); }};
  }
};

// ================= NOVOS JOGOS =================
const mkCanvas = (el, W, H, hint) => {
  el.innerHTML = `<p class="gs">Pontos: <b id="asc">0</b></p><canvas width="${W}" height="${H}" style="display:block;margin:0 auto;width:100%;max-width:${W}px;background:#0f2a45;border-radius:12px;touch-action:none"></canvas><p class="gs" style="font-weight:400">${hint}</p>`;
  const cv = el.querySelector("canvas"), sc = el.querySelector("#asc");
  const pos = e => { const b = cv.getBoundingClientRect(), t = (e.touches && e.touches[0]) || e; return [(t.clientX - b.left) * W / b.width, (t.clientY - b.top) * H / b.height]; };
  return {cv, x: cv.getContext("2d"), score: (v, n = v) => { sc.textContent = v; if (typeof n === "number" && hooks.s) hooks.s(n); }, pos};
};
const raf = fn => { let id, on = true, last = performance.now(); const f = t => { if (!on) return; fn(Math.min(.05, (t - last) / 1000)); last = t; id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return {stop() { on = false; cancelAnimationFrame(id); }}; };
const msg = (x, t, W, H) => { x.fillStyle = "#fff"; x.font = "bold 20px sans-serif"; x.textAlign = "center"; x.fillText(t, W / 2, H / 2); };

const breakout = {id: "tijolos", name: "Quebra-Tijolos", emoji: "🧱", desc: "Parte todos os tijolos.", min: 1, max: 1,
  run(el) {
    const c = mkCanvas(el, 320, 420, "Mexe o rato ou o dedo para controlar a raquete. Toca para recomeçar."), x = c.x;
    let px, bx, by, vx, vy, bricks, pts, state;
    const reset = () => { px = 130; bx = 160; by = 340; vx = 120; vy = -200; pts = 0; state = 0; bricks = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) bricks.push({x: k * 40, y: 30 + r * 18, a: true, r}); c.score(0); };
    const mv = e => { px = Math.max(0, Math.min(260, c.pos(e)[0] - 30)); if (e.cancelable) e.preventDefault(); };
    c.cv.onmousemove = mv; c.cv.ontouchmove = mv; c.cv.ontouchstart = mv; c.cv.onclick = () => { if (state) reset(); };
    reset();
    return raf(dt => {
      if (!state) {
        bx += vx * dt; by += vy * dt;
        if (bx < 6 || bx > 314) { vx = -vx; bx = Math.max(6, Math.min(314, bx)); }
        if (by < 6) vy = Math.abs(vy);
        if (vy > 0 && by > 394 && by < 410 && bx > px - 4 && bx < px + 64) { vy = -Math.abs(vy); vx = Math.max(-260, Math.min(260, vx + (bx - px - 30) * 4)); }
        if (by > 430) state = 1;
        for (const b of bricks) if (b.a && bx > b.x - 4 && bx < b.x + 44 && by > b.y - 4 && by < b.y + 20) { b.a = false; vy = -vy; pts++; c.score(pts); break; }
        if (bricks.every(b => !b.a)) state = 2;
      }
      x.clearRect(0, 0, 320, 420);
      bricks.forEach(b => { if (b.a) { x.fillStyle = `hsl(${b.r * 50},70%,60%)`; x.fillRect(b.x + 1, b.y, 38, 16); } });
      x.fillStyle = "#fff"; x.fillRect(px, 400, 60, 10); x.beginPath(); x.arc(bx, by, 6, 0, 7); x.fill();
      if (state) msg(x, state === 2 ? "🎉 Ganhaste! Toca para repetir" : "Fim! Toca para recomeçar", 320, 420);
    });
  }};

const pong = {id: "pong", name: "Pong", emoji: "🏓", desc: "Contra o computador. Primeiro a 7.", min: 1, max: 1,
  run(el) {
    const c = mkCanvas(el, 400, 260, "Arrasta para mexer a tua raquete (à esquerda). Toca para recomeçar."), x = c.x;
    let py, ay, bx, by, vx, vy, a, b, over;
    const serve = d => { bx = 200; by = 130; vx = 190 * d; vy = (Math.random() - .5) * 200; };
    const reset = () => { py = ay = 105; a = b = 0; over = false; serve(1); c.score("0 - 0", 0); };
    const mv = e => { py = Math.max(0, Math.min(210, c.pos(e)[1] - 25)); if (e.cancelable) e.preventDefault(); };
    c.cv.onmousemove = mv; c.cv.ontouchmove = mv; c.cv.ontouchstart = mv; c.cv.onclick = () => { if (over) reset(); };
    reset();
    return raf(dt => {
      if (!over) {
        bx += vx * dt; by += vy * dt;
        if (by < 6 || by > 254) { vy = -vy; by = Math.max(6, Math.min(254, by)); }
        ay += Math.max(-130 * dt, Math.min(130 * dt, by - 25 - ay)); ay = Math.max(0, Math.min(210, ay));
        if (vx < 0 && bx < 22 && bx > 6 && by > py - 4 && by < py + 54) { vx = Math.min(420, -vx * 1.06); vy += (by - py - 25) * 5; }
        if (vx > 0 && bx > 378 && bx < 394 && by > ay - 4 && by < ay + 54) { vx = -vx * 1.03; vy += (by - ay - 25) * 4; }
        if (bx < 0) { b++; serve(1); } else if (bx > 400) { a++; serve(-1); }
        c.score(a + " - " + b, a); if (a >= 7 || b >= 7) over = true;
      }
      x.clearRect(0, 0, 400, 260); x.fillStyle = "#fff"; x.fillRect(8, py, 8, 50); x.fillRect(384, ay, 8, 50);
      x.beginPath(); x.arc(bx, by, 6, 0, 7); x.fill();
      if (over) msg(x, a > b ? "🎉 Ganhaste! Toca para repetir" : "Perdeste! Toca para repetir", 400, 260);
    });
  }};

const apanha = {id: "prendas", name: "Apanha as Prendas", emoji: "🎁", desc: "Apanha prendas e foge do carvão.", min: 1, max: 1,
  run(el) {
    const c = mkCanvas(el, 320, 420, "Arrasta para mexer o cesto. Tens 3 vidas (o carvão tira vidas)."), x = c.x;
    let bx, it, pts, lives, t, over;
    const upd = () => c.score(pts + " · ❤️ " + lives, pts);
    const reset = () => { bx = 160; it = []; pts = 0; lives = 3; t = 0; over = false; upd(); };
    const mv = e => { bx = Math.max(24, Math.min(296, c.pos(e)[0])); if (e.cancelable) e.preventDefault(); };
    c.cv.onmousemove = mv; c.cv.ontouchmove = mv; c.cv.ontouchstart = mv; c.cv.onclick = () => { if (over) reset(); };
    reset();
    return raf(dt => {
      if (!over) {
        t += dt; if (Math.random() < dt * (1.4 + t / 40)) it.push({x: 20 + R(280), y: -10, bad: R(4) === 0, v: 90 + R(60) + t * 2});
        it.forEach(o => { o.y += o.v * dt; });
        it = it.filter(o => { if (o.y > 392 && o.y < 420 && Math.abs(o.x - bx) < 34) { if (o.bad) lives--; else pts++; upd(); return false; } return o.y < 430; });
        if (lives <= 0) over = true;
      }
      x.clearRect(0, 0, 320, 420); x.font = "28px sans-serif"; x.textAlign = "center";
      it.forEach(o => x.fillText(o.bad ? "⚫" : "🎁", o.x, o.y)); x.fillText("🧺", bx, 412);
      if (over) msg(x, "Fim! Toca para recomeçar", 320, 420);
    });
  }};

const runner = {id: "rena", name: "Salto da Rena", emoji: "🦌", desc: "Salta os pinheiros o máximo que puderes.", min: 1, max: 1,
  run(el) {
    const c = mkCanvas(el, 400, 200, "Toca no ecrã, ou carrega no espaço / seta para cima, para saltar."), x = c.x;
    let y, vy, obs, t, over;
    const reset = () => { y = 150; vy = 0; obs = []; t = 0; over = false; c.score(0); };
    const jump = () => { if (over) return reset(); if (y >= 150) vy = -430; };
    const key = e => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); jump(); } };
    document.addEventListener("keydown", key); c.cv.onpointerdown = jump;
    reset();
    const loop = raf(dt => {
      if (!over) {
        t += dt; const sp = 220 + t * 6; c.score(Math.floor(t * 10));
        vy += 1100 * dt; y = Math.min(150, y + vy * dt); if (y >= 150) vy = 0;
        if (!obs.length || obs[obs.length - 1].x < 220 - R(100)) obs.push({x: 420});
        obs.forEach(o => { o.x -= sp * dt; }); obs = obs.filter(o => o.x > -30);
        if (obs.some(o => o.x > 14 && o.x < 66 && y > 122)) over = true;
      }
      x.clearRect(0, 0, 400, 200); x.fillStyle = "#4a6a8a"; x.fillRect(0, 183, 400, 3);
      x.font = "32px sans-serif"; x.textAlign = "left"; x.save(); x.translate(58, 0); x.scale(-1, 1); x.fillText("🦌", 0, y + 30); x.restore(); obs.forEach(o => x.fillText("🎄", o.x - 15, 182));
      if (over) msg(x, "Fim! Toca para recomeçar", 400, 200);
    });
    return {stop() { loop.stop(); document.removeEventListener("keydown", key); }};
  }};

const simon = {id: "simon", name: "Simon", emoji: "🎵", desc: "Repete a sequência de cores.", min: 1, max: 1,
  run(el) {
    el.innerHTML = '<p class="gs" id="sm">Memoriza a sequência. Toca em «Começar».</p><div class="gg" style="grid-template-columns:repeat(2,1fr);max-width:260px">' +
      ["#e63946", "#2a9d8f", "#f4a261", "#4895ef"].map((col, i) => `<button class="gb" data-k="${i}" style="background:${col};opacity:.55"></button>`).join("") +
      '</div><p class="gs"><button class="gb wide" id="sgo">Começar</button></p>';
    const bs = [...el.querySelectorAll("[data-k]")], say = el.querySelector("#sm");
    let seq = [], pos = 0, input = false, tm = [];
    const flash = (i, ms = 350) => { beep([262, 330, 392, 523][i], ms / 1000 + .1); bs[i].style.opacity = 1; tm.push(setTimeout(() => { bs[i].style.opacity = .55; }, ms)); };
    const play = () => { input = false; pos = 0; say.textContent = "Olha com atenção…"; seq.forEach((k, j) => tm.push(setTimeout(() => flash(k), 600 + j * 650))); tm.push(setTimeout(() => { input = true; say.textContent = "A tua vez!"; }, 600 + seq.length * 650)); };
    const next = () => { seq.push(R(4)); play(); };
    bs.forEach(b => { b.onclick = () => {
      if (!input) return; const k = +b.dataset.k; flash(k, 200);
      if (k !== seq[pos]) { beep(110, .6); input = false; say.textContent = `Falhaste! Chegaste à ronda ${seq.length}. Toca em Começar.`; seq = []; return; }
      if (++pos === seq.length) { input = false; say.textContent = "Muito bem!"; if (hooks.s) hooks.s(seq.length); tm.push(setTimeout(next, 700)); }
    }; });
    el.querySelector("#sgo").onclick = () => { tm.forEach(clearTimeout); tm = []; seq = []; next(); };
    return {stop() { tm.forEach(clearTimeout); }};
  }};

const toupeira = {id: "toupeira", name: "Caça à Toupeira", emoji: "🐹", desc: "Apanha o máximo em 30 segundos.", min: 1, max: 1,
  run(el) {
    el.innerHTML = '<p class="gs">Pontos: <b id="tp">0</b> · Tempo: <b id="tt">30</b></p><div class="gg" style="grid-template-columns:repeat(3,1fr);max-width:300px">' +
      Array.from({length: 9}, (_, i) => `<button class="gb" data-h="${i}"></button>`).join("") + '</div><p class="gs"><button class="gb wide" id="tgo">Começar</button></p>';
    const hs = [...el.querySelectorAll("[data-h]")], P = el.querySelector("#tp"), T = el.querySelector("#tt");
    let pts = 0, left = 0, up = -1, iv, mv;
    const show = () => { hs.forEach(b => { b.textContent = ""; }); up = R(9); hs[up].textContent = "🐹"; };
    hs.forEach((b, i) => { b.onclick = () => { if (left > 0 && i === up) { pts++; P.textContent = pts; if (hooks.s) hooks.s(pts); show(); } }; });
    el.querySelector("#tgo").onclick = () => {
      clearInterval(iv); clearInterval(mv); pts = 0; left = 30; P.textContent = 0; T.textContent = 30; show();
      mv = setInterval(show, 800);
      iv = setInterval(() => { left--; T.textContent = left; if (left <= 0) { clearInterval(iv); clearInterval(mv); hs.forEach(b => { b.textContent = ""; }); up = -1; } }, 1000);
    };
    return {stop() { clearInterval(iv); clearInterval(mv); }};
  }};

const hanoi = {id: "hanoi", name: "Torre de Hanói", emoji: "🗼", desc: "Muda os discos para a última torre.", min: 1, max: 1,
  init: () => ({t: [[4, 3, 2, 1], [], []], sel: null, mv: 0, win: null}),
  move(s, m) {
    const k = +m; if (s.win != null || !(k >= 0 && k <= 2)) return null; const n = cl(s);
    if (s.sel == null) { if (!s.t[k].length) return null; n.sel = k; return n; }
    if (k === s.sel) { n.sel = null; return n; }
    const d = s.t[s.sel][s.t[s.sel].length - 1], top = s.t[k][s.t[k].length - 1];
    if (top !== undefined && top < d) return null;
    n.t[k].push(n.t[s.sel].pop()); n.sel = null; n.mv++; if (n.t[2].length === 4) n.win = 0; return n;
  },
  html: s => bar(s.win != null ? `🎉 Resolvido em ${s.mv} jogadas!` : `Jogadas: ${s.mv} · ${s.sel == null ? "escolhe uma torre" : "escolhe o destino"}`) +
    row([0, 1, 2].map(k => `<div style="flex:1;max-width:120px;text-align:center">${btn(k, "Torre " + (k + 1), "wide" + (s.sel === k ? " sel" : ""), s.win != null)}<div style="display:flex;flex-direction:column-reverse;align-items:center;min-height:110px;margin-top:6px">${s.t[k].map(d => `<div style="height:20px;width:${d * 22 + 12}px;background:hsl(${d * 60},65%,55%);border-radius:5px;margin-top:2px"></div>`).join("")}</div></div>`).join(""))
};

const COL6 = ["#e63946", "#f4a261", "#2a9d8f", "#4895ef", "#9b5de5", "#ffd166"];
const inunda = {id: "inunda", name: "Inundação", emoji: "🌊", desc: "Pinta tudo da mesma cor em 22 jogadas.", min: 1, max: 1,
  init: () => ({b: Array.from({length: 100}, () => R(6)), mv: 0, win: null}),
  move(s, m) {
    const c = +m; if (s.win != null || !(c >= 0 && c < 6) || c === s.b[0]) return null;
    const n = cl(s), old = s.b[0], q = [0], seen = new Set([0]);
    while (q.length) {
      const x = q.pop(); n.b[x] = c; const r = (x / 10) | 0, k = x % 10;
      for (const y of [k > 0 && x - 1, k < 9 && x + 1, r > 0 && x - 10, r < 9 && x + 10]) if (y !== false && !seen.has(y) && s.b[y] === old) { seen.add(y); q.push(y); }
    }
    n.mv++; if (n.b.every(v => v === c)) n.win = 0; else if (n.mv >= 22) n.win = -1; return n;
  },
  html: s => bar(s.win === 0 ? `🎉 Conseguiste em ${s.mv} jogadas!` : s.win === -1 ? "💀 Ficaste sem jogadas." : `Jogadas: ${s.mv}/22`) +
    grid(10, s.b.map(v => `<div class="gc" style="background:${COL6[v]}"></div>`)) + row(COL6.map((col, k) => btn(k, "&nbsp;", "wide", s.win != null || k === s.b[0], `style="background:${col};min-width:44px"`)).join(""))
};

const mat = {id: "matematica", name: "Matemática Rápida", emoji: "➕", desc: "10 contas de cabeça.", min: 1, max: 1,
  init: () => ({q: Array.from({length: 10}, () => [R(11) + 2, R(10) + 2, ["+", "-", "×"][R(3)]]), i: 0, sc: 0, hint: "", win: null}),
  move(s, m) {
    if (s.win != null) return null; const v = String(m).split(":")[1]; if (v == null || v === "" || isNaN(+v)) return null;
    const [a, b, o] = s.q[s.i], r = o === "+" ? a + b : o === "-" ? a - b : a * b, n = cl(s);
    if (+v === r) { n.sc++; n.hint = "✅ Certo!"; } else n.hint = `❌ Era ${r}`;
    n.i++; if (n.i >= 10) n.win = 0; return n;
  },
  html: s => s.win != null ? bar(`🎉 Acertaste ${s.sc} de 10!`) : bar(`Conta ${s.i + 1}/10 · ${s.sc} certas`) + bar(s.hint) +
    `<p class="gs" style="font-size:2rem">${s.q[s.i][0]} ${s.q[s.i][2]} ${s.q[s.i][1]} = ?</p>` + row(`<input id="gin" type="number" style="max-width:120px">` + btn("a", "OK", "wide", false, 'data-inp="gin"'))
};

// ---- Pontos e Caixas (2 online) ----
const caixas = {id: "caixas", name: "Pontos e Caixas", emoji: "🔲", desc: "Fecha caixas e joga outra vez.", min: 2, max: 2,
  init: () => ({h: Array(20).fill(-1), v: Array(20).fill(-1), o: Array(16).fill(-1), turn: 0, sc: [0, 0], win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null; const [t, r, c] = String(m).split(","), rr = +r, cc = +c, n = cl(s);
    if (t === "h") { if (!(rr >= 0 && rr <= 4 && cc >= 0 && cc <= 3) || s.h[rr * 4 + cc] >= 0) return null; n.h[rr * 4 + cc] = i; }
    else if (t === "v") { if (!(rr >= 0 && rr <= 3 && cc >= 0 && cc <= 4) || s.v[rr * 5 + cc] >= 0) return null; n.v[rr * 5 + cc] = i; }
    else return null;
    let got = 0;
    for (let br = 0; br < 4; br++) for (let bc = 0; bc < 4; bc++)
      if (n.o[br * 4 + bc] < 0 && n.h[br * 4 + bc] >= 0 && n.h[(br + 1) * 4 + bc] >= 0 && n.v[br * 5 + bc] >= 0 && n.v[br * 5 + bc + 1] >= 0) { n.o[br * 4 + bc] = i; n.sc[i]++; got++; }
    if (n.o.every(v => v >= 0)) n.win = n.sc[0] === n.sc[1] ? -1 : n.sc[0] > n.sc[1] ? 0 : 1; else if (!got) n.turn = 1 - i;
    return n;
  },
  html: (s, i, names) => { const cells = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if (y % 2 === 0 && x % 2 === 0) cells.push('<div class="dt"></div>');
      else if (y % 2 === 0) { const r = y / 2, c = (x - 1) / 2, v = s.h[r * 4 + c]; cells.push(btn(`h,${r},${c}`, "", "eg" + (v >= 0 ? " on" + v : ""), s.win != null || v >= 0 || s.turn !== i)); }
      else if (x % 2 === 0) { const r = (y - 1) / 2, c = x / 2, v = s.v[r * 5 + c]; cells.push(btn(`v,${r},${c}`, "", "eg" + (v >= 0 ? " on" + v : ""), s.win != null || v >= 0 || s.turn !== i)); }
      else { const o = s.o[((y - 1) / 2) * 4 + (x - 1) / 2]; cells.push(`<div class="bx">${o >= 0 ? PC4[o] : ""}</div>`); }
    }
    return bar(st(s, i, names)) + bar(`${PC4[0]} ${esc(names[0])}: ${s.sc[0]} · ${PC4[1]} ${esc(names[1])}: ${s.sc[1]}`) +
      `<div class="gg db" style="grid-template-columns:repeat(4,14px 1fr) 14px;grid-template-rows:repeat(4,14px 1fr) 14px">${cells.join("")}</div>`; }
};

// ---- Quiz em Família (2–4 online) ----
const quizfam = {id: "quizfam", name: "Quiz em Família", emoji: "🎤", desc: "Perguntas à vez (2–4 jogadores).", min: 2, max: 4,
  init: n => ({o: sh(QS.map((_, i) => i)).slice(0, 8), i: 0, turn: 0, sc: Array(n).fill(0), a: null, n, win: null}),
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null; const n = cl(s);
    if (m === "n") {
      if (s.a == null) return null; n.a = null; n.i++;
      if (n.i >= n.o.length) { const mx = Math.max(...n.sc); n.win = n.sc.filter(v => v === mx).length > 1 ? -1 : n.sc.indexOf(mx); } else n.turn = (i + 1) % s.n;
      return n;
    }
    const k = +m; if (s.a != null || !(k >= 0 && k < 4)) return null; n.a = k; if (k === QS[s.o[s.i]][2]) n.sc[i]++; return n;
  },
  html: (s, i, names) => { const tab = bar(s.sc.map((v, k) => `${esc(names[k])}: ${v}`).join(" · "));
    if (s.win != null) return bar(st(s, i, names)) + tab; const q = QS[s.o[s.i]];
    return bar(`Pergunta ${s.i + 1}/${s.o.length} · Vez de ${esc(names[s.turn])}`) + bar(esc(q[0])) +
      q[1].map((t, k) => `<p>${btn(k, (s.a != null ? (k === q[2] ? "✅ " : k === s.a ? "❌ " : "") : "") + esc(t), "wide full", s.a != null || s.turn !== i)}</p>`).join("") +
      (s.a != null && s.turn === i ? row(btn("n", "Seguinte →", "wide")) : "") + tab; }
};

// ---- Damas (2 online) ----
const dirs = v => v >= 2 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : v % 2 === 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
const legal = (b, p, mid) => {
  const caps = [], simp = [];
  for (let x = 0; x < 64; x++) {
    const v = b[x]; if (v < 0 || v % 2 !== p || (mid != null && x !== mid)) continue;
    const r = x >> 3, c = x & 7;
    for (const [dr, dc] of dirs(v)) {
      const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const m = b[r1 * 8 + c1];
      if (m < 0) { if (mid == null) simp.push([x, r1 * 8 + c1]); }
      else if (m % 2 !== p && r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2 * 8 + c2] < 0) caps.push([x, r2 * 8 + c2]);
    }
  }
  return caps.length ? {caps: true, list: caps} : {caps: false, list: simp};
};
const damas = {id: "damas", name: "Damas", emoji: "🔴", desc: "Captura é obrigatória. Chega ao fundo para coroar.", min: 2, max: 2,
  init: () => { const b = Array(64).fill(-1); for (let x = 0; x < 64; x++) { const r = x >> 3, c = x & 7; if ((r + c) % 2 === 1) { if (r < 3) b[x] = 1; else if (r > 4) b[x] = 0; } } return {b, turn: 0, sel: null, mid: null, win: null}; },
  move(s, m, i) {
    if (s.win != null || s.turn !== i) return null;
    const t = String(m)[0], x = +String(m).slice(1); if (!(x >= 0 && x < 64)) return null;
    const L = legal(s.b, i, s.mid), n = cl(s);
    if (t === "s") { if (!L.list.some(([a]) => a === x)) return null; n.sel = x; return n; }
    if (t !== "t" || s.sel == null || !L.list.some(([a, b]) => a === s.sel && b === x)) return null;
    const v = n.b[s.sel]; n.b[s.sel] = -1; n.b[x] = v; let promoted = false;
    if (L.caps) n.b[(s.sel + x) / 2] = -1;
    if (v < 2 && ((i === 0 && x < 8) || (i === 1 && x >= 56))) { n.b[x] = v + 2; promoted = true; }
    n.sel = null; n.mid = null;
    if (L.caps && !promoted && legal(n.b, i, x).caps) { n.mid = x; n.sel = x; return n; }
    n.turn = 1 - i; if (!legal(n.b, 1 - i, null).list.length) n.win = i;
    return n;
  },
  html: (s, i, names) => {
    const L = s.turn === i && s.win == null ? legal(s.b, i, s.mid) : {list: []}, order = [...Array(64).keys()]; if (i === 1) order.reverse();
    const cells = order.map(x => {
      const r = x >> 3, c = x & 7, v = s.b[x]; if ((r + c) % 2 === 0) return '<div class="gc light"></div>';
      const tgt = s.sel != null && L.list.some(([a, b]) => a === s.sel && b === x), src = L.list.some(([a]) => a === x);
      return btn(tgt ? "t" + x : "s" + x, v < 0 ? (tgt ? "·" : "") : (v >= 2 ? ["🟥", "🟦"] : ["🔴", "🔵"])[v % 2], s.sel === x ? "sel" : "", !(tgt || src));
    });
    return bar(st(s, i, names)) + bar("🔴/🔵 peças · 🟥/🟦 damas") + grid(8, cells, "ck");
  }
};

// ================= JOGOS DA 3ª RONDA =================
const HX = 9, hexN = (r, c) => [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c - 1]].filter(([a, b]) => a >= 0 && a < HX && b >= 0 && b < HX);
const hex = {id: "hex", name: "Hex", emoji: "⬡", desc: "Liga os teus dois lados do tabuleiro.", min: 2, max: 2,
  init: () => ({b: Array(81).fill(-1), turn: 0, win: null}),
  move(s, m, i) {
    m = +m; if (s.win != null || s.turn !== i || !(m >= 0 && m < 81) || s.b[m] >= 0) return null;
    const n = cl(s); n.b[m] = i; const q = [];
    for (let k = 0; k < HX; k++) { const x = i === 0 ? k : k * HX; if (n.b[x] === i) q.push(x); }
    const seen = new Set(q); let won = false;
    while (q.length) {
      const x = q.pop(), r = (x / HX) | 0, c = x % HX;
      if ((i === 0 && r === HX - 1) || (i === 1 && c === HX - 1)) { won = true; break; }
      for (const [a, b] of hexN(r, c)) { const y = a * HX + b; if (n.b[y] === i && !seen.has(y)) { seen.add(y); q.push(y); } }
    }
    if (won) n.win = i; else n.turn = 1 - i; return n;
  },
  html: (s, i, names) => bar(st(s, i, names)) + bar("🔴 liga cima ↔ baixo · 🔵 liga esquerda ↔ direita") +
    `<div class="hx">${Array.from({length: HX}, (_, r) => `<div class="nr" style="gap:2px;margin:2px 0;justify-content:flex-start;flex-wrap:nowrap;padding-left:${r * 15}px">${Array.from({length: HX}, (_, c) => btn(r * HX + c, s.b[r * HX + c] < 0 ? "" : PC4[s.b[r * HX + c]], "hxc", s.win != null || s.b[r * HX + c] >= 0 || s.turn !== i)).join("")}</div>`).join("")}</div>`
};

const TW = ["NATAL", "FESTA", "PRATO", "LUZES", "TRENO", "VELAS", "MESAS", "BOLOS", "VINHO", "RENAS", "CANTO", "JOGOS", "AMIGO", "TEMPO", "SONHO", "DOCES", "FRUTA", "SALAO", "NOITE", "FOGOS", "PRAIA", "MUNDO", "FAMIL", "CASAL", "BRIDE"].filter(w => w !== "FAMIL" && w !== "BRIDE");
const tcol = (w, g) => { const res = Array(5).fill("g"), pool = [...w]; for (let i = 0; i < 5; i++) if (g[i] === w[i]) { res[i] = "c"; pool[i] = null; } for (let i = 0; i < 5; i++) if (res[i] !== "c") { const k = pool.indexOf(g[i]); if (k >= 0) { res[i] = "y"; pool[k] = null; } } return res; };
const termo = {id: "termo", name: "Termo", emoji: "🔤", desc: "Descobre a palavra de 5 letras em 6 tentativas.", min: 1, max: 1,
  init: () => ({w: TW[R(TW.length)], g: [], win: null}),
  move(s, m) {
    if (s.win != null) return null; const w = String(m).split(":")[1]?.toUpperCase().trim(); if (!w || !/^[A-Z]{5}$/.test(w)) return null;
    const n = cl(s); n.g.push(w); if (w === s.w) n.win = 0; else if (n.g.length >= 6) n.win = -1; return n;
  },
  html: s => bar(s.win === 0 ? `🎉 Acertaste em ${s.g.length}!` : s.win === -1 ? `💀 Era ${s.w}` : `Tentativa ${s.g.length + 1}/6 · 🟩 certa · 🟧 noutro sítio`) +
    grid(5, s.g.flatMap(g => tcol(s.w, g).map((c, k) => `<div class="gc t" style="background:${c === "c" ? "#2a9d8f" : c === "y" ? "#f4a261" : "#777"};color:#fff">${g[k]}</div>`)), "tm") +
    (s.win == null ? row('<input id="gin" maxlength="5" style="max-width:130px;text-transform:uppercase">' + btn("g", "OK", "wide", false, 'data-inp="gin"')) : "")
};

const sdBase = () => { const d = sh([1, 2, 3, 4, 5, 6, 7, 8, 9]), bands = sh([0, 1, 2]), rows = bands.flatMap(b => sh([0, 1, 2]).map(r => b * 3 + r)), cols = sh([0, 1, 2]).flatMap(b => sh([0, 1, 2]).map(c => b * 3 + c)); return rows.flatMap(r => cols.map(c => d[(r * 3 + ((r / 3) | 0) + c) % 9])); };
const sdOk = g => { const u = a => a.every(v => v) && new Set(a).size === 9; for (let k = 0; k < 9; k++) { if (!u(g.slice(k * 9, k * 9 + 9)) || !u(Array.from({length: 9}, (_, r) => g[r * 9 + k]))) return false; const br = ((k / 3) | 0) * 3, bc = (k % 3) * 3; if (!u(Array.from({length: 9}, (_, t) => g[(br + ((t / 3) | 0)) * 9 + bc + (t % 3)]))) return false; } return true; };
const sudoku = {id: "sudoku", name: "Sudoku", emoji: "🔟", desc: "Preenche sem repetir linhas, colunas e quadrados.", min: 1, max: 1,
  init: () => { const g = sdBase(), f = g.map(() => true); sh([...Array(81).keys()]).slice(0, 42).forEach(x => { g[x] = 0; f[x] = false; }); return {g, f, sel: null, win: null}; },
  move(s, m) {
    if (s.win != null) return null; const t = String(m)[0], x = +String(m).slice(1), n = cl(s);
    if (t === "s") { if (!(x >= 0 && x < 81) || s.f[x]) return null; n.sel = x; return n; }
    if (t === "d" && s.sel != null && x >= 0 && x <= 9) { n.g[s.sel] = x; if (sdOk(n.g)) n.win = 0; return n; }
    return null;
  },
  html: s => bar(s.win === 0 ? "🎉 Sudoku resolvido!" : s.sel == null ? "Toca numa casa vazia e escolhe o número." : "Escolhe o número (✖ apaga).") +
    grid(9, s.g.map((v, x) => btn("s" + x, v || "", `${s.f[x] ? "fx" : "us"}${s.sel === x ? " sel" : ""}${x % 9 % 3 === 2 && x % 9 < 8 ? " br" : ""}${((x / 9) | 0) % 3 === 2 && x < 72 ? " bb" : ""}`, s.win != null)), "sd") +
    row([1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => btn("d" + k, k, "sm2", s.win != null || s.sel == null)).join("") + btn("d0", "✖", "sm2", s.win != null || s.sel == null))
};

const flappy = {id: "flappy", name: "Natal Voador", emoji: "🎅", desc: "Toca para voar entre os canos.", min: 1, max: 1,
  run(el) {
    const c = mkCanvas(el, 320, 420, "Toca no ecrã (ou espaço) para voar."), x = c.x; let y, vy, pipes, pts, over;
    const reset = () => { y = 200; vy = 0; pipes = []; pts = 0; over = false; c.score(0); };
    const flap = () => { if (over) return reset(); vy = -300; };
    const key = e => { if (e.code === "Space") { e.preventDefault(); flap(); } };
    document.addEventListener("keydown", key); c.cv.onpointerdown = flap; reset();
    const loop = raf(dt => {
      if (!over) {
        vy += 900 * dt; y += vy * dt;
        if (!pipes.length || pipes[pipes.length - 1].x < 160) pipes.push({x: 340, g: 90 + R(190), p: false});
        pipes.forEach(p => { p.x -= 120 * dt; if (!p.p && p.x < 40) { p.p = true; pts++; c.score(pts); } }); pipes = pipes.filter(p => p.x > -50);
        if (y < 10 || y > 410 || pipes.some(p => p.x < 96 && p.x > 24 && (y < p.g + 14 || y > p.g + 106))) over = true;
      }
      x.clearRect(0, 0, 320, 420); x.fillStyle = "#2a9d8f"; pipes.forEach(p => { x.fillRect(p.x, 0, 40, p.g); x.fillRect(p.x, p.g + 120, 40, 420); });
      x.font = "28px sans-serif"; x.textAlign = "left"; x.fillText("🎅", 64, y + 10);
      if (over) msg(x, "Fim! Toca para recomeçar", 320, 420);
    });
    return {stop() { loop.stop(); document.removeEventListener("keydown", key); }};
  }};

const SL = ["🍒", "🔔", "⭐", "🎁", "🎄", "7️⃣"];
const slots = {id: "slots", name: "Slots de Natal", emoji: "🎰", desc: "Chega a 100 moedas antes de ficares sem nada.", min: 1, max: 1,
  init: () => ({r: ["🍒", "🔔", "⭐"], coins: 20, spins: 0, last: "", win: null}),
  move(s, m) {
    if (m !== "spin" || s.win != null) return null; const n = cl(s); n.coins--; n.spins++; n.r = [SL[R(6)], SL[R(6)], SL[R(6)]];
    const [a, b, c] = n.r; let g = 0;
    if (a === b && b === c) g = a === "7️⃣" ? 50 : 20; else if (a === b || b === c || a === c) g = 3;
    n.coins += g; n.last = g ? `+${g} moedas!` : "Sem sorte…"; if (n.coins >= 100) n.win = 0; else if (n.coins <= 0) n.win = -1; return n;
  },
  html: s => bar(s.win === 0 ? "🎉 Jackpot! Chegaste às 100 moedas!" : s.win === -1 ? "💀 Ficaste sem moedas." : `Moedas: ${s.coins}`) + `<p class="gs" style="font-size:2.4rem">${s.r.join(" ")}</p>` + bar(s.last) + row(btn("spin", "🎰 Rodar (1 moeda)", "wide", s.win != null)) + bar(`Jogadas: ${s.spins}`)
};

const makeQuiz = (id, name, emoji, desc, Q) => ({id, name, emoji, desc, min: 1, max: 1,
  init: () => ({o: sh(Q.map((_, i) => i)).slice(0, 8), i: 0, sc: 0, a: null, win: null}),
  move(s, m) {
    const n = cl(s);
    if (m === "n") { if (s.a == null) return null; n.a = null; n.i++; if (n.i >= n.o.length) n.win = 0; return n; }
    const k = +m; if (s.a != null || s.win != null || !(k >= 0 && k < 4)) return null; n.a = k; if (k === Q[s.o[s.i]][2]) n.sc++; return n;
  },
  html: s => { if (s.win != null) return bar(`🎉 Acertaste ${s.sc} de ${s.o.length}!`); const q = Q[s.o[s.i]];
    return bar(`Pergunta ${s.i + 1}/${s.o.length} · ${s.sc} pontos`) + bar(esc(q[0])) +
      q[1].map((t, k) => `<p>${btn(k, (s.a != null ? (k === q[2] ? "✅ " : k === s.a ? "❌ " : "") : "") + esc(t), "wide full", s.a != null)}</p>`).join("") + (s.a != null ? row(btn("n", "Seguinte →", "wide")) : ""); }
});
const quizcg = makeQuiz("quizcg", "Quiz de Cultura Geral", "🧠", "Testa o que sabes do mundo.", [
  ["Qual é a capital de Portugal?", ["Porto", "Lisboa", "Coimbra", "Faro"], 1], ["Qual é o maior oceano?", ["Atlântico", "Pacífico", "Índico", "Ártico"], 1],
  ["Quantos continentes existem?", ["5", "6", "7", "8"], 2], ["Quem escreveu Os Lusíadas?", ["Camões", "Pessoa", "Saramago", "Eça de Queirós"], 0],
  ["Qual o planeta mais perto do Sol?", ["Vénus", "Mercúrio", "Terra", "Marte"], 1], ["Qual é o maior rio da Península Ibérica?", ["Tejo", "Douro", "Ebro", "Guadiana"], 0],
  ["Quantos lados tem um hexágono?", ["5", "6", "7", "8"], 1], ["Em que ano foi o 25 de Abril?", ["1964", "1974", "1984", "1976"], 1],
  ["Qual é o maior animal terrestre?", ["Elefante", "Girafa", "Hipopótamo", "Rinoceronte"], 0], ["Qual é a capital de França?", ["Lyon", "Marselha", "Paris", "Nice"], 2]]);
const quizano = makeQuiz("quizano", "Quiz de Ano Novo", "🎆", "Tudo sobre a passagem de ano.", [
  ["Em que dia começa o ano novo?", ["31 de dezembro", "1 de janeiro", "6 de janeiro", "25 de dezembro"], 1], ["Quantas passas se comem à meia-noite?", ["6", "10", "12", "24"], 2],
  ["Que bebida se usa para o brinde?", ["Champanhe", "Leite", "Sumo de laranja", "Chá"], 0], ["Em que cidade desce a famosa bola na Times Square?", ["Londres", "Nova Iorque", "Paris", "Sydney"], 1],
  ["Quantos meses tem um ano?", ["10", "11", "12", "13"], 2], ["Quantos segundos tem a contagem decrescente tradicional?", ["5", "10", "30", "60"], 1],
  ["Em que país tocam 108 badaladas de sino na passagem de ano?", ["Japão", "Brasil", "Índia", "Egito"], 0]]);

export const META = {
  "2048": {sc: s => s.sc}, quiz: {sc: s => s.sc}, quizcg: {sc: s => s.sc}, quizano: {sc: s => s.sc}, matematica: {sc: s => s.sc}, slots: {sc: s => s.coins},
  memoria: {sc: s => s.tries, low: true}, adivinha: {sc: s => s.win === 0 ? s.g : null, low: true},
  puzzle15: {sc: s => s.win === 0 ? s.mv : null, low: true}, luzes: {sc: s => s.win === 0 ? s.mv : null, low: true}, hanoi: {sc: s => s.win === 0 ? s.mv : null, low: true}, inunda: {sc: s => s.win === 0 ? s.mv : null, low: true},
  forca: {sc: s => s.win === 0 ? 7 - s.bad : null}, termo: {sc: s => s.win === 0 ? 7 - s.g.length : null},
  minas: {sc: s => s.win === 0 ? 1 : null, sum: true}, blackjack: {sc: s => s.win === 0 ? 1 : null, sum: true}, sudoku: {sc: s => s.win === 0 ? 1 : null, sum: true}
};

export const GAMES = [
  mnk("galo", "Jogo do Galo", "❌", "Três em linha.", 3, 3, 3, false, ["❌", "⭕"]),
  mnk("quatro", "Quatro em Linha", "🔴", "Deixa cair as peças.", 7, 6, 4, true, ["🔴", "🟡"]),
  mnk("cinco", "Cinco em Linha", "⚫", "Gomoku num tabuleiro 15×15.", 15, 15, 5, false, ["⚫", "⚪"]),
  reversi, damas, nim, ppt, pig, memoria, cobras, adivinha, forca, mancala, corrida, caixas, quizfam,
  snake, breakout, pong, apanha, runner, simon, toupeira, g2048, minas, quiz, puzzle, luzes, blackjack, hanoi, inunda, mat, hex, termo, sudoku, flappy, slots, quizcg, quizano
];
