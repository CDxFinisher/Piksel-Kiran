'use strict';
(() => {
  // ================= CONSTANTS =================
  const W = 320, H = 420, S = 3;
  const L = 6, R = 314, T = 30;
  const BW = 22, BH = 10, COLS = 14, BTOP = 46;
  const PADDLE_Y = 386, PADDLE_H = 6;
  const BR = 2; // ball half-size
  const FONT = '"Press Start 2P", monospace';

  const BRICK = {
    '1': { c: '#29adff', hp: 1, pts: 50 },
    '2': { c: '#00e436', hp: 1, pts: 60 },
    '3': { c: '#ffec27', hp: 1, pts: 70 },
    '4': { c: '#ffa300', hp: 1, pts: 80 },
    '5': { c: '#ff004d', hp: 1, pts: 90 },
    '6': { c: '#ff77a8', hp: 1, pts: 100 },
    'H': { c: '#8a7fb0', hp: 2, pts: 120 },
    'S': { c: '#c2c3c7', hp: 3, pts: 200 },
    'M': { c: '#b8862b', hp: Infinity, pts: 0, metal: true },
    'X': { c: '#c4182f', hp: 1, pts: 150, explode: true },
  };

  const CAPS = {
    G: { c: '#29adff', w: 20, label: 'GENİŞLET' },
    Y: { c: '#00e436', w: 15, label: 'YAVAŞLAT' },
    'Ç': { c: '#ff77a8', w: 17, label: 'ÇOKLU TOP' },
    L: { c: '#ff004d', w: 14, label: 'LAZER' },
    T: { c: '#ffa300', w: 13, label: 'TUTKAL' },
    '+': { c: '#c2c3c7', w: 5, label: '+1 CAN' },
    K: { c: '#7e2553', w: 9, label: 'KÜÇÜLT' },
  };

  const LEVELS = [
    { name: 'BAŞLANGIÇ', theme: ['#120d33', '#1a1347'], map: [
      '', '',
      '66666666666666',
      '55555555555555',
      '44444444444444',
      '33333333333333',
      '22222222222222',
      '11111111111111',
    ] },
    { name: 'PİRAMİT', theme: ['#0d2233', '#123047'], map: [
      '', '',
      '......66......',
      '.....5555.....',
      '....444444....',
      '...33333333...',
      '..2222222222..',
      '.111111111111.',
      'HHHHHHHHHHHHHH',
    ] },
    { name: 'ZİKZAK', theme: ['#2a0d2e', '#3a1240'], map: [
      '',
      '6.....66.....6',
      '55...5555...55',
      '444.444444.444',
      'MMMMM....MMMMM',
      '33333333333333',
      '2.2.2.2.2.2.2.',
      '.1.1.1.1.1.1.1',
    ] },
    { name: 'KALE', theme: ['#1b1b1b', '#262633'], map: [
      '',
      'H.H.H....H.H.H',
      'HHHHH....HHHHH',
      'H555H....H555H',
      'H444H.XX.H444H',
      'H333H....H333H',
      'HHHHH2222HHHHH',
      '.....1111.....',
    ] },
    { name: 'UZAY İSTİLACISI', theme: ['#071a12', '#0c2a1c'], map: [
      '',
      '...4......4...',
      '....4....4....',
      '...44444444...',
      '..44.4444.44..',
      '.444444444444.',
      '.4.44444444.4.',
      '.4.4......4.4.',
      '....44..44....',
      '',
      'SSSSSSSSSSSSSS',
    ] },
    { name: 'BOMBA FABRİKASI', theme: ['#2e140a', '#40200f'], map: [
      '', '',
      '66X66X66X66X66',
      '55555555555555',
      'X44X44X44X44X4',
      '33333333333333',
      '22X22X22X22X22',
      '11111111111111',
      'HHHHHHHHHHHHHH',
    ] },
    { name: 'LABİRENT', theme: ['#0b1636', '#122052'], map: [
      '',
      'MMMMMM..MMMMMM',
      '666666..666666',
      'M..MMM..MMM..M',
      '5555555555555',
      'MMMMM....MMMMM',
      '44444444444444',
      'HHH..HHHH..HHH',
      '33333333333333',
    ] },
    { name: 'KALP', theme: ['#2e0a1c', '#401028'], map: [
      '',
      '..666....666..',
      '.66666..66666.',
      '55555555555555',
      '55555X55X55555',
      '.444444444444.',
      '..3333333333..',
      '...22222222...',
      '....111111....',
      '.....HHHH.....',
      '......SS......',
    ] },
    { name: 'GÜMÜŞ KAFES', theme: ['#151a24', '#1f2736'], map: [
      '',
      'SSSSSSSSSSSSSS',
      'S666666666666S',
      'S5MMMM..MMMM5S',
      'S444444444444S',
      'S3333XXXX3333S',
      'S222222222222S',
      'SHHHHHHHHHHHHS',
    ] },
    { name: 'ÇEKİRDEK', boss: true, theme: ['#1a0612', '#2a0a1e'], map: [
      '', '', '', '', '', '', '',
      'HH.HH.HH.HH.HH',
      '11111111111111',
    ] },
  ];
  LEVELS.forEach(l => { l.map = l.map.map(r => (r + '..............').slice(0, COLS)); });

  // ================= STATE =================
  const canvas = document.getElementById('game');
  canvas.width = W * S; canvas.height = H * S;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const scoresTable = [
    { name: 'KRL', score: 42000, level: 10 },
    { name: 'ZEY', score: 31500, level: 9 },
    { name: 'MEH', score: 24800, level: 7 },
    { name: 'ECE', score: 18200, level: 6 },
    { name: 'BOR', score: 12600, level: 5 },
    { name: 'SLN', score: 9000, level: 4 },
    { name: 'TAN', score: 6400, level: 3 },
    { name: 'ATA', score: 4200, level: 3 },
    { name: 'IŞK', score: 2500, level: 2 },
    { name: 'NUR', score: 1200, level: 1 },
  ];

  const G = {
    mode: 'title', demo: true, time: 0,
    score: 0, lives: 3, level: 0, loop: 0, nextLife: 25000,
    bricks: [], remaining: 0, balls: [], caps: [], bolts: [], bullets: [], parts: [], popups: [], pending: [],
    boss: null, paddle: { x: 160, w: 40 },
    fx: { grow: 0, shrink: 0, laser: 0, catch: 0, slow: 0 },
    combo: 0, bestCombo: 0, speed: 160, baseSpeed: 160, levelTime: 0, bannerT: 0, timer: 0, clearDelay: -1,
    shake: 0, flash: 0, laserCd: 0, tally: null, bricksBroken: 0,
    stats: { games: 0, bricks: 0, combo: 0 }, unlocked: 1, lastEntry: -1,
  };
  const bgPatterns = [];

  // ================= UTIL =================
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pad = (n, l) => String(Math.floor(n)).padStart(l, '0');
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt > 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  // ================= AUDIO =================
  const Snd = {
    ctx: null, music: true, sfxOn: true, step: 0, nextTime: 0, timerId: null,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.55; this.master.connect(this.ctx.destination);
      this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = 0.5; this.sfxG.connect(this.master);
      this.musG = this.ctx.createGain(); this.musG.gain.value = this.music ? 0.22 : 0; this.musG.connect(this.master);
      const len = this.ctx.sampleRate * 0.6;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.nextTime = this.ctx.currentTime + 0.1;
      this.timerId = setInterval(() => this.schedule(), 30);
    },
    tone(f, dur, type = 'square', vol = 0.2, slide = null, delay = 0, out = null) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(out || this.sfxG);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol = 0.3, delay = 0, out = null, hp = 0) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      let node = s;
      if (hp) { const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); node = f; }
      node.connect(g).connect(out || this.sfxG);
      s.start(t); s.stop(t + dur + 0.02);
    },
    play(name, arg = 0) {
      if (!this.ctx || !this.sfxOn || G.demo) return;
      switch (name) {
        case 'wall': this.tone(240, 0.035, 'square', 0.08); break;
        case 'paddle': this.tone(330, 0.07, 'square', 0.14, 440); break;
        case 'brick': this.tone(520 + Math.min(arg, 20) * 45, 0.07, 'square', 0.12, 780 + Math.min(arg, 20) * 50); break;
        case 'hard': this.tone(260, 0.06, 'triangle', 0.25, 200); break;
        case 'metal': this.tone(1320, 0.07, 'triangle', 0.12); this.tone(1980, 0.05, 'triangle', 0.06, null, 0.01); break;
        case 'boom': this.noise(0.45, 0.45); this.tone(110, 0.35, 'square', 0.18, 30); break;
        case 'power': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.08, 'square', 0.1, null, i * 0.06)); break;
        case 'bad': [400, 300, 200].forEach((f, i) => this.tone(f, 0.1, 'sawtooth', 0.09, null, i * 0.07)); break;
        case 'laser': this.tone(1100, 0.09, 'sawtooth', 0.06, 280); break;
        case 'launch': this.tone(600, 0.06, 'square', 0.1, 900); break;
        case 'catch': this.tone(200, 0.05, 'triangle', 0.2); break;
        case 'die': this.tone(520, 0.9, 'square', 0.16, 50); this.noise(0.5, 0.2, 0.2); break;
        case 'life': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'square', 0.1, null, i * 0.08)); break;
        case 'bosshit': this.tone(160, 0.08, 'square', 0.2, 90); this.noise(0.06, 0.12); break;
        case 'shot': this.tone(300, 0.12, 'sawtooth', 0.05, 900); break;
        case 'clear': [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.1, null, i * 0.11)); break;
        case 'tick': this.tone(1500, 0.02, 'square', 0.05); break;
        case 'ui': this.tone(880, 0.04, 'square', 0.07); break;
      }
    },
    ui() { if (this.ctx && this.sfxOn) this.tone(880, 0.04, 'square', 0.07); },
    setMusic(on) {
      this.music = on;
      if (this.musG) this.musG.gain.setTargetAtTime(on ? (G.demo ? 0.12 : 0.22) : 0, this.ctx.currentTime, 0.05);
    },
    duck(v) { if (this.musG && this.music) this.musG.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08); },
    schedule() {
      if (!this.ctx) return;
      const boss = LEVELS[G.level] && LEVELS[G.level].boss && !G.demo;
      const bpm = boss ? 150 : 128 + Math.min(G.level, 8) * 2;
      const stepDur = 60 / bpm / 4;
      while (this.nextTime < this.ctx.currentTime + 0.15) {
        if (this.music && G.mode !== 'paused') this.playStep(this.step, this.nextTime, boss);
        this.nextTime += stepDur; this.step++;
      }
    },
    playStep(step, t, boss) {
      // A minor / F / C / G progression, transposed per level
      const prog = boss ? [[55, 0], [58.27, 0], [51.91, 1], [49, 1]] : [[55, 0], [43.65, 1], [65.41, 1], [49, 1]];
      const tr = [0, 2, -2, 3, 5, -4, 1, 4, -1, 0][G.level % 10];
      const k = Math.pow(2, tr / 12);
      const bar = Math.floor(step / 16) % 4, s = step % 16;
      const [root, major] = prog[bar];
      const f = root * k;
      const out = this.musG;
      const env = (freq, dur, type, vol) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
      };
      if (s % 2 === 0) env(s % 4 === 0 ? f : f * 2, 0.16, 'triangle', 0.55);
      const chord = [1, major ? 1.26 : 1.189, 1.498, 2];
      const arp = chord[(s + (bar % 2)) % 4] * f * 4;
      env(arp, 0.09, 'square', 0.07);
      if (s % 4 === 2) {
        const sN = this.ctx.createBufferSource(); sN.buffer = this.noiseBuf;
        const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
        sN.connect(hp).connect(g).connect(out); sN.start(t); sN.stop(t + 0.06);
      }
      if (s === 0 || s === 8 || (boss && s === 12)) {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
        g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g).connect(out); o.start(t); o.stop(t + 0.16);
      }
      // simple lead melody every other bar
      if (bar % 2 === 1 && [0, 3, 6, 10, 12].includes(s)) {
        const mel = [2, 1.5, 1.68, 1.334, 1.498];
        env(f * 4 * mel[[0, 3, 6, 10, 12].indexOf(s)], 0.18, 'square', 0.05);
      }
    },
  };

  // ================= INPUT =================
  const Input = {
    keys: {}, just: {}, px: 160, usePointer: false, pointerDown: false, pointerJust: false,
    left() { return this.keys.ArrowLeft || this.keys.KeyA; },
    right() { return this.keys.ArrowRight || this.keys.KeyD; },
    action() { return this.just.Space || this.pointerJust; },
    held() { return this.keys.Space || this.pointerDown; },
    end() { this.just = {}; this.pointerJust = false; },
  };
  document.addEventListener('keydown', (e) => {
    const inField = e.target && e.target.tagName === 'INPUT';
    if (inField) return;
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      if (G.mode === 'play' && !G.demo) e.preventDefault();
    }
    if (!Input.keys[e.code]) Input.just[e.code] = true;
    Input.keys[e.code] = true;
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD') Input.usePointer = false;
    if (e.code === 'KeyM') toggleMusic();
    if ((e.code === 'KeyP' || e.code === 'Escape') && !G.demo) {
      if (G.mode === 'play') pauseGame(); else if (G.mode === 'paused') resumeGame();
    }
    // menu navigation
    const ov = document.querySelector('.overlay.active');
    if (ov && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) {
      const btns = [...ov.querySelectorAll('button:not(:disabled)')];
      if (!btns.length) return;
      e.preventDefault();
      let i = btns.indexOf(document.activeElement);
      i = e.code === 'ArrowDown' ? (i + 1) % btns.length : (i - 1 + btns.length) % btns.length;
      btns[i].focus(); Snd.ui();
    }
  });
  document.addEventListener('keyup', (e) => { Input.keys[e.code] = false; });
  function toGameX(clientX) {
    const r = canvas.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * W;
  }
  canvas.addEventListener('pointermove', (e) => { Input.px = toGameX(e.clientX); Input.usePointer = true; });
  canvas.addEventListener('pointerdown', (e) => {
    Snd.init();
    Input.px = toGameX(e.clientX); Input.usePointer = true;
    Input.pointerDown = true; Input.pointerJust = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
  });
  const pUp = () => { Input.pointerDown = false; };
  canvas.addEventListener('pointerup', pUp);
  canvas.addEventListener('pointercancel', pUp);
  window.addEventListener('blur', () => { Input.keys = {}; Input.pointerDown = false; if (G.mode === 'play' && !G.demo) pauseGame(); });

  // ================= LEVEL / ENTITIES =================
  function loadLevel(i) {
    G.level = i;
    const def = LEVELS[i];
    G.bricks = [];
    G.remaining = 0;
    def.map.forEach((row, r) => {
      for (let c = 0; c < COLS; c++) {
        const ch = row[c];
        const t = BRICK[ch];
        if (!t) continue;
        const b = { r, c, x: L + c * BW, y: BTOP + r * BH, type: ch, hp: t.hp, max: t.hp, alive: true, flash: 0, ...t };
        if (G.loop > 0 && ch >= '1' && ch <= '6' && (r + c) % 5 === 0) { b.hp = b.max = 2; b.type = 'H'; b.c = BRICK.H.c; b.pts = 120; }
        G.bricks[r * COLS + c] = b;
        if (!t.metal) G.remaining++;
      }
    });
    G.boss = def.boss && !G.demo ? { x: 160, y: 80, w: 60, h: 24, hp: 36 + G.loop * 12, max: 36 + G.loop * 12, t: 0, fire: 2.2, hurt: 0, dead: false } : null;
    G.caps = []; G.bolts = []; G.bullets = []; G.pending = []; G.popups = [];
    resetFx();
    G.paddle.x = 160; G.paddle.w = 40;
    G.baseSpeed = 158 + i * 6 + G.loop * 36;
    G.speed = G.baseSpeed;
    G.balls = [newStuckBall()];
    G.levelTime = 0; G.combo = 0; G.clearDelay = -1;
    G.bannerT = G.demo ? 0 : 2.4;
    G.mode = 'play';
    if (!G.demo) { G.unlocked = Math.max(G.unlocked, i + 1); updateSide(); }
  }
  function resetFx() { for (const k in G.fx) G.fx[k] = 0; }
  function newStuckBall() { return { x: G.paddle.x, y: PADDLE_Y - BR, dx: 0.4, dy: -1, stuck: true, off: 6, st: 0, trail: [], dead: false }; }
  function brickAt(r, c) { if (r < 0 || c < 0 || c >= COLS) return null; const b = G.bricks[r * COLS + c]; return b && b.alive ? b : null; }

  function launch(b) {
    const rel = clamp(b.off / (G.paddle.w / 2), -1, 1) * 0.6 + rand(-0.08, 0.08);
    const a = rel * 1.0;
    b.dx = Math.sin(a); b.dy = -Math.cos(a);
    b.stuck = false; b.st = 0;
    Snd.play('launch');
  }

  function overlapBrick(b) {
    const c0 = Math.floor((b.x - BR - L) / BW), c1 = Math.floor((b.x + BR - L) / BW);
    const r0 = Math.floor((b.y - BR - BTOP) / BH), r1 = Math.floor((b.y + BR - BTOP) / BH);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const br = brickAt(r, c);
      if (br) return br;
    }
    return null;
  }
  function overlapBoss(b) {
    const o = G.boss; if (!o || o.dead) return false;
    return b.x + BR > o.x - o.w / 2 && b.x - BR < o.x + o.w / 2 && b.y + BR > o.y - o.h / 2 && b.y - BR < o.y + o.h / 2;
  }

  function hitBrick(br) {
    if (br.metal) { br.flash = 0.15; Snd.play('metal'); return; }
    br.hp--; br.flash = 0.12;
    if (br.hp > 0) { Snd.play('hard'); addScore(10); spark(br.x + BW / 2, br.y + BH / 2, '#ffffff', 4); return; }
    destroyBrick(br, false);
  }

  function destroyBrick(br, chain) {
    if (!br.alive) return;
    br.alive = false; G.remaining--;
    G.combo++; G.bricksBroken++;
    if (!G.demo) { G.stats.bricks++; G.stats.combo = Math.max(G.stats.combo, G.combo); }
    const mult = comboMult();
    addScore(br.pts * mult);
    if (!G.demo && mult > 1) popup(br.x + BW / 2, br.y, `${br.pts * mult}`, '#ffec27');
    spark(br.x + BW / 2, br.y + BH / 2, br.c, 10);
    G.speed = Math.min(G.baseSpeed + 75, G.speed + 0.7);
    if (br.explode) {
      G.shake = 0.3; G.flash = 0.12; Snd.play('boom');
      spark(br.x + BW / 2, br.y + BH / 2, '#ffec27', 18);
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const n = brickAt(br.r + dr, br.c + dc);
        if (n && !n.metal) G.pending.push({ t: 0.08, br: n });
      }
    } else if (!chain) Snd.play('brick', G.combo);
    if (!chain && Math.random() < 0.14 && G.caps.length < 3) dropCap(br.x + BW / 2, br.y + BH / 2);
    updateSideStats();
  }
  function comboMult() { return Math.min(5, 1 + Math.floor(G.combo / 6)); }

  function dropCap(x, y) {
    let total = 0; for (const k in CAPS) total += CAPS[k].w;
    let r = Math.random() * total, type = 'G';
    for (const k in CAPS) { r -= CAPS[k].w; if (r <= 0) { type = k; break; } }
    if (type === 'Ç' && G.balls.length > 3) type = 'G';
    G.caps.push({ x, y, type, t: 0 });
  }

  function applyCap(type) {
    const p = G.paddle;
    addScore(100);
    popup(p.x, PADDLE_Y - 10, CAPS[type].label, CAPS[type].c);
    if (type === 'K') Snd.play('bad'); else Snd.play('power');
    switch (type) {
      case 'G': G.fx.grow = 15; G.fx.shrink = 0; break;
      case 'K': G.fx.shrink = 10; G.fx.grow = 0; break;
      case 'Y': G.fx.slow = 10; break;
      case 'L': G.fx.laser = 15; G.fx.catch = 0; releaseStuck(); break;
      case 'T': G.fx.catch = 15; G.fx.laser = 0; break;
      case '+': if (!G.demo) { G.lives = Math.min(6, G.lives + 1); Snd.play('life'); } break;
      case 'Ç': {
        const src = G.balls.find(b => !b.stuck) || G.balls[0];
        if (!src) break;
        if (src.stuck) launch(src);
        const base = Math.atan2(src.dx, -src.dy);
        for (const da of [-0.45, 0.45]) {
          if (G.balls.length >= 9) break;
          const a = clamp(base + da, -1.1, 1.1);
          G.balls.push({ x: src.x, y: src.y, dx: Math.sin(a), dy: -Math.cos(a), stuck: false, off: 0, st: 0, trail: [], dead: false });
        }
        break;
      }
    }
  }
  function releaseStuck() { for (const b of G.balls) if (b.stuck && G.mode === 'play') launch(b); }

  function addScore(n) {
    if (G.demo) return;
    G.score += n;
    if (G.score >= G.nextLife) {
      G.nextLife += 25000;
      if (G.lives < 6) { G.lives++; Snd.play('life'); popup(G.paddle.x, PADDLE_Y - 20, '+1 CAN', '#00e436'); }
    }
  }
  function spark(x, y, c, n) {
    for (let i = 0; i < n; i++) {
      G.parts.push({ x, y, vx: rand(-90, 90), vy: rand(-110, 40), life: rand(0.35, 0.8), max: 0.8, c, s: Math.random() < 0.3 ? 2 : 1 });
    }
    if (G.parts.length > 500) G.parts.splice(0, G.parts.length - 500);
  }
  function popup(x, y, text, c) { G.popups.push({ x, y, text, c, life: 0.9 }); }

  // ================= UPDATE =================
  function update(dt) {
    G.time += dt;
    for (const p of G.parts) { p.life -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    G.parts = G.parts.filter(p => p.life > 0);
    for (const p of G.popups) { p.life -= dt; p.y -= 22 * dt; }
    G.popups = G.popups.filter(p => p.life > 0);
    G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt);
    for (const b of G.bricks) if (b && b.flash > 0) b.flash -= dt;

    if (G.mode === 'play') updatePlay(dt);
    else if (G.mode === 'dead') {
      G.timer -= dt;
      if (G.timer <= 0) afterDeath();
    } else if (G.mode === 'clear') {
      const prev = G.timer;
      G.timer += dt;
      if (Math.floor(prev * 10) !== Math.floor(G.timer * 10) && G.timer < 1.6) Snd.play('tick');
      if (G.timer > 3.6 || (G.timer > 1.2 && Input.action())) nextLevel();
    }
    Input.end();
  }

  function updatePlay(dt) {
    const p = G.paddle, fx = G.fx;
    G.levelTime += dt;
    G.bannerT = Math.max(0, G.bannerT - dt);
    for (const k in fx) if (fx[k] > 0) {
      fx[k] -= dt;
      if (fx[k] <= 0) { fx[k] = 0; if (k === 'catch') releaseStuck(); }
    }
    const tw = fx.grow ? 64 : fx.shrink ? 26 : 40;
    p.w += (tw - p.w) * Math.min(1, dt * 12);

    // paddle movement
    if (G.demo) {
      let target = G.balls[0];
      for (const b of G.balls) if (!b.stuck && b.dy > 0 && (!target || target.stuck || target.dy < 0 || b.y > target.y)) target = b;
      const tx = target ? target.x + Math.sin(G.time * 1.3) * p.w * 0.3 : 160;
      const dx = clamp(tx - p.x, -330 * dt, 330 * dt);
      p.x += dx;
    } else {
      if (Input.left()) p.x -= 330 * dt;
      if (Input.right()) p.x += 330 * dt;
      if (Input.usePointer) p.x += (Input.px - p.x) * Math.min(1, dt * 28);
    }
    p.x = clamp(p.x, L + p.w / 2, R - p.w / 2);

    const action = Input.action();
    for (const b of G.balls) if (b.stuck) {
      b.off = clamp(b.off, -p.w / 2 + 2, p.w / 2 - 2);
      b.x = p.x + b.off; b.y = PADDLE_Y - BR; b.st += dt;
      const canLaunch = G.bannerT < 1.4;
      if ((canLaunch && action) || b.st > (G.demo ? 0.6 : 6)) { launch(b); }
    }

    // lasers
    G.laserCd -= dt;
    if (fx.laser && !G.demo && Input.held() && G.laserCd <= 0 && !G.balls.some(b => b.stuck)) {
      G.bolts.push({ x: p.x - p.w / 2 + 3, y: PADDLE_Y - 2 }, { x: p.x + p.w / 2 - 3, y: PADDLE_Y - 2 });
      G.laserCd = 0.28; Snd.play('laser');
    }
    if (fx.laser && G.demo && G.laserCd <= 0) { G.bolts.push({ x: p.x - p.w / 2 + 3, y: PADDLE_Y - 2 }, { x: p.x + p.w / 2 - 3, y: PADDLE_Y - 2 }); G.laserCd = 0.45; }

    // balls
    const spd = G.speed * (fx.slow ? 0.62 : 1);
    for (const b of G.balls) if (!b.stuck) moveBall(b, dt, spd);
    G.balls = G.balls.filter(b => !b.dead);

    // bolts
    for (const bo of G.bolts) {
      bo.y -= 420 * dt;
      const br = overlapBrick({ x: bo.x, y: bo.y });
      if (br) { hitBrick(br); bo.dead = true; continue; }
      const o = G.boss;
      if (o && !o.dead && Math.abs(bo.x - o.x) < o.w / 2 && Math.abs(bo.y - o.y) < o.h / 2) { hitBoss(0.5); bo.dead = true; continue; }
      if (bo.y < T) bo.dead = true;
    }
    G.bolts = G.bolts.filter(b => !b.dead);

    // pending explosions
    for (const pe of G.pending) { pe.t -= dt; if (pe.t <= 0) { destroyBrick(pe.br, true); pe.done = true; } }
    G.pending = G.pending.filter(pe => !pe.done);

    // capsules
    for (const c of G.caps) {
      c.y += 58 * dt; c.t += dt;
      if (c.y + 4 >= PADDLE_Y && c.y - 4 <= PADDLE_Y + PADDLE_H && Math.abs(c.x - p.x) < p.w / 2 + 7) { applyCap(c.type); c.dead = true; }
      else if (c.y > H + 10) c.dead = true;
    }
    G.caps = G.caps.filter(c => !c.dead);

    // boss
    updateBoss(dt);

    if (G.balls.length === 0) { loseLife(); return; }

    // clear check
    const done = LEVELS[G.level].boss && !G.demo ? (G.boss && G.boss.dead) : G.remaining <= 0;
    if (done && G.clearDelay < 0) G.clearDelay = LEVELS[G.level].boss ? 1.6 : 0.6;
    if (G.clearDelay >= 0) { G.clearDelay -= dt; if (G.clearDelay < 0) levelClear(); }
  }

  function moveBall(b, dt, spd) {
    const p = G.paddle;
    const dist = spd * dt;
    const steps = Math.max(1, Math.ceil(dist / 1.5));
    const h = dist / steps;
    b.trail.push(b.x, b.y); if (b.trail.length > 10) b.trail.splice(0, 2);
    for (let i = 0; i < steps; i++) {
      // X axis
      b.x += b.dx * h;
      if (b.x < L + BR) { b.x = L + BR; b.dx = Math.abs(b.dx); Snd.play('wall'); }
      else if (b.x > R - BR) { b.x = R - BR; b.dx = -Math.abs(b.dx); Snd.play('wall'); }
      let br = overlapBrick(b);
      if (br) { b.x -= b.dx * h; b.dx = -b.dx; hitBrick(br); }
      else if (overlapBoss(b)) { b.x -= b.dx * h; b.dx = -b.dx; hitBoss(1); }
      // Y axis
      b.y += b.dy * h;
      if (b.y < T + BR) { b.y = T + BR; b.dy = Math.abs(b.dy); Snd.play('wall'); }
      br = overlapBrick(b);
      if (br) { b.y -= b.dy * h; b.dy = -b.dy; hitBrick(br); }
      else if (overlapBoss(b)) {
        b.y -= b.dy * h; b.dy = -b.dy; hitBoss(1);
        if (overlapBoss(b)) { b.y = G.boss.y + G.boss.h / 2 + BR + 1; b.dy = Math.abs(b.dy); }
      }
      // paddle
      if (b.dy > 0 && b.y + BR >= PADDLE_Y && b.y + BR <= PADDLE_Y + PADDLE_H + 2 && Math.abs(b.x - p.x) <= p.w / 2 + BR) {
        const rel = clamp((b.x - p.x) / (p.w / 2 + BR), -1, 1);
        const a = rel * 1.05 + (G.demo ? rand(-0.1, 0.1) : 0);
        b.dx = Math.sin(a); b.dy = -Math.cos(a);
        b.y = PADDLE_Y - BR;
        G.combo = 0;
        if (G.fx.catch && !G.demo) { b.stuck = true; b.off = b.x - p.x; b.st = 0; Snd.play('catch'); return; }
        Snd.play('paddle');
      }
      if (Math.abs(b.dy) < 0.28) { b.dy = Math.sign(b.dy || -1) * 0.28; const n = Math.hypot(b.dx, b.dy); b.dx /= n; b.dy /= n; }
      if (b.y > H + 6) { b.dead = true; return; }
    }
  }

  function updateBoss(dt) {
    const o = G.boss; if (!o) return;
    if (o.dead) return;
    o.t += dt; o.hurt = Math.max(0, o.hurt - dt);
    const rage = 1 + (1 - o.hp / o.max) * 0.8;
    o.x = 160 + Math.sin(o.t * 0.7 * rage) * 104;
    o.y = 84 + Math.sin(o.t * 1.6) * 10;
    o.fire -= dt;
    if (o.fire <= 0 && G.bannerT <= 0) {
      o.fire = 2.0 / rage;
      const ang = Math.atan2(PADDLE_Y - o.y, G.paddle.x - o.x);
      const sp = 95 + G.loop * 20;
      G.bullets.push({ x: o.x, y: o.y + o.h / 2, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp });
      if (o.hp < o.max / 2) {
        for (const da of [-0.35, 0.35]) G.bullets.push({ x: o.x, y: o.y + o.h / 2, vx: Math.cos(ang + da) * sp, vy: Math.sin(ang + da) * sp });
      }
      Snd.play('shot');
    }
    const p = G.paddle;
    for (const bu of G.bullets) {
      bu.x += bu.vx * dt; bu.y += bu.vy * dt;
      if (bu.y >= PADDLE_Y - 2 && bu.y <= PADDLE_Y + PADDLE_H + 2 && Math.abs(bu.x - p.x) < p.w / 2 + 2) {
        bu.dead = true; G.balls = []; spark(p.x, PADDLE_Y, '#ff004d', 30); G.shake = 0.4;
      }
      if (bu.y > H + 6 || bu.x < 0 || bu.x > W) bu.dead = true;
    }
    G.bullets = G.bullets.filter(b => !b.dead);
  }

  function hitBoss(dmg) {
    const o = G.boss;
    o.hp -= dmg; o.hurt = 0.12;
    spark(o.x + rand(-o.w / 2, o.w / 2), o.y + o.h / 2, '#ff77a8', 6);
    addScore(25);
    Snd.play('bosshit');
    if (o.hp <= 0 && !o.dead) {
      o.dead = true; G.bullets = [];
      addScore(5000); popup(o.x, o.y, '5000', '#ffec27');
      G.shake = 0.9; G.flash = 0.4; Snd.play('boom');
      for (let i = 0; i < 6; i++) spark(o.x + rand(-30, 30), o.y + rand(-12, 12), ['#ffec27', '#ff004d', '#ffffff'][i % 3], 24);
      for (const br of G.bricks) if (br && br.alive && !br.metal) G.pending.push({ t: rand(0.05, 0.6), br });
    }
  }

  function loseLife() {
    if (G.demo) { G.balls = [newStuckBall()]; return; }
    G.lives--;
    Snd.play('die');
    spark(G.paddle.x, PADDLE_Y, '#c2c3c7', 26);
    G.mode = 'dead'; G.timer = 1.5;
    G.caps = []; G.bullets = []; G.bolts = []; resetFx();
  }
  function afterDeath() {
    if (G.lives > 0) {
      G.paddle.w = 40; G.speed = Math.max(G.baseSpeed, G.speed - 25);
      G.balls = [newStuckBall()]; G.combo = 0;
      G.mode = 'play'; G.bannerT = 1.6;
      if (G.boss) G.boss.fire = 2.5;
    } else gameOver();
  }

  function levelClear() {
    if (G.demo) { loadLevel((G.level + 1) % (LEVELS.length - 1)); return; }
    const t = G.levelTime;
    const bonus = Math.max(0, Math.round((120 - t) * 30 / 10) * 10) + G.lives * 200;
    G.tally = { time: t, bonus };
    addScore(bonus);
    G.mode = 'clear'; G.timer = 0;
    G.unlocked = Math.max(G.unlocked, Math.min(LEVELS.length, G.level + 2));
    Snd.play('clear');
    updateSide();
  }
  function nextLevel() {
    if (LEVELS[G.level].boss) {
      G.mode = 'won';
      showOverlay('ov-win');
      return;
    }
    loadLevel(G.level + 1);
  }

  // ================= RENDER =================
  function makePatterns() {
    LEVELS.forEach((lv, i) => {
      const c = document.createElement('canvas'); c.width = 16 * S; c.height = 16 * S;
      const x = c.getContext('2d'); x.scale(S, S);
      const [a, b] = lv.theme;
      x.fillStyle = a; x.fillRect(0, 0, 16, 16);
      x.fillStyle = b;
      const style = i % 4;
      if (style === 0) { x.fillRect(1, 1, 6, 6); x.fillRect(9, 9, 6, 6); }
      else if (style === 1) { for (let k = 0; k < 16; k += 2) x.fillRect(k, (k * 2) % 16, 2, 2); x.fillRect(0, 8, 16, 1); }
      else if (style === 2) { x.fillRect(7, 0, 2, 16); x.fillRect(0, 7, 16, 2); x.fillStyle = a; x.fillRect(7, 7, 2, 2); }
      else { x.beginPath(); x.moveTo(8, 1); x.lineTo(15, 8); x.lineTo(8, 15); x.lineTo(1, 8); x.closePath(); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,0.04)'; x.fillRect(0, 0, 16, 1);
      bgPatterns[i] = ctx.createPattern(c, 'repeat');
    });
  }

  function text(str, x, y, size, color, align = 'left', shadow = '#000') {
    ctx.font = `${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + 1, y + 1); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }

  function render() {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = false;
    let sx = 0, sy = 0;
    if (G.shake > 0) { sx = Math.round(rand(-2, 2)); sy = Math.round(rand(-2, 2)); }
    ctx.fillStyle = '#05030f'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(sx, sy);

    // background
    const pat = bgPatterns[G.level];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, sx * S, sy * S);
    ctx.fillStyle = pat || '#120d33';
    ctx.fillRect(L * S, T * S, (R - L) * S, (H - T) * S);
    ctx.restore();
    // vignette gradient top
    const gr = ctx.createLinearGradient(0, T, 0, H);
    gr.addColorStop(0, 'rgba(0,0,0,0.0)'); gr.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = gr; ctx.fillRect(L, T, R - L, H - T);

    drawWalls();
    drawBricks();
    drawBoss();
    for (const c of G.caps) drawCap(c);
    ctx.fillStyle = '#ff5a5a';
    for (const bo of G.bolts) { ctx.fillStyle = '#ffec27'; ctx.fillRect(bo.x - 1, bo.y - 4, 2, 6); ctx.fillStyle = '#ff004d'; ctx.fillRect(bo.x - 1, bo.y + 2, 2, 2); }
    for (const bu of G.bullets) {
      const blink = Math.floor(G.time * 12) % 2;
      ctx.fillStyle = blink ? '#ff004d' : '#ffec27';
      ctx.fillRect(Math.round(bu.x) - 2, Math.round(bu.y) - 2, 4, 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(bu.x) - 1, Math.round(bu.y) - 1, 2, 2);
    }
    if (G.mode !== 'dead' && G.mode !== 'over') drawPaddle();
    drawBalls();
    for (const p of G.parts) {
      ctx.globalAlpha = clamp(p.life / 0.5, 0, 1);
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s + 1, p.s + 1);
    }
    ctx.globalAlpha = 1;
    for (const p of G.popups) {
      ctx.globalAlpha = clamp(p.life / 0.4, 0, 1);
      text(p.text, Math.round(p.x), Math.round(p.y), 6, p.c, 'center');
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    drawHUD();
    if (!G.demo && G.mode === 'play' && G.bannerT > 0) drawBanner();
    if (!G.demo && G.mode === 'play' && G.bannerT <= 0 && G.balls.some(b => b.stuck) && Math.floor(G.time * 2) % 2 === 0) {
      text('BOŞLUK / DOKUN: FIRLAT', 160, 360, 6, '#ffffff', 'center');
    }
    if (G.mode === 'clear') drawTally();
    if (G.mode === 'dead' && G.lives > 0 && G.timer < 1.0) {
      band(196, 30);
      text(`${G.lives} CAN KALDI`, 160, 215, 8, '#ff77a8', 'center');
    }
    if (G.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${G.flash * 1.4})`; ctx.fillRect(0, 0, W, H); }
  }

  function drawWalls() {
    // side pipes
    for (const x of [0, R]) {
      ctx.fillStyle = '#3b3f6c'; ctx.fillRect(x, T - 6, 6, H - T + 6);
      ctx.fillStyle = '#6c72b0'; ctx.fillRect(x + 1, T - 6, 1, H - T + 6);
      ctx.fillStyle = '#1c1e3a'; ctx.fillRect(x + 5, T - 6, 1, H - T + 6);
      for (let y = T + 10; y < H; y += 48) { ctx.fillStyle = '#ff004d'; ctx.fillRect(x, y, 6, 3); ctx.fillStyle = '#ff77a8'; ctx.fillRect(x + 1, y, 4, 1); }
    }
    ctx.fillStyle = '#3b3f6c'; ctx.fillRect(0, T - 6, W, 6);
    ctx.fillStyle = '#6c72b0'; ctx.fillRect(0, T - 5, W, 1);
    ctx.fillStyle = '#1c1e3a'; ctx.fillRect(0, T - 1, W, 1);
    for (let x = 40; x < W - 20; x += 60) { ctx.fillStyle = '#29adff'; ctx.fillRect(x, T - 6, 12, 6); ctx.fillStyle = '#9fdcff'; ctx.fillRect(x + 1, T - 5, 10, 1); }
  }

  function drawBricks() {
    for (const b of G.bricks) {
      if (!b || !b.alive) continue;
      const x = b.x, y = b.y, w = BW - 1, h = BH - 1;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 2, y + 2, w, h);
      if (b.metal) {
        ctx.fillStyle = '#8a5d18'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#e0b04a'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 1, h);
        ctx.fillStyle = '#4a300a'; ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x + w - 1, y, 1, h);
        ctx.fillStyle = '#f7d27a'; ctx.fillRect(x + 2, y + 3, 1, 1); ctx.fillRect(x + w - 3, y + 3, 1, 1); ctx.fillRect(x + 2, y + h - 3, 1, 1); ctx.fillRect(x + w - 3, y + h - 3, 1, 1);
      } else {
        ctx.fillStyle = b.c; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
        ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 1, y, 1, h);
        if (b.type === 'S') {
          const off = ((G.time * 40 + b.c * 5 + b.r * 9) % 70) - 10;
          if (off >= 0 && off < w - 3) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(x + off, y + 1, 2, h - 3); ctx.fillRect(x + off + 3, y + 1, 1, h - 3); }
        }
        if (b.explode) {
          const on = Math.floor(G.time * 4 + b.c) % 2;
          ctx.fillStyle = on ? '#ffec27' : '#ffa300';
          ctx.fillRect(x + 9, y + 2, 4, 4); ctx.fillRect(x + 8, y + 3, 6, 2); ctx.fillRect(x + 10, y + 1, 2, 6);
        }
        if (b.hp < b.max) {
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.fillRect(x + 5, y + 2, 1, 2); ctx.fillRect(x + 6, y + 4, 1, 2); ctx.fillRect(x + 7, y + 5, 3, 1);
          if (b.max - b.hp > 1) { ctx.fillRect(x + 14, y + 1, 1, 3); ctx.fillRect(x + 15, y + 4, 2, 1); ctx.fillRect(x + 16, y + 5, 1, 2); }
        }
      }
      if (b.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x, y, w, h); }
    }
  }

  function drawBoss() {
    const o = G.boss; if (!o || o.dead) return;
    const x = Math.round(o.x - o.w / 2), y = Math.round(o.y - o.h / 2);
    const hurt = o.hurt > 0;
    // shell
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 3, y + 3, o.w, o.h);
    ctx.fillStyle = hurt ? '#ffffff' : '#3b3f6c'; ctx.fillRect(x, y + 4, o.w, o.h - 8);
    ctx.fillRect(x + 4, y, o.w - 8, o.h);
    ctx.fillStyle = hurt ? '#ffd0e0' : '#6c72b0'; ctx.fillRect(x + 4, y, o.w - 8, 2); ctx.fillRect(x, y + 4, 2, o.h - 8);
    // eye
    const pulse = Math.floor(G.time * 6) % 2;
    ctx.fillStyle = '#05030f'; ctx.fillRect(x + o.w / 2 - 12, y + 5, 24, 14);
    ctx.fillStyle = pulse ? '#ff004d' : '#ff3b6b'; ctx.fillRect(x + o.w / 2 - 10, y + 7, 20, 10);
    const ex = clamp((G.paddle.x - o.x) / 30, -5, 5);
    ctx.fillStyle = '#ffec27'; ctx.fillRect(Math.round(x + o.w / 2 - 3 + ex), y + 9, 6, 6);
    ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(x + o.w / 2 - 2 + ex), y + 10, 2, 2);
    // side lights
    ctx.fillStyle = pulse ? '#29adff' : '#00e436';
    ctx.fillRect(x + 5, y + 10, 4, 4); ctx.fillRect(x + o.w - 9, y + 10, 4, 4);
    // hp bar
    const bw = 120, bx = 100, by = 36;
    ctx.fillStyle = '#05030f'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = '#ff004d'; ctx.fillRect(bx, by, Math.max(0, bw * o.hp / o.max), 4);
    ctx.fillStyle = '#ff77a8'; ctx.fillRect(bx, by, Math.max(0, bw * o.hp / o.max), 1);
    text('ÇEKİRDEK', 160, by + 14, 6, '#ff77a8', 'center');
  }

  function drawCap(c) {
    const x = Math.round(c.x - 8), y = Math.round(c.y - 4);
    const col = CAPS[c.type].c;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 2, 16, 8);
    ctx.fillStyle = col; ctx.fillRect(x + 2, y, 12, 8); ctx.fillRect(x, y + 2, 16, 4); ctx.fillRect(x + 1, y + 1, 14, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x + 2, y + 1, 12, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 2, y + 6, 12, 1);
    const roll = Math.floor(c.t * 8) % 4;
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 2 + roll * 3, y + 1, 2, 6);
    text(c.type, x + 8, y + 7, 6, '#120c30', 'center', null);
  }

  function drawPaddle() {
    const p = G.paddle, fx = G.fx;
    const w = Math.round(p.w), x = Math.round(p.x - w / 2), y = PADDLE_Y;
    const expiring = ['grow', 'shrink', 'laser', 'catch'].some(k => fx[k] > 0 && fx[k] < 2);
    if (expiring && Math.floor(G.time * 8) % 2) ctx.globalAlpha = 0.6;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 3, w, PADDLE_H);
    // middle
    ctx.fillStyle = '#a8a8c8'; ctx.fillRect(x + 4, y, w - 8, PADDLE_H);
    ctx.fillStyle = '#eeeeff'; ctx.fillRect(x + 4, y + 1, w - 8, 1);
    ctx.fillStyle = '#5c5c80'; ctx.fillRect(x + 4, y + PADDLE_H - 1, w - 8, 1);
    if (fx.catch) { ctx.fillStyle = Math.floor(G.time * 6) % 2 ? '#00e436' : '#ffa300'; ctx.fillRect(x + 6, y + 2, w - 12, 2); }
    // caps
    const capC = fx.laser ? '#ffec27' : '#ff004d';
    for (const cx of [x, x + w - 5]) {
      ctx.fillStyle = capC; ctx.fillRect(cx, y + 1, 5, PADDLE_H - 2); ctx.fillRect(cx + 1, y, 3, PADDLE_H);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(cx + 1, y + 1, 3, 1);
    }
    if (fx.laser) {
      ctx.fillStyle = '#c2c3c7'; ctx.fillRect(x + 2, y - 4, 3, 4); ctx.fillRect(x + w - 5, y - 4, 3, 4);
      ctx.fillStyle = '#ff004d'; ctx.fillRect(x + 3, y - 5, 1, 1); ctx.fillRect(x + w - 4, y - 5, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  function drawBalls() {
    for (const b of G.balls) {
      for (let i = 0; i < b.trail.length; i += 2) {
        ctx.globalAlpha = (i / b.trail.length) * 0.4;
        ctx.fillStyle = G.fx.slow ? '#00e436' : '#29adff';
        ctx.fillRect(Math.round(b.trail[i]) - 1, Math.round(b.trail[i + 1]) - 1, 3, 3);
      }
      ctx.globalAlpha = 1;
      const x = Math.round(b.x) - BR, y = Math.round(b.y) - BR;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 1, 4, 2); ctx.fillRect(x + 1, y, 2, 4);
      ctx.fillStyle = '#cfe9ff'; ctx.fillRect(x + 2, y + 2, 1, 1);
    }
  }

  function band(y, h) {
    ctx.fillStyle = 'rgba(5,3,15,0.86)'; ctx.fillRect(L, y, R - L, h);
    ctx.fillStyle = '#ff004d'; ctx.fillRect(L, y, R - L, 1); ctx.fillRect(L, y + h - 1, R - L, 1);
  }

  function drawHUD() {
    ctx.fillStyle = '#05030f'; ctx.fillRect(0, 0, W, T - 6);
    const hi = Math.max(scoresTable[0] ? scoresTable[0].score : 0, G.demo ? 0 : G.score);
    text('SKOR', 8, 9, 6, '#ff004d', 'left', null);
    text(pad(G.demo ? 0 : G.score, 7), 8, 20, 8, '#ffffff', 'left', null);
    text('REKOR', 160, 9, 6, '#ff004d', 'center', null);
    text(pad(hi, 7), 160, 20, 8, '#ffec27', 'center', null);
    text('SEVİYE', 312, 9, 6, '#ff004d', 'right', null);
    const lvTxt = (G.loop > 0 ? `T${G.loop + 1}-` : '') + pad(G.level + 1, 2);
    text(G.demo ? '--' : lvTxt, 312, 20, 8, '#ffffff', 'right', null);

    if (G.demo) return;
    // bottom strip: lives + effects + combo
    for (let i = 0; i < Math.min(G.lives - (G.mode === 'play' ? 1 : 0), 5); i++) {
      const x = 10 + i * 14, y = 410;
      ctx.fillStyle = '#a8a8c8'; ctx.fillRect(x + 2, y, 8, 3);
      ctx.fillStyle = '#ff004d'; ctx.fillRect(x, y, 3, 3); ctx.fillRect(x + 9, y, 3, 3);
    }
    let ex = 96;
    const fxMap = [['grow', 'G', 15], ['shrink', 'K', 10], ['slow', 'Y', 10], ['laser', 'L', 15], ['catch', 'T', 15]];
    for (const [k, letter, max] of fxMap) {
      if (G.fx[k] <= 0) continue;
      ctx.fillStyle = CAPS[letter].c; ctx.fillRect(ex, 406, 10, 7);
      text(letter, ex + 5, 412, 6, '#120c30', 'center', null);
      ctx.fillStyle = '#2a2350'; ctx.fillRect(ex + 12, 408, 20, 3);
      ctx.fillStyle = CAPS[letter].c; ctx.fillRect(ex + 12, 408, Math.round(20 * G.fx[k] / max), 3);
      ex += 38;
    }
    const m = comboMult();
    if (m > 1 && G.mode === 'play') {
      const c = ['#fff', '#fff', '#ffec27', '#ffa300', '#ff77a8', '#ff004d'][m];
      text(`x${m}`, 280, 413, 8, c, 'right');
    }
  }

  function drawBanner() {
    const def = LEVELS[G.level];
    band(196, 44);
    const title = G.lives > 0 && G.levelTime > 2.6 ? 'HAZIR' : `SEVİYE ${pad(G.level + 1, 2)}${G.loop ? ' · TUR ' + (G.loop + 1) : ''}`;
    text(title, 160, 214, 8, '#ffec27', 'center');
    if (title !== 'HAZIR') text(def.name, 160, 230, 8, '#29adff', 'center');
    else text('BAŞARILAR', 160, 230, 6, '#ff77a8', 'center');
  }

  function drawTally() {
    band(176, 84);
    text('SEVİYE TAMAM', 160, 196, 8, '#00e436', 'center');
    const t = G.tally;
    const prog = clamp(G.timer / 1.4, 0, 1);
    const mm = pad(t.time / 60, 2), ss = pad(t.time % 60, 2);
    text('SÜRE', 60, 216, 6, '#9d93c4', 'left', null); text(`${mm}:${ss}`, 260, 216, 6, '#ffffff', 'right', null);
    text('BONUS', 60, 230, 6, '#9d93c4', 'left', null); text(`+${Math.round(t.bonus * prog)}`, 260, 230, 6, '#ffec27', 'right', null);
    text('SKOR', 60, 244, 6, '#9d93c4', 'left', null); text(pad(G.score - t.bonus * (1 - prog), 7), 260, 244, 6, '#ffffff', 'right', null);
    if (G.timer > 1.2 && Math.floor(G.time * 2) % 2 === 0) text('DEVAM ETMEK İÇİN BOŞLUK', 160, 256, 6, '#ff77a8', 'center', null);
  }

  // ================= FLOW / UI =================
  const overlays = [...document.querySelectorAll('.overlay')];
  let overlayStack = [];
  function showOverlay(id, push = false) {
    if (push) { const cur = document.querySelector('.overlay.active'); if (cur) overlayStack.push(cur.id); }
    else overlayStack = [];
    overlays.forEach(o => o.classList.toggle('active', o.id === id));
    document.getElementById('pause-btn').classList.remove('show');
    const first = document.querySelector(`#${id} .btn:not(:disabled), #${id} .level-tile:not(:disabled)`);
    if (first && id !== 'ov-over') setTimeout(() => first.focus({ preventScroll: true }), 30);
  }
  function hideOverlays() {
    overlays.forEach(o => o.classList.remove('active'));
    overlayStack = [];
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.getElementById('pause-btn').classList.add('show');
  }
  function back() {
    const prev = overlayStack.pop();
    overlays.forEach(o => o.classList.toggle('active', o.id === (prev || 'ov-title')));
    const first = document.querySelector(`#${prev || 'ov-title'} .btn`);
    if (first) first.focus({ preventScroll: true });
  }

  function startGame(levelIndex = 0) {
    Snd.init();
    G.demo = false;
    G.score = 0; G.lives = 3; G.loop = 0; G.nextLife = 25000; G.bricksBroken = 0; G.lastEntry = -1;
    G.stats.games++;
    Input.keys = {}; Input.usePointer = false;
    hideOverlays();
    loadLevel(levelIndex);
    Snd.setMusic(Snd.music);
    updateSide();
  }
  function startDemo() {
    G.demo = true; G.loop = 0; G.score = 0;
    loadLevel(Math.floor(Math.random() * (LEVELS.length - 1)));
    if (Snd.ctx) Snd.setMusic(Snd.music);
  }
  function toMenu() {
    startDemo();
    showOverlay('ov-title');
    refreshTitle();
  }
  function pauseGame() {
    if (G.mode !== 'play' || G.demo) return;
    G.mode = 'paused';
    showOverlay('ov-pause');
    Snd.duck(0);
  }
  function resumeGame() {
    if (G.mode !== 'paused') return;
    hideOverlays();
    G.mode = 'play';
    Input.keys = {};
    Snd.duck(0.22);
  }
  function gameOver() {
    G.mode = 'over';
    const qualifies = G.score > 0 && (scoresTable.length < 10 || G.score > scoresTable[scoresTable.length - 1].score);
    document.getElementById('over-title').textContent = 'OYUN BİTTİ';
    document.getElementById('over-score').textContent = pad(G.score, 6);
    document.getElementById('over-level').textContent = (G.loop ? `T${G.loop + 1}-` : '') + (G.level + 1);
    document.getElementById('over-bricks').textContent = G.bricksBroken;
    const form = document.getElementById('name-form');
    form.classList.toggle('show', qualifies);
    document.getElementById('over-menu').style.display = qualifies ? 'none' : 'flex';
    showOverlay('ov-over');
    if (qualifies) {
      const inp = document.getElementById('name-input');
      inp.value = '';
      setTimeout(() => inp.focus(), 60);
    } else setTimeout(() => document.querySelector('#over-menu .btn').focus(), 60);
  }
  function saveScore(name) {
    const clean = (name || '').toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '').slice(0, 3) || 'OYN';
    const entry = { name: clean.padEnd(3, '-'), score: G.score, level: G.level + 1 + G.loop * LEVELS.length, me: true };
    scoresTable.forEach(e => { e.me = false; });
    scoresTable.push(entry);
    scoresTable.sort((a, b) => b.score - a.score);
    scoresTable.length = Math.min(scoresTable.length, 10);
    renderScores();
    updateSide();
    refreshTitle();
    showOverlay('ov-scores');
  }

  function renderScores() {
    const body = document.getElementById('score-body');
    body.innerHTML = scoresTable.map((e, i) =>
      `<tr class="${e.me ? 'me' : ''}"><td>${i + 1}.</td><td>${e.name}</td><td>${pad(e.score, 6)}</td><td>${pad(e.level, 2)}</td></tr>`).join('');
  }
  function renderLevels() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const btn = document.createElement('button');
      btn.className = 'level-tile';
      btn.disabled = i >= G.unlocked;
      const cv = document.createElement('canvas');
      cv.width = COLS * 4; cv.height = 12 * 3;
      const c = cv.getContext('2d');
      c.fillStyle = lv.theme[0]; c.fillRect(0, 0, cv.width, cv.height);
      lv.map.forEach((row, r) => { for (let k = 0; k < COLS; k++) { const t = BRICK[row[k]]; if (t) { c.fillStyle = t.c; c.fillRect(k * 4, r * 3 + 2, 3, 2); } } });
      if (lv.boss) { c.fillStyle = '#ff004d'; c.fillRect(22, 6, 12, 6); c.fillStyle = '#ffec27'; c.fillRect(27, 8, 2, 2); }
      btn.appendChild(cv);
      const info = document.createElement('span');
      info.innerHTML = `<span class="lt-num">${pad(i + 1, 2)}</span><span class="lt-name">${lv.name}</span>`;
      btn.appendChild(info);
      btn.addEventListener('click', () => { Snd.init(); Snd.ui(); startGame(i); });
      grid.appendChild(btn);
    });
  }
  function refreshTitle() {
    const top = scoresTable[0];
    document.getElementById('title-hi').textContent = top ? `${top.name} ${pad(top.score, 6)}` : '------';
  }
  function updateSide() {
    document.getElementById('mini-scores').innerHTML = scoresTable.slice(0, 5)
      .map(e => `<li><b>${e.name}</b><span>${pad(e.score, 6)}</span></li>`).join('');
    document.getElementById('st-unlocked').textContent = `${G.unlocked}/${LEVELS.length}`;
    updateSideStats();
  }
  function updateSideStats() {
    document.getElementById('st-games').textContent = G.stats.games;
    document.getElementById('st-bricks').textContent = G.stats.bricks;
    document.getElementById('st-combo').textContent = G.stats.combo;
  }
  function toggleMusic() {
    Snd.init();
    Snd.setMusic(!Snd.music);
    syncToggleLabels();
  }
  function syncToggleLabels() {
    document.getElementById('btn-music').textContent = `MÜZİK: ${Snd.music ? 'AÇIK' : 'KAPALI'}`;
    document.querySelectorAll('[data-music-label]').forEach(b => { b.textContent = `MÜZİK: ${Snd.music ? 'AÇIK' : 'KAPALI'}`; });
    document.getElementById('btn-sfx').textContent = `EFEKT: ${Snd.sfxOn ? 'AÇIK' : 'KAPALI'}`;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    Snd.init();
    const act = btn.dataset.act;
    Snd.ui();
    switch (act) {
      case 'play': startGame(0); break;
      case 'levels': renderLevels(); showOverlay('ov-levels', true); break;
      case 'scores': renderScores(); showOverlay('ov-scores', true); break;
      case 'help': showOverlay('ov-help', true); break;
      case 'back': back(); break;
      case 'music': toggleMusic(); break;
      case 'sfx': Snd.sfxOn = !Snd.sfxOn; syncToggleLabels(); break;
      case 'resume': resumeGame(); break;
      case 'restart': startGame(0); break;
      case 'menu': toMenu(); break;
      case 'continue': G.loop++; hideOverlays(); loadLevel(0); break;
    }
  });
  document.getElementById('pause-btn').addEventListener('click', () => { if (G.mode === 'play') pauseGame(); else if (G.mode === 'paused') resumeGame(); });
  document.getElementById('name-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveScore(document.getElementById('name-input').value);
  });
  document.getElementById('name-input').addEventListener('input', (e) => {
    const v = e.target.value.toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '').slice(0, 3);
    if (v !== e.target.value) e.target.value = v;
    Snd.ui();
  });

  // ================= LOOP =================
  const STEP = 1 / 120;
  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now; acc += dt;
    while (acc >= STEP) { update(STEP); acc -= STEP; }
    render();
    requestAnimationFrame(frame);
  }

  // test hooks
  window.advanceTime = (ms) => { const n = Math.round(ms / 1000 / STEP); for (let i = 0; i < n; i++) update(STEP); render(); };
  window.render_game_to_text = () => JSON.stringify({
    coords: 'origin top-left, x right, y down, field 320x420',
    mode: G.mode, demo: G.demo, level: G.level + 1, levelName: LEVELS[G.level].name, loop: G.loop,
    score: G.score, lives: G.lives, combo: G.combo, mult: comboMult(),
    paddle: { x: Math.round(G.paddle.x), y: PADDLE_Y, w: Math.round(G.paddle.w) },
    balls: G.balls.map(b => ({ x: Math.round(b.x), y: Math.round(b.y), stuck: b.stuck })),
    bricksLeft: G.remaining, caps: G.caps.map(c => ({ t: c.type, x: Math.round(c.x), y: Math.round(c.y) })),
    fx: Object.fromEntries(Object.entries(G.fx).filter(([, v]) => v > 0).map(([k, v]) => [k, +v.toFixed(1)])),
    boss: G.boss ? { hp: G.boss.hp, x: Math.round(G.boss.x), dead: G.boss.dead } : null,
    overlay: (document.querySelector('.overlay.active') || {}).id || null,
  });
  window.__pk = { G, startGame, applyCap, loadLevel, destroyBrick };

  makePatterns();
  renderScores(); updateSide(); refreshTitle(); syncToggleLabels();
  startDemo();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
    requestAnimationFrame((t) => { last = t; frame(t); });
  });
  setTimeout(() => { const f = document.querySelector('#ov-title .btn'); if (f) f.focus({ preventScroll: true }); }, 100);
})();
