/* Интерфейс игры */
(function (global) {
  'use strict';

  const Engine = global.Engine;
  const AI = global.AI;
  const Sound = global.Sound;

  const HUMAN = 0;
  const BOT = 1;

  const HUMAN_COLOR = '#ff8263';
  const LEVEL_COLOR = {
    chick: '#a3e6ff',
    fisher: '#63e2c4',
    hunter: '#b49bff',
    master: '#ffcf6f'
  };
  const LEVEL_DIFF = {
    chick: 'легко',
    fisher: 'средне',
    hunter: 'сложно',
    master: 'очень сложно'
  };

  const TIPS = [
    'Льдина под вашим пингвином тоже уйдёт в ваш улов — даже если он застрял.',
    'Не всегда стоит есть самую жирную льдину: важнее сохранить выход.',
    'Перекрыть сопернику линию — иногда вкуснее, чем съесть ещё одну рыбку.',
    'В центре поля линий больше, чем в углу. Занимайте центр первыми.',
    'Уходя с льдины, вы оставляете прорубь. Не запирайте себя в ней.',
    'При равенстве рыбы решает число льдин. Каждая льдина на счету.',
    'Одинокий пингвин на отрезанном островке — это ещё не проигрыш.',
    'Смотрите не только на свой ход, но и на ответный: где вы окажетесь потом?'
  ];

  const LEVEL_GEN = {
    chick: 'Птенца',
    fisher: 'Рыбака',
    hunter: 'Охотника',
    master: 'Мастера'
  };
  const LEVEL_INS = {
    chick: 'Птенцом',
    fisher: 'Рыбаком',
    hunter: 'Охотником',
    master: 'Мастером'
  };

  const STORE_KEY = 'eemyfish.stats.v1';
  const LEVEL_ORDER = ['chick', 'fisher', 'hunter', 'master'];
  const $ = function (id) { return document.getElementById(id); };

  function plural(n, one, few, many) {
    const n10 = Math.abs(n) % 10;
    const n100 = Math.abs(n) % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function fishWord(n) { return plural(n, 'рыба', 'рыбы', 'рыб'); }
  function fishAcc(n) { return plural(n, 'рыбу', 'рыбы', 'рыб'); }
  function floeWord(n) { return plural(n, 'льдина', 'льдины', 'льдин'); }
  function gameWord(n) { return plural(n, 'партия', 'партии', 'партий'); }

  /* ---------- SVG ---------- */

  function penguinSVG(color, opts) {
    opts = opts || {};
    const seed = opts.seed == null ? 0 : opts.seed;
    const dark = opts.dark || '#162c40';
    const dark2 = opts.dark2 || '#0e2132';
    const light = opts.light || '#f8f3e7';
    return (
      '<svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<ellipse cx="50" cy="114" rx="27" ry="4.4" fill="rgba(2,12,22,.24)"/>' +
      '<ellipse cx="30.5" cy="110.5" rx="12.4" ry="5" fill="#ff9f58"/>' +
      '<ellipse cx="69.5" cy="110.5" rx="12.4" ry="5" fill="#ff9f58"/>' +
      '<path d="M23 49C15 60 13 82 20 99c1.2 4.6 6.6 5.8 9.6 1.8 4-7 4-19 3-30 2-10 0-15-3-21z" fill="' + dark2 + '"/>' +
      '<path d="M77 49c8 11 10 33 3 50-1.2 4.6-6.6 5.8-9.6 1.8-4-7-4-19-3-30-2-10 0-15 3-21z" fill="' + dark2 + '"/>' +
      '<path d="M50 8C67 9 79 25 83 47c4 22 2 46-9 62-7 11.4-16.6 15.6-24 15.6s-16.6-4.2-23.6-15.6c-11-16-13-40-9-62C21 25 33 9 50 8Z" fill="' + dark + '"/>' +
      '<path d="M50 51c11 0 17 11 17 27 0 17-6.2 28.4-17 28.4s-17-11.4-17-28.4c0-16 6-27 17-27Z" fill="' + light + '"/>' +
      '<path d="M50 25c-8 0-15 5-16 13 0 7 5 11 10 9 3-1 5-1 7 0 7 2 13-1 14-8 1-8-7-14-15-14Z" fill="' + light + '"/>' +
      '<circle class="eye" style="animation-delay:' + (-seed * 1.7).toFixed(2) + 's" cx="41.5" cy="40.5" r="2.9" fill="#102333"/>' +
      '<circle class="eye" style="animation-delay:' + (-seed * 1.7 - .4).toFixed(2) + 's" cx="58.5" cy="40.5" r="2.9" fill="#102333"/>' +
      '<circle cx="42.4" cy="39.5" r=".9" fill="#fff" opacity=".85"/>' +
      '<circle cx="59.4" cy="39.5" r=".9" fill="#fff" opacity=".85"/>' +
      '<ellipse cx="35" cy="45.6" rx="3.1" ry="1.7" fill="#ff9c7c" opacity=".4"/>' +
      '<ellipse cx="65" cy="45.6" rx="3.1" ry="1.7" fill="#ff9c7c" opacity=".4"/>' +
      '<path d="M50 44c-4 1-5 5-2 7 2 2 6 1 6-3 0-2-2-3-4-4Z" fill="#ff9f58"/>' +
      '<path d="M64 58c7 5 8 14 4 21-2 2-5 1-5-2-1-6-2-11-4-14Z" fill="' + color + '"/>' +
      '<path d="M63.4 61c4.6 5.6 4.8 11.6 2.2 15.4" stroke="rgba(0,0,0,.15)" stroke-width="2" fill="none"/>' +
      '<path d="M29 57c3 7 10 9 21 9 11 0 18-3 21-9 1-2 0-4-2-4-12-1-25-1-37 0-2 0-3 2-1 4Z" fill="' + color + '"/>' +
      '<path d="M30.4 58.2c12 2 23.6 2 37.2 0" stroke="rgba(0,0,0,.16)" stroke-width="1.5" fill="none"/>' +
      '<path d="M24.5 32c4.4 7.4 3.6 16.4 1.4 22.4" stroke="rgba(255,255,255,.055)" stroke-width="4" fill="none"/>' +
      '</svg>'
    );
  }

  function fishSVG() {
    return (
      '<svg viewBox="0 0 34 22" aria-hidden="true">' +
      '<path d="M5 11C9 4.5 20 4 26.4 7.2L33 11l-5.6 3.4C21 18 9 17.5 5 11Z" fill="#ffb45f"/>' +
      '<path d="M5 11L1.2 6.4 0 15.6 5 13.2Z" fill="#ff8a47"/>' +
      '<path d="M18 10.6c3-3 6.4-3 8.8 0-3 3-6.8 3-8.8 0Z" fill="#ffdca4" opacity=".42"/>' +
      '<path d="M20 7.6c2.2.2 3.8 1 5 2" stroke="#e2883e" stroke-width="1.2" fill="none" opacity=".5"/>' +
      '<circle cx="11" cy="9.6" r="1.7" fill="#123043"/>' +
      '<circle cx="11.6" cy="9.1" r=".6" fill="#fff" opacity=".8"/>' +
      '</svg>'
    );
  }

  function hexLayer() {
    return '<svg class="hex" viewBox="0 0 100 116" preserveAspectRatio="none">' +
      '<path class="hex-inner" d="M50 7 L91 28.5 L91 87.5 L50 109 L9 87.5 L9 28.5 Z"/>' +
      '<path class="hex-edge" d="M50 1 L97 26 L97 90 L50 115 L3 90 L3 26 Z"/>' +
      '</svg>';
  }

  function fishLayer(n) {
    let html = '';
    for (let i = 0; i < n; i++) html += '<span class="fish">' + fishSVG() + '</span>';
    return '<div class="fish-layer' + (n > 2 ? ' many' : '') + '">' + html + '</div>';
  }

  /* ---------- доска ---------- */

  class BoardView {
    constructor(el, options) {
      this.el = el;
      this.options = options || {};
      this.tiles = new Map();
      this.pens = new Map();
      this.penData = new Map();
      this.colors = this.options.colors || { 0: HUMAN_COLOR, 1: LEVEL_COLOR.hunter };
      this.w = 50;
      this.rh = 43.3;
      this.ready = false;
    }

    build(state) {
      this.el.innerHTML = '';
      this.el.classList.remove('ready');
      this.tiles.clear();
      this.pens.clear();
      this.penData.clear();
      this.state = state;
      const keys = Object.keys(state.tiles);
      keys.sort(function (a, b) {
        const pa = a.split(':').map(Number);
        const pb = b.split(':').map(Number);
        return pa[0] - pb[0] || pa[1] - pb[1];
      });
      for (let i = 0; i < keys.length; i++) {
        this.addTile(state.tiles[keys[i]]);
      }
      for (let i = 0; i < state.penguins.length; i++) {
        this.addPenguin(state.penguins[i], false);
      }
      this.layout();
      this.el.classList.add('ready');
      this.ready = true;
      return this;
    }

    addTile(t) {
      const view = this;
      const el = document.createElement('div');
      el.className = 'tile';
      el.dataset.key = Engine.key(t.r, t.c2);
      el.dataset.r = t.r;
      el.dataset.c2 = t.c2;
      el.style.setProperty('--delay', (Math.random() * .26).toFixed(2) + 's');
      el.innerHTML = '<div class="ice"></div>' + hexLayer() + fishLayer(t.fish);
      el.addEventListener('click', function () {
        if (view.options.onTile) view.options.onTile(t.r, t.c2);
      });
      this.el.appendChild(el);
      this.tiles.set(Engine.key(t.r, t.c2), el);
      return el;
    }

    addPenguin(pen, animate) {
      if (this.pens.has(pen.id)) return this.pens.get(pen.id);
      const view = this;
      const el = document.createElement('div');
      el.className = 'penguin' + (animate ? ' pop' : '');
      el.dataset.id = pen.id;
      el.dataset.player = pen.player;
      const color = this.colors[pen.player] || HUMAN_COLOR;
      el.innerHTML = '<div class="peng-body">' + penguinSVG(color, { seed: pen.id % 5 }) + '</div>';
      el.addEventListener('click', function () {
        if (view.options.onPenguin) view.options.onPenguin(pen, el);
      });
      this.pens.set(pen.id, el);
      this.penData.set(pen.id, { id: pen.id, player: pen.player, r: pen.r, c2: pen.c2 });
      this.el.appendChild(el);
      this.positionPenguin(el, pen.r, pen.c2);
      if (animate) {
        setTimeout(function () { el.classList.remove('pop'); }, 460);
      }
      return el;
    }

    positionPenguin(el, r, c2) {
      const w = this.w;
      const pw = w * .86;
      const ph = w * 1.04;
      const th = w * 1.1547;
      el.style.width = pw + 'px';
      el.style.height = ph + 'px';
      el.style.left = (c2 * w / 2 + (w - pw) / 2) + 'px';
      el.style.top = (r * this.rh + (th - ph) / 2 + w * .012) + 'px';
    }

    layout() {
      const wrap = this.el.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const pad = this.options.pad || 12;
      const maxW = this.options.maxW || 88;
      const availW = Math.max(160, rect.width - pad * 2);
      const availH = Math.max(160, rect.height - pad * 2);
      let w = Math.min(availW / 8, availH / 7.217, maxW);
      w = Math.max(24, w);
      const rh = w * 0.8660254;
      const th = w * 1.1547005;
      this.w = w;
      this.rh = rh;
      this.el.style.width = (8 * w) + 'px';
      this.el.style.height = (7 * rh + th) + 'px';
      this.el.style.setProperty('--w', w + 'px');

      this.tiles.forEach(function (el, key) {
        const parts = key.split(':');
        const r = Number(parts[0]);
        const c2 = Number(parts[1]);
        el.style.left = (c2 * w / 2) + 'px';
        el.style.top = (r * rh) + 'px';
        el.style.width = w + 'px';
        el.style.height = th + 'px';
      });

      const view = this;
      this.penData.forEach(function (pen) {
        const el = view.pens.get(pen.id);
        if (el) view.positionPenguin(el, pen.r, pen.c2);
      });
    }

    clearMarks() {
      this.tiles.forEach(function (el) {
        el.classList.remove('dest', 'origin', 'placeable', 'dim');
        const pip = el.querySelector('.pip');
        if (pip) pip.remove();
        const gain = el.querySelector('.origin-gain');
        if (gain) gain.remove();
      });
      this.pens.forEach(function (el) {
        el.classList.remove('selected');
        const marker = el.querySelector('.sel-marker');
        if (marker) marker.remove();
      });
    }

    markPlaceable(state) {
      this.tiles.forEach(function (el, key) {
        const parts = key.split(':');
        const r = Number(parts[0]);
        const c2 = Number(parts[1]);
        const t = state.tiles[key];
        const free = t && t.fish === 1 && !Engine.penguinAt(state, r, c2);
        if (free) {
          el.classList.add('placeable');
        } else {
          el.classList.add('dim');
        }
      });
    }

    markMoves(penguinId, moves) {
      const self = this;
      const seen = new Set();
      moves.forEach(function (m) {
        const key = Engine.key(m.to.r, m.to.c2);
        if (seen.has(key)) return;
        seen.add(key);
        const el = self.tiles.get(key);
        if (!el) return;
        el.classList.add('dest');
        const pip = document.createElement('span');
        pip.className = 'pip';
        el.appendChild(pip);
      });
    }

    selectPenguin(pen) {
      const el = this.pens.get(pen.id);
      if (!el) return;
      el.classList.add('selected');
      const origin = this.tiles.get(Engine.key(pen.r, pen.c2));
      const count = origin ? origin.querySelectorAll('.fish').length : 0;
      let marker = el.querySelector('.sel-marker');
      if (!marker) {
        marker = document.createElement('span');
        marker.className = 'sel-marker';
        marker.setAttribute('aria-hidden', 'true');
        el.appendChild(marker);
      }
      marker.textContent = '+' + count;
      if (origin) origin.classList.add('origin');
    }

    sinkTile(key) {
      const el = this.tiles.get(key);
      if (!el || el.classList.contains('hole')) return;
      el.classList.remove('dest', 'origin', 'placeable');
      const pip = el.querySelector('.pip');
      if (pip) pip.remove();
      el.classList.add('sinking');
      const self = this;
      setTimeout(function () {
        if (!el.isConnected) return;
        el.classList.remove('sinking');
        el.classList.add('hole');
        el.innerHTML = '<div class="hole-water"></div><span class="ripple"></span><span class="ripple r2"></span>' + hexLayer();
      }, 330);
    }

    floatGain(key, amount) {
      const el = this.tiles.get(key);
      if (!el || !amount) return;
      const node = document.createElement('span');
      node.className = 'gain-float';
      node.textContent = '+' + amount;
      const w = this.w;
      node.style.left = (parseFloat(el.style.left) + w / 2) + 'px';
      node.style.top = (parseFloat(el.style.top) + w * .25) + 'px';
      this.el.appendChild(node);
      setTimeout(function () { node.remove(); }, 900);
    }

    setPenguinPos(id, r, c2) {
      const el = this.pens.get(id);
      if (!el) return;
      this.penData.set(id, { id: id, player: Number(el.dataset.player), r: r, c2: c2 });
      this.positionPenguin(el, r, c2);
    }

    movePenguin(id, from, to) {
      const el = this.pens.get(id);
      if (!el) return;
      const steps = Math.max(Math.abs(to.r - from.r), Math.abs(to.c2 - from.c2) / 2);
      const dur = Math.min(820, 220 + steps * 92);
      el.style.setProperty('--move-dur', dur + 'ms');
      el.classList.add('moving');
      this.setPenguinPos(id, to.r, to.c2);
      setTimeout(function () { el.classList.remove('moving'); }, dur + 40);
      return dur;
    }

    removePenguin(id, delay) {
      const el = this.pens.get(id);
      if (!el) return;
      const self = this;
      const run = function () {
        if (!el.isConnected) return;
        el.classList.add('leaving');
        setTimeout(function () {
          el.remove();
          self.pens.delete(id);
          self.penData.delete(id);
        }, 470);
      };
      if (delay) setTimeout(run, delay);
      else run();
    }

    sync(state) {
      const alive = new Set();
      const view = this;
      state.penguins.forEach(function (pen) {
        alive.add(pen.id);
        if (!view.pens.has(pen.id)) {
          view.addPenguin(pen, true);
        }
        view.penData.set(pen.id, { id: pen.id, player: pen.player, r: pen.r, c2: pen.c2 });
        const el = view.pens.get(pen.id);
        if (el) view.positionPenguin(el, pen.r, pen.c2);
      });
      view.pens.forEach(function (el, id) {
        if (!alive.has(id)) view.removePenguin(id);
      });
    }
  }

  /* ---------- состояние приложения ---------- */

  const App = {
    screen: 'menu',
    levelKey: 'chick',
    game: null,
    view: null,
    selectedId: null,
    thinking: false,
    locked: false,
    resultCounted: false,
    timers: [],
    levelColor: LEVEL_COLOR.hunter
  };

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    App.timers.push(id);
    return id;
  }

  function clearTimers() {
    App.timers.forEach(function (id) { clearTimeout(id); });
    App.timers = [];
  }

  /* ---------- статистика ---------- */

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      const data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : {};
    } catch (err) {
      return {};
    }
  }

  function saveStats(stats) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(stats));
    } catch (err) { /* private mode — просто не сохраняем */ }
  }

  function updateResultStats(levelKey, winner) {
    const stats = loadStats();
    const row = stats[levelKey] || { games: 0, wins: 0 };
    row.games += 1;
    if (winner === 0) row.wins += 1;
    stats[levelKey] = row;
    saveStats(stats);
    return stats;
  }

  /* ---------- меню ---------- */

  function renderLevelCards() {
    const container = $('levelCards');
    if (!container) return;
    const stats = loadStats();
    container.innerHTML = '';
    LEVEL_ORDER.forEach(function (id) {
      const level = AI.LEVELS[id];
      const color = LEVEL_COLOR[id];
      const row = stats[id] || { games: 0, wins: 0 };
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card' + (row.wins > 0 ? ' won' : '');
      card.dataset.level = id;
      card.style.setProperty('--pc', color);
      card.innerHTML =
        '<span class="lc-art">' + penguinSVG(color, { seed: id.length }) + '</span>' +
        '<span class="lc-info">' +
          '<span class="lc-name">' + level.name + '<span class="lc-medal">' + level.medal + '</span></span>' +
          '<span class="lc-tag">' + level.tagline + '</span>' +
          '<span class="lc-diff">' + LEVEL_DIFF[id] + '</span>' +
          '<span class="lc-stats">' + (row.games
            ? 'побед ' + row.wins + ' из ' + row.games
            : 'ещё не играли') + '</span>' +
        '</span>' +
        '<span class="lc-go">играть →</span>';
      card.addEventListener('click', function () {
        Sound.tap();
        startGame(id);
      });
      container.appendChild(card);
    });
  }

  function updateHeroStats() {
    const el = $('heroStats');
    if (!el) return;
    const stats = loadStats();
    let games = 0;
    let wins = 0;
    LEVEL_ORDER.forEach(function (id) {
      const row = stats[id];
      if (!row) return;
      games += row.games || 0;
      wins += row.wins || 0;
    });
    if (!games) {
      el.innerHTML = 'Первый улов ждёт вас. Начните с «Птенца» — или сразу бросайтесь к «Мастеру».';
    } else {
      el.innerHTML = 'Побед: <b>' + wins + '</b> · ' + games + ' ' + gameWord(games) + ' с пингвинами';
    }

    const playLabel = $('playLabel');
    if (playLabel) {
      const next = recommendedLevel();
      playLabel.textContent = 'Играть с «' + LEVEL_INS[next] + '»';
    }
  }

  function initMenuArt() {
    const big = document.querySelector('.hero-penguin.p-human');
    const small = document.querySelector('.hero-penguin.p-bot');
    if (big) big.innerHTML = penguinSVG(HUMAN_COLOR);
    if (small) small.innerHTML = penguinSVG(LEVEL_COLOR.hunter);
    document.querySelectorAll('.hero-fish').forEach(function (el) {
      el.innerHTML = fishSVG();
    });
  }

  function initRulesArt() {
    document.querySelectorAll('.mini-peng').forEach(function (el) {
      el.classList.add('with-svg');
      el.innerHTML = penguinSVG(el.classList.contains('stuck') ? LEVEL_COLOR.hunter : HUMAN_COLOR);
    });
    document.querySelectorAll('.big-fish').forEach(function (el) {
      el.innerHTML = fishSVG();
    });
  }

  /* ---------- экраны и модальные окна ---------- */

  function showScreen(name) {
    ['menu', 'game', 'tutorial'].forEach(function (id) {
      const el = $(id + 'Screen');
      if (el) el.classList.toggle('active', id === name);
    });
    App.screen = name;
    const home = $('homeBtn');
    if (home) home.classList.toggle('hidden', name === 'menu');
    if (name === 'menu') {
      renderLevelCards();
      updateHeroStats();
    }
  }

  function openRules() {
    $('rulesModal').classList.add('open');
    Sound.tap();
  }

  function closeRules() {
    $('rulesModal').classList.remove('open');
  }

  function closeResult() {
    $('resultModal').classList.remove('open');
  }

  /* ---------- отрисовка партии ---------- */

  function setCount(el, value, animate) {
    if (!el) return;
    const before = el.textContent;
    const text = String(value);
    if (before === text) return;
    el.textContent = text;
    if (animate) {
      el.classList.remove('bump');
      el.classList.add('bump');
      setTimeout(function () { el.classList.remove('bump'); }, 460);
    }
  }

  function updatePanels(animate) {
    const s = App.game;
    if (!s) return;
    setCount($('fish0'), s.scores[0], animate);
    setCount($('fish1'), s.scores[1], animate);
    if ($('fish0')) $('fish0').nextElementSibling.textContent = fishWord(s.scores[0]);
    if ($('fish1')) $('fish1').nextElementSibling.textContent = fishWord(s.scores[1]);
    $('tiles0').textContent = s.tilesWon[0] + ' ' + floeWord(s.tilesWon[0]);
    $('tiles1').textContent = s.tilesWon[1] + ' ' + floeWord(s.tilesWon[1]);

    const tipText = $('tipText');
    if (tipText) {
      const idx = (s.tilesWon[0] + s.tilesWon[1]) % TIPS.length;
      tipText.textContent = TIPS[idx];
    }

    const level = AI.LEVELS[App.levelKey];
    $('botName').textContent = level.name;
    $('levelChip').textContent = 'Соперник: ' + level.name;

    const active = s.phase === 'over' ? -1 : s.turn;
    $('card0').classList.toggle('active', active === 0);
    $('card1').classList.toggle('active', active === 1);

    function stateText(player) {
      if (s.phase === 'over') return 'партия окончена';
      if (s.eliminated[player]) return 'застряли';
      if (s.phase === 'place') {
        if (s.turn === player) {
          return 'ставит пингвина';
        }
        return 'ждёт';
      }
      if (s.turn === player) {
        if (player === BOT && App.thinking) {
          return 'думает' + '<span class="think-dots"><i></i><i></i><i></i></span>';
        }
        return player === HUMAN ? 'ваш ход' : 'ходит';
      }
      return player === HUMAN ? 'ждёт вас' : 'ждёт';
    }

    $('state0').innerHTML = stateText(0);
    $('state1').innerHTML = stateText(1);
    $('badge0').textContent = active === 0 ? 'ход' : '';
    $('badge1').textContent = active === 1 ? 'ход' : '';

    const game = $('gameScreen');
    if (game) game.dataset.turn = String(active);

    if (active === 0) {
      $('card0').setAttribute('aria-current', 'true');
      $('card1').removeAttribute('aria-current');
    } else if (active === 1) {
      $('card1').setAttribute('aria-current', 'true');
      $('card0').removeAttribute('aria-current');
    } else {
      $('card0').removeAttribute('aria-current');
      $('card1').removeAttribute('aria-current');
    }

    updateHint();
  }

  function updateHint() {
    const s = App.game;
    if (!s) return;
    const hint = $('hintText');
    const tip = $('hintTip');
    if (s.phase === 'over') {
      hint.textContent = 'Партия окончена — считаем улов';
      tip.textContent = 'ещё партию?';
      return;
    }
    if (s.eliminated[HUMAN]) {
      hint.textContent = 'Ваши пингвины застряли — соперник доигрывает партию';
      tip.textContent = 'или начните заново';
      return;
    }
    if (s.eliminated[BOT]) {
      hint.textContent = 'Соперник застрял — соберите остатки улова';
      tip.textContent = 'партия почти ваша';
      return;
    }
    if (s.phase === 'place') {
      if (s.turn === HUMAN) {
        hint.textContent = 'Поставьте пингвина на льдину с одной рыбой';
        tip.textContent = 'клик по подсвеченной льдине';
      } else {
        hint.textContent = 'Соперник расставляет пингвинов';
        tip.textContent = 'у каждого — четыре';
      }
      return;
    }
    if (s.turn === HUMAN) {
      if (App.selectedId) {
        hint.textContent = 'Пингвин готов плыть — выберите льдину';
        tip.textContent = 'льдина, с которой он стартует, уйдёт в улов';
      } else {
        hint.textContent = 'Выберите пингвина, затем льдину';
        tip.textContent = 'клик по пингвину → льдина';
      }
    } else {
      hint.textContent = App.thinking ? 'Соперник ищет рыбное место…' : 'Соперник готовит ход…';
      tip.textContent = 'следите за льдинами';
    }
  }

  function setHint(text, tip) {
    const h = $('hintText');
    const t = $('hintTip');
    if (h) h.textContent = text;
    if (t) t.textContent = tip || '';
  }

  /* ---------- сообщения ---------- */

  function toast(text, kind) {
    const zone = $('toastZone');
    if (!zone) return;
    while (zone.children.length >= 3) zone.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = text;
    zone.appendChild(el);
    setTimeout(function () {
      if (!el.isConnected) return;
      el.classList.add('fade');
      setTimeout(function () { el.remove(); }, 330);
    }, 2700);
  }

  function labelFish(n) {
    return n + ' ' + fishAcc(n);
  }

  /* ---------- запуск и завершение ---------- */

  function recommendedLevel() {
    const stats = loadStats();
    for (let i = 0; i < LEVEL_ORDER.length; i++) {
      const row = stats[LEVEL_ORDER[i]];
      if (!row || !row.wins) return LEVEL_ORDER[i];
    }
    return 'master';
  }

  function startGame(levelKey) {
    if (!levelKey) levelKey = App.levelKey || 'hunter';
    App.levelKey = levelKey;
    App.levelColor = LEVEL_COLOR[levelKey] || LEVEL_COLOR.hunter;
    App.stats = loadStats();

    clearTimers();
    closeResult();
    closeRules();
    const state = Engine.createGame();
    App.game = state;
    App.selectedId = null;
    App.thinking = false;
    App.locked = false;
    App.resultCounted = false;
    App.botTimer = null;
    $('toastZone').innerHTML = '';

    const level = AI.LEVELS[levelKey];
    $('botName').textContent = level.name;
    $('levelChip').textContent = 'Соперник: ' + level.name;
    $('levelChip').style.setProperty('--chip', App.levelColor);
    $('card1').style.setProperty('--pc', App.levelColor);
    $('card0').style.setProperty('--pc', HUMAN_COLOR);
    $('card0').querySelector('.pc-avatar').innerHTML = penguinSVG(HUMAN_COLOR);
    $('card1').querySelector('.pc-avatar').innerHTML = penguinSVG(App.levelColor);

    showScreen('game');

    App.view = new BoardView($('board'), {
      colors: { 0: HUMAN_COLOR, 1: App.levelColor },
      pad: 10,
      maxW: 86,
      onTile: handleTile,
      onPenguin: handlePenguin
    });
    App.view.build(state);
    App.view.layout();

    updatePanels(true);
    App.locked = true;
    later(function () {
      if (App.game !== state) return;
      App.locked = false;
      refreshInteractions();
    }, 540);
    later(function () {
      if (App.game !== state) return;
      App.view.layout();
    }, 30);
  }

  function stopGame() {
    clearTimers();
    App.game = null;
    App.selectedId = null;
    App.thinking = false;
    App.locked = false;
    App.botTimer = null;
    App.view = null;
    $('board').innerHTML = '';
    $('toastZone').innerHTML = '';
    closeResult();
    closeRules();
    showScreen('menu');
  }

  function finishGame() {
    const s = App.game;
    if (!s || s.phase !== 'over') return;
    App.locked = true;
    App.thinking = false;
    if (App.view) App.view.clearMarks();
    updatePanels(false);
    setHint('Партия окончена — считаем улов', 'все пингвины уплыли');
    if (!App.resultCounted) {
      App.resultCounted = true;
      updateResultStats(App.levelKey, s.winner);
      if (s.winner === 0) Sound.win();
      else if (s.winner === 1) Sound.lose();
      else Sound.draw();
    }
    later(function () {
      if (App.game !== s) return;
      showResult();
    }, 780);
  }

  function showResult() {
    const s = App.game;
    if (!s) return;
    const level = AI.LEVELS[App.levelKey];
    const winner = s.winner;
    const card = $('resultCard');
    card.classList.toggle('win', winner === 0);
    const medal = $('resultMedal');
    const title = $('resultTitle');
    const sub = $('resultSub');

    if (winner === 0) {
      medal.textContent = '✦';
      medal.classList.remove('lose');
      title.textContent = 'Победа!';
      const diff = s.scores[0] - s.scores[1];
      sub.textContent = diff > 0
        ? 'Вы обогнали «' + LEVEL_GEN[App.levelKey] + '» на ' + diff + ' ' + fishAcc(diff) + '.'
        : 'Рыбы поровну — но ваших льдин больше.';
    } else if (winner === 1) {
      medal.textContent = '❄';
      medal.classList.add('lose');
      title.textContent = 'В этот раз не повезло';
      const diff = s.scores[1] - s.scores[0];
      sub.textContent = diff > 0
        ? '«' + level.name + '» собрал на ' + diff + ' ' + fishAcc(diff) + ' больше.'
        : 'Рыбы поровну, но льдин у соперника больше.';
    } else {
      medal.textContent = '≈';
      medal.classList.remove('lose');
      title.textContent = 'Ничья';
      sub.textContent = 'Рыба и льдины разделились поровну.';
    }

    $('rsYouFish').textContent = String(s.scores[0]);
    $('rsYouUnit').textContent = fishWord(s.scores[0]);
    $('rsYouTiles').textContent = s.tilesWon[0] + ' ' + floeWord(s.tilesWon[0]);
    $('rsBotName').textContent = level.name;
    $('rsBotFish').textContent = String(s.scores[1]);
    $('rsBotUnit').textContent = fishWord(s.scores[1]);
    $('rsBotTiles').textContent = s.tilesWon[1] + ' ' + floeWord(s.tilesWon[1]);
    $('rsYouFish').parentElement.classList.toggle('win', winner === 0);
    $('rsBotFish').parentElement.classList.toggle('win', winner === 1);

    $('resultModal').classList.add('open');
  }

  /* ---------- взаимодействие ---------- */

  function canHumanAct() {
    const s = App.game;
    return s && s.phase !== 'over' && s.turn === HUMAN && !App.thinking && !App.locked;
  }

  function refreshInteractions() {
    if (!App.game || !App.view) return;
    App.view.clearMarks();
    const s = App.game;
    if (s.phase === 'over') return;
    if (App.locked || App.thinking || s.turn !== HUMAN) return;

    if (s.phase === 'place') {
      App.view.markPlaceable(s);
      setHint('Поставьте пингвина на льдину с одной рыбой', 'клик по подсвеченной льдине');
      return;
    }

    if (App.selectedId) {
      const pen = s.penguins.find(function (p) { return p.id === App.selectedId; });
      if (!pen || pen.player !== HUMAN) {
        App.selectedId = null;
      } else {
        const moves = Engine.movesForPenguin(s, pen.id);
        App.view.selectPenguin(pen);
        App.view.markMoves(pen.id, moves);
        setHint('Куда плыть? Соберёте ' + labelFish(moves.length ? moves[0].gain : 0), 'клик по подсвеченной льдине');
      }
    } else {
      setHint('Выберите пингвина, затем льдину', 'клик по пингвину → льдина');
    }
  }

  function handleTile(r, c2) {
    const s = App.game;
    if (!s || !canHumanAct()) return;
    const key = Engine.key(r, c2);
    const t = s.tiles[key];

    if (s.phase === 'place') {
      if (!t || t.fish !== 1) {
        Sound.blocked();
        toast('Для старта нужна льдина с одной рыбой', 'bad');
        return;
      }
      if (Engine.penguinAt(s, r, c2)) return;
      if (Engine.placePenguin(s, r, c2)) {
        Sound.place();
        const pen = s.penguins[s.penguins.length - 1];
        App.view.addPenguin(pen, true);
        updatePanels(true);
        App.view.clearMarks();
        if (s.phase === 'move') {
          setHint('Пингвины на льду — можно плыть', 'ваш ход');
        }
        if (s.turn === BOT) {
          App.locked = true;
          later(function () { scheduleBot(420); }, 240);
        } else {
          refreshInteractions();
        }
      }
      return;
    }

    if (s.phase !== 'move') return;

    const occupant = Engine.penguinAt(s, r, c2);
    if (!App.selectedId) {
      if (occupant && occupant.player === HUMAN) {
        selectPenguin(occupant.id);
      } else if (occupant && occupant.player !== HUMAN) {
        toast('Это пингвин соперника. Им управляет бот.', 'bad');
      }
      return;
    }

    const moves = Engine.movesForPenguin(s, App.selectedId);
    const target = moves.find(function (m) { return m.to.r === r && m.to.c2 === c2; });
    if (!target) {
      if (occupant && occupant.player === HUMAN) {
        selectPenguin(occupant.id);
        return;
      }
      Sound.blocked();
      setHint('Туда не доплыть: путь закрыт', 'выберите другую льдину');
      return;
    }
    doMove(target);
  }

  function handlePenguin(pen) {
    const s = App.game;
    if (!s || !canHumanAct()) return;
    if (pen.player !== HUMAN) {
      toast('Это пингвин соперника. Им управляет бот.', 'bad');
      return;
    }
    if (s.phase !== 'move') return;
    selectPenguin(pen.id);
  }

  function selectPenguin(id) {
    const s = App.game;
    if (!s || s.phase !== 'move' || !canHumanAct()) return;
    const pen = s.penguins.find(function (p) { return p.id === id; });
    if (!pen || pen.player !== HUMAN) return;
    const moves = Engine.movesForPenguin(s, id);
    if (!moves.length) {
      Sound.blocked();
      toast('Этот пингвин застрял — скоро заберёт свою льдину', 'bad');
      return;
    }
    Sound.tap();
    App.selectedId = id;
    refreshInteractions();
  }

  function doMove(move) {
    const s = App.game;
    if (!s) return;
    const ev = Engine.applyMove(s, move.penguinId, move.to);
    if (!ev) return;

    App.selectedId = null;
    App.locked = true;
    App.view.clearMarks();
    Sound.slide();

    const movedEl = App.view.pens.get(ev.penguinId);
    App.view.movePenguin(ev.penguinId, ev.from, ev.to);
    if (movedEl) movedEl.classList.add('moving');

    const fromKey = Engine.key(ev.from.r, ev.from.c2);
    App.view.sinkTile(fromKey);
    App.view.floatGain(fromKey, ev.fish);
    setTimeout(function () { Sound.collect(ev.fish); }, 170);

    updatePanels(true);
    handleEliminated(ev, move);

    if (ev.fish >= 2) {
      toast('+' + ev.fish + ' ' + fishAcc(ev.fish) + ' в улов', 'good');
    }

    const dur = Math.min(820, 220 + Math.max(Math.abs(ev.to.r - ev.from.r), Math.abs(ev.to.c2 - ev.from.c2) / 2) * 92);

    later(function () {
      if (App.game !== s) return;
      if (s.phase === 'over') {
        finishGame();
      } else if (s.turn === BOT) {
        scheduleBot(380);
      } else {
        App.locked = false;
        refreshInteractions();
      }
    }, dur + 260);
  }

  function handleEliminated(ev) {
    if (!ev || !ev.eliminated || !ev.eliminated.length) return;
    const s = App.game;
    ev.eliminated.forEach(function (group) {
      group.tiles.forEach(function (t) { App.view.sinkTile(Engine.key(t.r, t.c2)); });
      group.penguins.forEach(function (pen) {
        App.view.setPenguinPos(pen.id, pen.r, pen.c2);
        if (pen.id === ev.penguinId) {
          later(function () { App.view.removePenguin(pen.id); }, 300);
        } else {
          App.view.removePenguin(pen.id);
        }
      });
    });
    Sound.elimination();

    let human = 0;
    let bot = 0;
    ev.eliminated.forEach(function (group) {
      const fish = group.tiles.reduce(function (a, t) { return a + t.fish; }, 0);
      if (group.player === HUMAN) human += fish;
      else bot += fish;
    });

    if (human > 0) {
      toast('Ваши пингвины застряли: +' + human + ' ' + fishAcc(human) + ' в улов', 'good');
    }
    if (bot > 0) {
      toast('Соперник застрял: +' + bot + ' ' + fishAcc(bot) + ' в улов', 'bad');
    }
    if (s.phase === 'over' && (human || bot)) {
      toast('На льду не осталось пингвинов — партия окончена', '');
    }
  }

  function scheduleBot(delay) {
    const s = App.game;
    if (!s || s.phase === 'over' || s.turn !== BOT) return;
    if (App.botTimer) return;
    App.thinking = true;
    App.locked = true;
    updatePanels(false);
    const wait = delay == null ? 420 + Math.random() * 320 : delay;
    App.botTimer = later(function () {
      App.botTimer = null;
      if (App.game !== s || s.phase === 'over' || s.turn !== BOT) {
        App.thinking = false;
        updatePanels(false);
        return;
      }

      if (s.phase === 'place') {
        const cell = AI.choosePlacement(s, App.levelKey);
        App.thinking = false;
        if (cell && Engine.placePenguin(s, cell.r, cell.c2)) {
          Sound.place();
          const pen = s.penguins[s.penguins.length - 1];
          App.view.addPenguin(pen, true);
        }
        updatePanels(true);
        if (s.phase === 'move') {
          App.locked = false;
          later(function () {
            if (App.game !== s) return;
            refreshInteractions();
          }, 420);
        } else if (s.turn === BOT) {
          later(function () { scheduleBot(500); }, 260);
        } else {
          App.locked = false;
          refreshInteractions();
        }
        return;
      }

      const move = AI.chooseMove(s, App.levelKey);
      App.thinking = false;
      if (!move) {
        App.locked = false;
        updatePanels(false);
        return;
      }
      const ev = Engine.applyMove(s, move.penguinId, move.to);
      if (!ev) {
        App.locked = false;
        updatePanels(false);
        return;
      }

      App.view.movePenguin(ev.penguinId, ev.from, ev.to);
      const fromKey = Engine.key(ev.from.r, ev.from.c2);
      App.view.sinkTile(fromKey);
      App.view.floatGain(fromKey, ev.fish);
      Sound.slide();
      setTimeout(function () { Sound.collect(ev.fish); }, 180);
      updatePanels(true);
      handleEliminated(ev);
      App.locked = true;

      const dur = Math.min(820, 220 + Math.max(Math.abs(ev.to.r - ev.from.r), Math.abs(ev.to.c2 - ev.from.c2) / 2) * 92);

      later(function () {
        if (App.game !== s) return;
        if (s.phase === 'over') {
          finishGame();
        } else if (s.turn === BOT) {
          scheduleBot(450);
        } else {
          App.locked = false;
          refreshInteractions();
        }
      }, dur + 240);
    }, wait);
  }

  /* ---------- звук / правила / кнопки ---------- */

  function updateSoundButton() {
    const btn = $('soundBtn');
    if (!btn) return;
    btn.dataset.on = Sound.enabled ? 'true' : 'false';
    btn.setAttribute('aria-label', Sound.enabled ? 'Выключить звук' : 'Включить звук');
  }

  function initSky() {
    const stars = $('stars');
    if (stars) {
      for (let i = 0; i < 46; i++) {
        const s = document.createElement('span');
        s.className = 'star';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 72).toFixed(2) + '%';
        const size = Math.random() < .2 ? 3 : 2;
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.setProperty('--tw', (3 + Math.random() * 5).toFixed(1) + 's');
        s.style.setProperty('--td', (-Math.random() * 7).toFixed(1) + 's');
        s.style.opacity = (.15 + Math.random() * .45).toFixed(2);
        stars.appendChild(s);
      }
    }
    const snow = $('snow');
    if (snow) {
      for (let i = 0; i < 34; i++) {
        const f = document.createElement('span');
        f.className = 'snowflake';
        f.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
        f.style.setProperty('--sz', (2 + Math.random() * 4).toFixed(1) + 'px');
        f.style.setProperty('--dur', (18 + Math.random() * 24).toFixed(1) + 's');
        f.style.setProperty('--delay', (-Math.random() * 30).toFixed(1) + 's');
        f.style.setProperty('--drift', (Math.random() * 70 - 35).toFixed(0) + 'px');
        f.style.opacity = (.18 + Math.random() * .38).toFixed(2);
        snow.appendChild(f);
      }
    }
  }

  function bindEvents() {
    $('brandBtn').addEventListener('click', function () {
      if (App.screen !== 'menu') {
        if (global.Tutorial && global.Tutorial.active) global.Tutorial.close();
        stopGame();
      }
    });

    $('homeBtn').addEventListener('click', function () {
      if (global.Tutorial && global.Tutorial.active) global.Tutorial.close();
      stopGame();
    });

    $('rulesBtn').addEventListener('click', openRules);
    $('rulesClose').addEventListener('click', closeRules);
    $('rulesPlay').addEventListener('click', function () {
      closeRules();
      if (!App.game) startGame(recommendedLevel());
    });

    $('playBtn').addEventListener('click', function () {
      Sound.tap();
      startGame(recommendedLevel());
    });

    $('tutorialBtn').addEventListener('click', function () {
      if (global.Tutorial) {
        global.Tutorial.open();
      }
    });

    $('restartBtn').addEventListener('click', function () {
      Sound.tap();
      startGame(App.levelKey);
    });

    $('soundBtn').addEventListener('click', function () {
      Sound.enabled = !Sound.enabled;
      updateSoundButton();
      if (Sound.enabled) Sound.tap();
    });

    $('againBtn').addEventListener('click', function () {
      closeResult();
      startGame(App.levelKey);
    });

    $('levelsBtn').addEventListener('click', function () {
      closeResult();
      stopGame();
    });

    $('resultClose').addEventListener('click', closeResult);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeRules();
        closeResult();
      }
    });

    window.addEventListener('resize', function () {
      if (App.screen === 'game' && App.view) App.view.layout();
      if (App.screen === 'tutorial' && global.Tutorial) global.Tutorial.layout();
    });
  }

  /* ---------- старт ---------- */

  function init() {
    initSky();
    initMenuArt();
    initRulesArt();
    renderLevelCards();
    updateHeroStats();
    bindEvents();
    updateSoundButton();
    showScreen('menu');
  }

  // Экспорт для обучения
  global.GameUI = {
    BoardView,
    penguinSVG,
    fishSVG,
    humanColor: HUMAN_COLOR,
    levelColor: LEVEL_COLOR,
    levelDiff: LEVEL_DIFF,
    showScreen,
    startGame,
    openMenu: stopGame,
    setHint,
    toast,
    updatePanels,
    plural,
    fishWord,
    floeWord
  };

  App.botTimer = null;
  global.App = App;

  init();
})(typeof window !== 'undefined' ? window : globalThis);
