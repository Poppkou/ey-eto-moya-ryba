/* Интерфейс игры */
(function (global) {
  'use strict';

  const Engine = global.Engine;
  const AI = global.AI;
  const Sound = global.Sound;

  const HUMAN = 0;
  const BOT = 1;

  const PLAYER_COLORS = ['#ff8263', '#5ee0c4', '#b49bff', '#ffcf6f'];
  const HUMAN_COLOR = PLAYER_COLORS[0];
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

  const SKINS = [
    { id: 'classic', name: 'Классик' },
    { id: 'explorer', name: 'Путешественник' },
    { id: 'diver', name: 'Дайвер' },
    { id: 'royal', name: 'Королевский' }
  ];
  const SKIN_BY_LEVEL = {
    chick: 'classic',
    fisher: 'explorer',
    hunter: 'diver',
    master: 'royal'
  };

  const BOARD_SKIN_ORDER = ['arctic', 'night', 'lagoon', 'sunset'];
  const BOARD_SKINS = {
    arctic: {
      name: 'Арктика',
      a: '#f7fdff', b: '#dff4ff', c: '#bde7fa', d: '#96d4ee',
      shade: 'rgba(43,117,154,.34)', edge: 'rgba(255,255,255,.5)',
      glow: 'rgba(104,190,230,.12)',
      holeA: 'rgba(5,19,32,.9)', holeB: 'rgba(10,36,53,.72)', holeC: 'rgba(29,70,92,.28)'
    },
    night: {
      name: 'Полярная ночь',
      a: '#eef5ff', b: '#cddff9', c: '#9fbae8', d: '#7c9bd4',
      shade: 'rgba(17,38,80,.42)', edge: 'rgba(221,236,255,.42)',
      glow: 'rgba(110,134,255,.16)',
      holeA: 'rgba(3,9,20,.94)', holeB: 'rgba(8,22,44,.76)', holeC: 'rgba(30,50,90,.3)'
    },
    lagoon: {
      name: 'Лагуна',
      a: '#f6fff9', b: '#d9f8ee', c: '#afebda', d: '#7fcfc0',
      shade: 'rgba(40,120,110,.3)', edge: 'rgba(255,255,255,.48)',
      glow: 'rgba(90,220,200,.14)',
      holeA: 'rgba(4,20,25,.9)', holeB: 'rgba(9,40,45,.72)', holeC: 'rgba(30,80,80,.28)'
    },
    sunset: {
      name: 'Закат',
      a: '#fff9f2', b: '#ffe4d5', c: '#f6c4b4', d: '#e8a49c',
      shade: 'rgba(170,80,80,.28)', edge: 'rgba(255,245,238,.5)',
      glow: 'rgba(255,170,140,.14)',
      holeA: 'rgba(20,8,16,.9)', holeB: 'rgba(50,22,36,.72)', holeC: 'rgba(100,50,60,.28)'
    }
  };

  const PREFS_KEY = 'eemyfish.prefs.v1';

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
    const skin = opts.skin || 'classic';
    const dark = opts.dark || '#162c40';
    const dark2 = opts.dark2 || '#0e2132';
    const light = opts.light || '#f8f3e7';
    const gold = '#ffd27a';

    let scarf = '';
    if (skin === 'diver') {
      scarf =
        '<path d="M30 57c10 4.6 30 4.6 40 0" fill="none" stroke="' + color + '" stroke-width="3.4" opacity=".82"/>' +
        '<circle cx="50" cy="67" r="2.4" fill="' + color + '" opacity=".9"/>';
    } else {
      scarf =
        '<path d="M64 58c7 5 8 14 4 21-2 2-5 1-5-2-1-6-2-11-4-14Z" fill="' + color + '"/>' +
        '<path d="M63.4 61c4.6 5.6 4.8 11.6 2.2 15.4" stroke="rgba(0,0,0,.15)" stroke-width="2" fill="none"/>' +
        '<path d="M29 57c3 7 10 9 21 9 11 0 18-3 21-9 1-2 0-4-2-4-12-1-25-1-37 0-2 0-3 2-1 4Z" fill="' + color + '"/>' +
        '<path d="M30.4 58.2c12 2 23.6 2 37.2 0" stroke="rgba(0,0,0,.16)" stroke-width="1.5" fill="none"/>' +
        '<path d="M34 58.4l1.6 4.2M40 58.6l1.6 4.2M46 58.6l1.6 4.2M52 58.6l1.6 4.2M58 58.6l1.6 4.2M64 58.4l1.6 4.2" stroke="rgba(255,255,255,.15)" stroke-width="1.2" fill="none"/>';
    }

    let accessory = '';
    if (skin === 'explorer') {
      accessory =
        '<path d="M24 19C28 7 38 2 50 2s22 5 26 16c1.4 4.4-1.2 7.4-4.4 6.4-3-1-7.2-1-10.2-1s-7.2 0-9.4 1c-3.2 1-5.6-2-6-6.4Z" fill="' + color + '"/>' +
        '<path d="M25 17.5c9 2.6 22 2.6 50 0" stroke="rgba(255,255,255,.22)" stroke-width="4" fill="none" opacity=".5"/>' +
        '<circle cx="50" cy="2.6" r="6.2" fill="' + color + '"/>' +
        '<circle cx="48" cy="1.2" r="2.1" fill="rgba(255,255,255,.35)"/>' +
        '<path d="M30 20c10 2 30 2 40 0" stroke="rgba(0,0,0,.12)" stroke-width="1.4" fill="none"/>';
    } else if (skin === 'diver') {
      accessory =
        '<path d="M23 37C33 31.8 67 31.8 77 37" stroke="#def6ff" stroke-width="4" fill="none" opacity=".72"/>' +
        '<circle cx="41.5" cy="40.5" r="9.4" fill="rgba(86,204,255,.26)" stroke="#f5fbef" stroke-width="2.6"/>' +
        '<circle cx="58.5" cy="40.5" r="9.4" fill="rgba(86,204,255,.26)" stroke="#f5fbef" stroke-width="2.6"/>' +
        '<path d="M35.5 35.2c2.8-3.8 8.4-3.8 11.6 0" stroke="rgba(255,255,255,.7)" stroke-width="1.7" fill="none"/>' +
        '<path d="M53 35.2c2.8-3.8 8.4-3.8 11.6 0" stroke="rgba(255,255,255,.7)" stroke-width="1.7" fill="none"/>' +
        '<path d="M77 32C84 25 84.4 17 80 11.4" stroke="#ff9f58" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="79.7" cy="11.2" r="3" fill="#ff9f58"/>' +
        '<path d="M37 44.5c2-1.6 4.4-1.6 6.4 0" stroke="rgba(255,255,255,.35)" stroke-width="1.2" fill="none"/>' +
        '<path d="M54 44.5c2-1.6 4.4-1.6 6.4 0" stroke="rgba(255,255,255,.35)" stroke-width="1.2" fill="none"/>';
    } else if (skin === 'royal') {
      accessory =
        '<path d="M32 15L35.4 5L41 11.2L45 3.2L50 11.2L55 3.2L59 11.2L64.6 5L68 15Z" fill="' + gold + '" stroke="#d99f4a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<rect x="31" y="13.8" width="38" height="6.4" rx="3" fill="#ffe6ae" stroke="#d99f4a" stroke-width="1.2"/>' +
        '<circle cx="35.4" cy="4.6" r="1.9" fill="#fff3c4"/>' +
        '<circle cx="45" cy="2.8" r="1.9" fill="#fff3c4"/>' +
        '<circle cx="55" cy="2.8" r="1.9" fill="#fff3c4"/>' +
        '<circle cx="64.6" cy="4.6" r="1.9" fill="#fff3c4"/>' +
        '<path d="M31 59.2c13 2.2 25 2.2 38 0" stroke="#ffe4a6" stroke-width="1.5" fill="none" opacity=".9"/>' +
        '<circle cx="50" cy="64.5" r="4.4" fill="' + gold + '" stroke="#d99f4a" stroke-width="1.2"/>' +
        '<path d="M50 62.2l1.8 2.3-1.8 2.3-1.8-2.3z" fill="#fff6d6"/>';
    }

    return (
      '<svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<ellipse cx="50" cy="114" rx="29" ry="4.6" fill="rgba(2,12,22,.25)"/>' +
      '<ellipse cx="30.5" cy="110.5" rx="12.8" ry="5.2" fill="#ff9f58"/>' +
      '<ellipse cx="69.5" cy="110.5" rx="12.8" ry="5.2" fill="#ff9f58"/>' +
      '<path d="M26 109.5l2 4M32 109.5l1.6 4M66 109.5l1.8 4M72 109.5l2 4" stroke="#d97730" stroke-width="1" opacity=".45"/>' +
      '<path d="M23 49C15 60 13 82 20 99c1.2 4.6 6.6 5.8 9.6 1.8 4-7 4-19 3-30 2-10 0-15-3-21z" fill="' + dark2 + '"/>' +
      '<path d="M77 49c8 11 10 33 3 50-1.2 4.6-6.6 5.8-9.6 1.8-4-7-4-19-3-30-2-10 0-15 3-21z" fill="' + dark2 + '"/>' +
      '<path d="M19 73c2.6-.6 3.6-2.8 3.8-5.2M17.6 86c2.8-.4 3.9-2.8 4-5.4" stroke="rgba(255,255,255,.09)" stroke-width="1.4" fill="none"/>' +
      '<path d="M81 73c-2.6-.6-3.6-2.8-3.8-5.2M82.4 86c-2.8-.4-3.9-2.8-4-5.4" stroke="rgba(255,255,255,.09)" stroke-width="1.4" fill="none"/>' +
      '<path d="M50 8C67 9 79 25 83 47c4 22 2 46-9 62-7 11.4-16.6 15.6-24 15.6s-16.6-4.2-23.6-15.6c-11-16-13-40-9-62C21 25 33 9 50 8Z" fill="' + dark + '"/>' +
      '<path d="M42 11C34 15 29 24 28 36" stroke="rgba(255,255,255,.07)" stroke-width="4.2" fill="none"/>' +
      '<path d="M50 51c11 0 17 11 17 27 0 17-6.2 28.4-17 28.4s-17-11.4-17-28.4c0-16 6-27 17-27Z" fill="' + light + '"/>' +
      '<path d="M41 98c5 4.4 11.5 4.4 17.5 0-2.8 3-7.8 5-12.8 3-2-.8-3.4-2-4.7-3Z" fill="rgba(188,173,150,.18)"/>' +
      '<path d="M50 25c-8 0-15 5-16 13 0 7 5 11 10 9 3-1 5-1 7 0 7 2 13-1 14-8 1-8-7-14-15-14Z" fill="' + light + '"/>' +
      '<circle class="eye" style="animation-delay:' + (-seed * 1.7).toFixed(2) + 's" cx="41.5" cy="40.5" r="2.9" fill="#102333"/>' +
      '<circle class="eye" style="animation-delay:' + (-seed * 1.7 - .4).toFixed(2) + 's" cx="58.5" cy="40.5" r="2.9" fill="#102333"/>' +
      '<circle cx="42.4" cy="39.5" r=".9" fill="#fff" opacity=".85"/>' +
      '<circle cx="59.4" cy="39.5" r=".9" fill="#fff" opacity=".85"/>' +
      '<ellipse cx="35" cy="45.6" rx="3.1" ry="1.7" fill="#ff9c7c" opacity=".4"/>' +
      '<ellipse cx="65" cy="45.6" rx="3.1" ry="1.7" fill="#ff9c7c" opacity=".4"/>' +
      '<path d="M50 43.2c-4.6 .8-6 5.4-2 7.4 2.4 2 5.6 .4 6.4-3 .2-2.4-2.6-3.2-4.8-4.4Z" fill="#ff9f58"/>' +
      '<path d="M33.8 20c-4.6 5.8-4.4 12-.8 16.6" stroke="rgba(255,255,255,.07)" stroke-width="3.2" fill="none"/>' +
      scarf +
      accessory +
      '</svg>'
    );
  }

  function fishSVG(kind) {
    kind = Number(kind) || 1;

    if (kind >= 3) {
      return (
        '<svg viewBox="0 0 36 24" aria-hidden="true">' +
        '<path d="M8.5 12.5C4 8.6 1 4.2 1 6.2c1.6 4.2 2.6 7 4.3 8.8L1.6 19.6c2.8.8 5.4-1.2 6.8-3.2Z" fill="#7c48d2"/>' +
        '<path d="M7.2 12.6C11.5 5.4 22.5 4.2 28.8 7.1l5.2 4.2-5.1 4.3C21.8 19 11 18.2 7.2 13.3Z" fill="#c08cff" stroke="#7745c8" stroke-width=".8"/>' +
        '<path d="M18.5 7.1c2-5 7-6.2 11.5-3.5-1.5 2.6-4.6 4.2-9 3.7Z" fill="#e8d4ff" opacity=".9"/>' +
        '<path d="M17.5 16.8c2.8 2.6 6.8 2.8 10.6.4" stroke="#a875ee" stroke-width="1.6" fill="none" opacity=".65"/>' +
        '<path d="M13 9.4c-1.2 1.8-1 4-.2 5.8" stroke="#8151cb" stroke-width="1.2" fill="none" opacity=".5"/>' +
        '<circle cx="22" cy="10.4" r="1.5" fill="#f0e2ff" opacity=".9"/>' +
        '<circle cx="26.2" cy="13.2" r="1.1" fill="#f0e2ff" opacity=".75"/>' +
        '<circle cx="19.4" cy="13.4" r=".9" fill="#f0e2ff" opacity=".7"/>' +
        '<path d="M28.4 8.4l1.2 2.2M31.4 15.2l2-1.2" stroke="#f1e4ff" stroke-width=".8" opacity=".8"/>' +
        '<circle cx="11.4" cy="10.4" r="1.7" fill="#1b1b42"/>' +
        '<circle cx="12" cy="9.8" r=".65" fill="#fff" opacity=".9"/>' +
        '</svg>'
      );
    }

    if (kind === 2) {
      return (
        '<svg viewBox="0 0 36 24" aria-hidden="true">' +
        '<path d="M9 13C5.2 9.5 1.6 6.2 1.2 9.2c1.4 3.6 1.7 6.4 4 8.5L2.3 20c2.5.4 4.8-1.6 6-3.5Z" fill="#2f7bd7"/>' +
        '<path d="M7.4 12.5C11.6 5.2 22.8 4.2 29.4 7.4l5 4.2-5.3 4.3C22.4 19 11 18.2 7.4 13.2Z" fill="#59b6ff" stroke="#1f63b8" stroke-width=".8"/>' +
        '<path d="M13.2 9.2c2.2 2.7 2.1 5.2.4 7-.3-2.2 0-4.4 1.4-6.5Z" fill="#8fd7ff" opacity=".55"/>' +
        '<path d="M18.6 7.2c1.6-4.4 5.8-5.4 9.4-3.2-1.2 2.4-4 2.8-7.2 2.4Z" fill="#a9e2ff" opacity=".95"/>' +
        '<path d="M12.6 16.2c2.6 2.2 6.2 2.6 9.8 1.2" stroke="#2a79ce" stroke-width="1.5" fill="none" opacity=".55"/>' +
        '<path d="M24 9.6c1.8 1.2 2.8 3 2.8 5" stroke="#a9e2ff" stroke-width="1.2" fill="none" opacity=".7"/>' +
        '<circle cx="11.6" cy="10.4" r="1.7" fill="#12314c"/>' +
        '<circle cx="12.2" cy="9.8" r=".65" fill="#fff" opacity=".9"/>' +
        '</svg>'
      );
    }

    return (
      '<svg viewBox="0 0 36 24" aria-hidden="true">' +
      '<path d="M8.5 12.5C6 8.5 2.4 5.3 1.4 7.2l2.3 4.3-1 6.3C3.4 17.2 6 15.4 8.4 14Z" fill="#e88037"/>' +
      '<path d="M7.2 12.6C11.5 5.6 22 4.3 28 7l6 4.2-5.7 4.2C21 18.9 11 18 7.2 13.2Z" fill="#ffb45f" stroke="#c26b2a" stroke-width=".7"/>' +
      '<path d="M18 10.6c3.2-3.2 7-3 9.6-.4-3 3.2-7.2 3.2-9.6.4Z" fill="#ffdca4" opacity=".42"/>' +
      '<path d="M20 7.6c2.2.2 3.8 1 5.2 2.2" stroke="#e2883e" stroke-width="1.2" fill="none" opacity=".5"/>' +
      '<path d="M12.4 15.8c2.6 2 5.8 2.2 9 .8" stroke="#e49a55" stroke-width="1.3" fill="none" opacity=".55"/>' +
      '<circle cx="11" cy="9.6" r="1.7" fill="#123043"/>' +
      '<circle cx="11.6" cy="9.1" r=".6" fill="#fff" opacity=".8"/>' +
      '</svg>'
    );
  }

  function haloCompass() {
    const center = 100;
    const parts = [];
    parts.push('<circle cx="100" cy="100" r="97" fill="none" stroke="rgba(206,232,247,.22)" stroke-width="1"/>');
    parts.push('<circle cx="100" cy="100" r="80" fill="none" stroke="rgba(206,232,247,.1)" stroke-width="1" stroke-dasharray="1 7"/>');
    for (let deg = 0; deg < 360; deg += 6) {
      const major = deg % 90 === 0;
      const r1 = major ? 78 : 88.5;
      const r2 = major ? 97 : 95;
      const a = (deg - 90) * Math.PI / 180;
      const x1 = (center + Math.cos(a) * r1).toFixed(2);
      const y1 = (center + Math.sin(a) * r1).toFixed(2);
      const x2 = (center + Math.cos(a) * r2).toFixed(2);
      const y2 = (center + Math.sin(a) * r2).toFixed(2);
      parts.push(
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
        '" stroke="rgba(214,238,251,' + (major ? '.5' : '.28') +
        ')" stroke-width="' + (major ? '1.1' : '.7') + '"/>'
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * 90 - 90) * Math.PI / 180;
      const x = (center + Math.cos(a) * 99.4).toFixed(2);
      const y = (center + Math.sin(a) * 99.4).toFixed(2);
      parts.push('<circle cx="' + x + '" cy="' + y + '" r="1.7" fill="rgba(214,238,251,.32)"/>');
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  function crackLayer(t) {
    const seed = (t.r * 7 + t.c2 * 11) % 5;
    const paths = [
      'M14 46L28 60L25 84',
      'M73 25L63 49L77 67',
      'M21 82L37 73L53 98',
      'M58 13L49 33L63 45L60 63',
      'M33 27L28 44L38 57'
    ];
    const extra = [
      'M31 61L38 67',
      '',
      'M66 86L74 92',
      'M44 52L52 58',
      ''
    ];
    return '<svg class="cracks" viewBox="0 0 100 116" preserveAspectRatio="none">' +
      '<path d="' + paths[seed] + '"/>' +
      (extra[seed] ? '<path d="' + extra[seed] + '"/>' : '') +
      '</svg>';
  }

  function hexLayer() {
    return '<svg class="hex" viewBox="0 0 100 116" preserveAspectRatio="none">' +
      '<path class="hex-inner" d="M50 7 L91 28.5 L91 87.5 L50 109 L9 87.5 L9 28.5 Z"/>' +
      '<path class="hex-edge" d="M50 1 L97 26 L97 90 L50 115 L3 90 L3 26 Z"/>' +
      '</svg>';
  }

  function fishLayer(n) {
    let html = '';
    for (let i = 0; i < n; i++) html += '<span class="fish">' + fishSVG(n) + '</span>';
    return '<div class="fish-layer' + (n === 2 ? ' two' : n > 2 ? ' many' : '') + '">' + html + '</div>';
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
      this.skins = this.options.skins || {};
      this.halo = this.options.halo !== false;
      this.effects = null;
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
      if (this.halo) {
        const halo = document.createElement('div');
        halo.className = 'board-halo';
        halo.setAttribute('aria-hidden', 'true');
        halo.innerHTML =
          '<div class="halo-ring">' + haloCompass() + '</div>' +
          '<span class="halo-label n">С</span>' +
          '<span class="halo-label e">В</span>' +
          '<span class="halo-label s">Ю</span>' +
          '<span class="halo-label w">З</span>';
        this.el.appendChild(halo);
      }
      this.effects = document.createElement('div');
      this.effects.className = 'fx-layer';
      this.el.appendChild(this.effects);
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
      el.dataset.fish = String(t.fish);
      el.style.setProperty('--delay', (Math.random() * .26).toFixed(2) + 's');
      el.innerHTML = '<div class="ice"></div>' + crackLayer(t) + hexLayer() + fishLayer(t.fish);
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
      const skin = this.skins[pen.player] || 'classic';
      el.innerHTML = '<div class="peng-body">' + penguinSVG(color, { seed: pen.id % 5, skin: skin }) + '</div>';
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

    fxCenter(key) {
      const el = this.tiles.get(key);
      if (!el) return null;
      return {
        x: parseFloat(el.style.left) + this.w / 2,
        y: parseFloat(el.style.top) + this.w * .57735
      };
    }

    fxParticles(pos, options) {
      if (!this.effects || !pos) return;
      options = options || {};
      const count = options.count || 10;
      const spread = options.spread || this.w * .4;
      const size = options.size || 3.2;
      const color = options.color || 'rgba(230,247,255,.9)';
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = spread * (.3 + Math.random() * .8);
        const dot = document.createElement('span');
        dot.className = 'fx-dot' + (options.ring && i < 1 ? ' fx-ring' : '');
        dot.style.left = pos.x + 'px';
        dot.style.top = pos.y + 'px';
        dot.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
        dot.style.setProperty('--dy', (Math.sin(angle) * dist - (options.up ? this.w * .18 : 0)).toFixed(1) + 'px');
        dot.style.setProperty('--c', color);
        dot.style.setProperty('--sz', (size * (.5 + Math.random() * .8)).toFixed(1) + 'px');
        dot.style.animationDelay = (i * 11) + 'ms';
        this.effects.appendChild(dot);
        setTimeout(function () { dot.remove(); }, 1050);
      }
    }

    snowPuff(key, big) {
      const pos = this.fxCenter(key);
      this.fxParticles(pos, {
        count: big ? 15 : 9,
        color: 'rgba(94, 162, 214, .95)',
        spread: this.w * (big ? .7 : .42),
        size: this.w * (big ? .13 : .09),
        up: true
      });
    }

    landPuff(key) {
      const pos = this.fxCenter(key);
      this.fxParticles(pos, {
        count: 8,
        color: 'rgba(78, 144, 200, .85)',
        spread: this.w * .32,
        size: this.w * .075
      });
    }

    collectBurst(key, fish) {
      const pos = this.fxCenter(key);
      if (!pos || !this.effects) return;
      const color = fish >= 3 ? 'rgba(205,155,255,.95)' : fish === 2 ? 'rgba(118,190,255,.95)' : 'rgba(255,207,126,.95)';
      this.fxParticles(pos, {
        count: 14 + fish * 4,
        color,
        spread: this.w * .44,
        size: this.w * .038,
        ring: true,
        up: true
      });
      for (let i = 0; i < fish + 1; i++) {
        const mote = document.createElement('span');
        mote.className = 'fx-fish';
        mote.innerHTML = fishSVG(fish);
        mote.style.left = (pos.x + (Math.random() * 2 - 1) * this.w * .3) + 'px';
        mote.style.top = (pos.y - this.w * .1) + 'px';
        mote.style.width = (this.w * .2).toFixed(1) + 'px';
        mote.style.animationDelay = (i * 70) + 'ms';
        this.effects.appendChild(mote);
        setTimeout(function () { mote.remove(); }, 1300);
      }
    }

    trail(fromKey, toKey) {
      const from = this.fxCenter(fromKey);
      const to = this.fxCenter(toKey);
      if (!from || !to || !this.effects) return;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      const line = document.createElement('span');
      line.className = 'fx-trail';
      line.style.left = from.x + 'px';
      line.style.top = from.y + 'px';
      line.style.width = len + 'px';
      line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
      this.effects.appendChild(line);
      setTimeout(function () { line.remove(); }, 820);
    }

    celebrate() {
      if (!this.effects) return;
      const fishColors = [1, 2, 3];
      for (let i = 0; i < 14; i++) {
        const mote = document.createElement('span');
        mote.className = 'fx-celebrate';
        mote.innerHTML = fishSVG(fishColors[i % 3]);
        mote.style.left = (Math.random() * 82 + 9) + '%';
        mote.style.top = '108%';
        mote.style.width = (this.w * .5).toFixed(1) + 'px';
        mote.style.animationDelay = (Math.random() * 900) + 'ms';
        mote.style.setProperty('--drift', (Math.random() * 160 - 80).toFixed(0) + 'px');
        mote.style.setProperty('--spin', (Math.random() * 20 - 10).toFixed(0) + 'deg');
        this.effects.appendChild(mote);
        setTimeout(function () { mote.remove(); }, 4300);
      }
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
    config: null,
    view: null,
    cardEls: [],
    setup: null,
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

  /* ---------- оформление / скины ---------- */

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return {
        boardSkin: BOARD_SKINS[data.boardSkin] ? data.boardSkin : 'arctic',
        humanSkin: SKINS.some(function (s) { return s.id === data.humanSkin; }) ? data.humanSkin : 'classic'
      };
    } catch (err) {
      return { boardSkin: 'arctic', humanSkin: 'classic' };
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        boardSkin: prefs.boardSkin || 'arctic',
        humanSkin: prefs.humanSkin || 'classic'
      }));
    } catch (err) { /* без сохранения */ }
  }

  function applyBoardSkin(skinId) {
    const skin = BOARD_SKINS[skinId] || BOARD_SKINS.arctic;
    const target = $('gameScreen');
    if (!target) return;
    target.dataset.boardSkin = skinId;
    target.style.setProperty('--ice-a', skin.a);
    target.style.setProperty('--ice-b', skin.b);
    target.style.setProperty('--ice-c', skin.c);
    target.style.setProperty('--ice-d', skin.d);
    target.style.setProperty('--ice-shade', skin.shade);
    target.style.setProperty('--ice-edge', skin.edge);
    target.style.setProperty('--board-glow', skin.glow);
    target.style.setProperty('--hole-a', skin.holeA);
    target.style.setProperty('--hole-b', skin.holeB);
    target.style.setProperty('--hole-c', skin.holeC);
  }

  function renderBoardFx(skinId) {
    const layer = $('boardFx');
    if (!layer) return;
    layer.innerHTML = '';
    const wrap = $('boardWrap');
    const height = wrap ? wrap.clientHeight : 640;
    const cls = skinId === 'night' ? 'fx-night' : skinId === 'lagoon' ? 'fx-lagoon' : skinId === 'sunset' ? 'fx-sunset' : 'fx-arctic';
    const count = 16;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'fx-skin ' + cls;
      dot.style.left = (Math.random() * 100).toFixed(2) + '%';
      dot.style.top = (Math.random() * 100).toFixed(2) + '%';
      dot.style.setProperty('--fall', (height * .95 + 60).toFixed(0) + 'px');
      dot.style.setProperty('--drift', (Math.random() * 96 - 48).toFixed(0) + 'px');
      dot.style.animationDuration = (skinId === 'night'
        ? (4 + Math.random() * 6).toFixed(1)
        : (12 + Math.random() * 16).toFixed(1)) + 's';
      dot.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      dot.style.opacity = (skinId === 'night' ? .3 + Math.random() * .5 : .18 + Math.random() * .35).toFixed(2);
      layer.appendChild(dot);
    }
  }

  function skinName(id) {
    const skin = SKINS.find(function (s) { return s.id === id; });
    return skin ? skin.name : SKINS[0].name;
  }

  function isHumanSeat(i) {
    return App.config && App.config.seats[i] && App.config.seats[i].type === 'human';
  }

  function seatName(i) {
    return App.config && App.config.seats[i] ? App.config.seats[i].name : 'Игрок';
  }

  function seatSkin(i) {
    return App.config && App.config.seats[i] ? App.config.seats[i].skin : 'classic';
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
        '<span class="lc-art">' + penguinSVG(color, { seed: id.length, skin: SKIN_BY_LEVEL[id] }) + '</span>' +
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
    const prefs = loadPrefs();
    const big = document.querySelector('.hero-penguin.p-human');
    const small = document.querySelector('.hero-penguin.p-bot');
    if (big) big.innerHTML = penguinSVG(HUMAN_COLOR, { skin: prefs.humanSkin });
    if (small) small.innerHTML = penguinSVG(LEVEL_COLOR.hunter, { skin: SKIN_BY_LEVEL.hunter });
    document.querySelectorAll('.hero-fish').forEach(function (el, i) {
      el.innerHTML = fishSVG(i + 1);
    });
  }

  function initRulesArt() {
    const penguinSkins = ['classic', 'explorer', 'diver'];
    let pi = 0;
    document.querySelectorAll('.mini-peng').forEach(function (el) {
      el.classList.add('with-svg');
      const skin = penguinSkins[pi % penguinSkins.length];
      pi++;
      el.innerHTML = penguinSVG(el.classList.contains('stuck') ? LEVEL_COLOR.hunter : HUMAN_COLOR, { skin: skin });
    });
    document.querySelectorAll('.mini-floe[data-fish]').forEach(function (el) {
      const n = Number(el.dataset.fish) || 1;
      let html = '';
      for (let i = 0; i < n; i++) html += '<span class="mini-fish">' + fishSVG(n) + '</span>';
      el.innerHTML = html;
    });
    document.querySelectorAll('.big-fish').forEach(function (el) {
      el.innerHTML = fishSVG(1);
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
    Sound.swoosh(true);
  }

  function closeRules() {
    if ($('rulesModal').classList.contains('open')) Sound.swoosh(false);
    $('rulesModal').classList.remove('open');
  }

  function closeResult() {
    $('resultModal').classList.remove('open');
  }

  function closeSetup() {
    const modal = $('setupModal');
    if (modal && modal.classList.contains('open')) Sound.swoosh(false);
    if (modal) modal.classList.remove('open');
  }

  /* ---------- настройка компании ---------- */

  function openSetup(count) {
    const prefs = loadPrefs();
    const n = Math.max(2, Math.min(4, count || 2));
    const seats = [];
    for (let i = 0; i < n; i++) {
      seats.push({
        type: 'human',
        level: 'hunter',
        skin: i === 0 ? prefs.humanSkin : SKINS[i % SKINS.length].id
      });
    }
    App.setup = { numPlayers: n, boardSkin: prefs.boardSkin, seats };

    const countWrap = $('setupCounts');
    countWrap.querySelectorAll('button').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.count) === n);
    });

    const select = $('setupBoardSkin');
    select.innerHTML = BOARD_SKIN_ORDER.map(function (id) {
      return '<option value="' + id + '">' + BOARD_SKINS[id].name + '</option>';
    }).join('');
    select.value = prefs.boardSkin;

    updateSetupPreview();
    renderSetupRows();
    $('setupModal').classList.add('open');
    Sound.swoosh(true);
  }

  function updateSetupPreview() {
    const skin = BOARD_SKINS[App.setup.boardSkin] || BOARD_SKINS.arctic;
    const el = $('setupBoardPreview');
    if (!el) return;
    el.style.setProperty('--ice-a', skin.a);
    el.style.setProperty('--ice-b', skin.b);
    el.style.setProperty('--ice-c', skin.c);
    el.style.setProperty('--ice-d', skin.d);
  }

  function setupSeatDraft() {
    if (!App.setup) return [];
    const seats = [];
    let humans = 0;
    const bots = {};
    App.setup.seats.forEach(function (seat) {
      if (seat.type === 'bot') bots[seat.level] = (bots[seat.level] || 0) + 1;
    });
    const seen = {};
    let humanNo = 0;
    App.setup.seats.forEach(function (seat, i) {
      let name;
      if (seat.type === 'human') {
        humanNo++;
        name = App.setup.seats.filter(function (s) { return s.type === 'human'; }).length > 1
          ? 'Игрок ' + humanNo
          : 'Вы';
      } else {
        seen[seat.level] = (seen[seat.level] || 0) + 1;
        name = AI.LEVELS[seat.level].name;
        if ((bots[seat.level] || 0) > 1 && seen[seat.level] > 1) {
          name += ' ' + ['II', 'III', 'IV'][seen[seat.level] - 2];
        }
      }
      seats.push({ name, color: PLAYER_COLORS[i], seat });
    });
    return seats;
  }

  function renderSetupRows() {
    if (!App.setup) return;
    const wrap = $('setupSeats');
    wrap.innerHTML = '';
    const drafts = setupSeatDraft();

    drafts.forEach(function (draft, i) {
      const seat = draft.seat;
      const row = document.createElement('div');
      row.className = 'seat-row';
      row.style.setProperty('--pc', draft.color);
      row.dataset.seat = String(i);

      const skinOptions = SKINS.map(function (skin) {
        return '<option value="' + skin.id + '"' + (seat.skin === skin.id ? ' selected' : '') + '>' + skin.name + '</option>';
      }).join('');
      const levelOptions = LEVEL_ORDER.map(function (id) {
        return '<option value="' + id + '"' + (seat.level === id ? ' selected' : '') + '>' + AI.LEVELS[id].name + '</option>';
      }).join('');

      row.innerHTML =
        '<span class="seat-dot"></span>' +
        '<div class="seat-preview">' + penguinSVG(draft.color, { skin: seat.skin, seed: i + 1 }) + '</div>' +
        '<div class="seat-info">' +
          '<span class="seat-name">' + draft.name + '</span>' +
          '<span class="seat-meta">' + (seat.type === 'bot' ? 'бот · ' + AI.LEVELS[seat.level].name : 'человек · играет с этого устройства') + '</span>' +
        '</div>' +
        '<div class="seat-controls">' +
          '<label class="seat-control"><span>Тип</span>' +
            '<select data-role>' +
              '<option value="human"' + (seat.type === 'human' ? ' selected' : '') + '>Человек</option>' +
              '<option value="bot"' + (seat.type === 'bot' ? ' selected' : '') + '>Бот</option>' +
            '</select>' +
          '</label>' +
          '<label class="seat-control seat-level' + (seat.type === 'human' ? ' hidden' : '') + '"><span>Уровень</span>' +
            '<select data-level>' + levelOptions + '</select>' +
          '</label>' +
          '<label class="seat-control"><span>Скин</span>' +
            '<select data-skin>' + skinOptions + '</select>' +
          '</label>' +
        '</div>';

      row.querySelector('[data-role]').addEventListener('change', function (e) {
        seat.type = e.target.value === 'bot' ? 'bot' : 'human';
        if (seat.type === 'bot' && !seat.level) seat.level = 'hunter';
        renderSetupRows();
      });
      row.querySelector('[data-level]').addEventListener('change', function (e) {
        seat.level = e.target.value;
        renderSetupRows();
      });
      row.querySelector('[data-skin]').addEventListener('change', function (e) {
        seat.skin = e.target.value;
        renderSetupRows();
      });
      wrap.appendChild(row);
    });

    const humans = App.setup.seats.filter(function (s) { return s.type === 'human'; }).length;
    const bots = App.setup.numPlayers - humans;
    const note = $('setupNote');
    if (humans === 0) {
      note.textContent = 'Все места занимают боты. Партия пройдёт сама — можно просто смотреть и выбирать скины.';
    } else if (bots === 0) {
      note.textContent = 'Все ' + humans + ' места — люди за одним устройством. Передавайте управление по очереди.';
    } else {
      const humanWord = plural(humans, 'человек', 'человека', 'человек');
      const botWord = plural(bots, 'бот', 'бота', 'ботов');
      note.textContent = humans + ' ' + humanWord + ' и ' + bots + ' ' + botWord +
        ' за одним устройством. Боты играют сами, люди ходят по очереди.';
    }
    $('setupStart').textContent = humans === 0 ? 'Смотреть партию' : 'Начать партию';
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

  function buildPlayerCards() {
    const wrap = $('players');
    if (!wrap) return;
    wrap.innerHTML = '';
    App.cardEls = [];
    const n = App.config.numPlayers;
    wrap.classList.remove('n3', 'n4');
    if (n === 3) wrap.classList.add('n3');
    if (n === 4) wrap.classList.add('n4');

    for (let i = 0; i < n; i++) {
      const seat = App.config.seats[i];
      const card = document.createElement('div');
      card.className = 'player-card' + (seat.type === 'bot' ? ' is-bot' : '');
      card.dataset.player = String(i);
      card.style.setProperty('--pc', seat.color);
      card.innerHTML =
        '<div class="pc-head">' +
          '<div class="pc-avatar">' + penguinSVG(seat.color, { skin: seat.skin, seed: i + 1 }) + '</div>' +
          '<div class="pc-who">' +
            '<span class="pc-name">' + seat.name + '</span>' +
            '<span class="pc-state"></span>' +
          '</div>' +
          '<div class="pc-badge"></div>' +
        '</div>' +
        '<div class="pc-score">' +
          '<span class="fish-count">0</span>' +
          '<span class="fish-label">рыб</span>' +
        '</div>' +
        '<div class="pc-under">' +
          '<span class="pc-tiles">0 льдин</span>' +
          '<span class="pc-dot" aria-hidden="true"></span>' +
        '</div>';
      wrap.appendChild(card);
      App.cardEls.push(card);
    }
  }

  function seatStateText(player) {
    const s = App.game;
    if (s.phase === 'over') return 'партия окончена';
    if (s.eliminated[player]) return 'застряли';
    const human = isHumanSeat(player);
    if (s.turn === player) {
      if (s.phase === 'place') return 'ставит пингвина';
      if (!human && App.thinking) return 'думает<span class="think-dots"><i></i><i></i><i></i></span>';
      return human ? 'ваш ход' : 'ходит';
    }
    return human ? 'ждёт вас' : 'ждёт';
  }

  function updatePanels(animate) {
    const s = App.game;
    if (!s || !App.config) return;
    const n = s.numPlayers;
    const active = s.phase === 'over' ? -1 : s.turn;

    for (let i = 0; i < n; i++) {
      const card = App.cardEls[i];
      if (!card) continue;
      const fishEl = card.querySelector('.fish-count');
      const labelEl = card.querySelector('.fish-label');
      setCount(fishEl, s.scores[i], animate);
      if (labelEl) labelEl.textContent = fishWord(s.scores[i]);
      const tilesEl = card.querySelector('.pc-tiles');
      if (tilesEl) tilesEl.textContent = s.tilesWon[i] + ' ' + floeWord(s.tilesWon[i]);
      card.classList.toggle('active', active === i);
      card.classList.toggle('out', s.eliminated[i] && s.phase !== 'over');
      if (active === i) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
      const stateEl = card.querySelector('.pc-state');
      if (stateEl) stateEl.innerHTML = seatStateText(i);
      const badge = card.querySelector('.pc-badge');
      if (badge) badge.textContent = active === i ? 'ход' : '';
    }

    const tipText = $('tipText');
    if (tipText) {
      let total = 0;
      for (let i = 0; i < n; i++) total += s.tilesWon[i];
      tipText.textContent = TIPS[total % TIPS.length];
    }

    const chip = $('levelChip');
    if (chip) {
      if (App.config.statsLevel) {
        const level = AI.LEVELS[App.config.statsLevel];
        chip.textContent = 'Соперник: ' + level.name;
        chip.style.setProperty('--chip', LEVEL_COLOR[App.config.statsLevel]);
      } else {
        chip.textContent = 'Компания: ' + n + ' · ' + BOARD_SKINS[App.config.boardSkin].name;
        chip.style.setProperty('--chip', 'var(--gold)');
      }
    }

    const game = $('gameScreen');
    if (game) game.dataset.turn = String(active);
    updateHint();
  }

  function updateHint() {
    const s = App.game;
    if (!s || !App.config) return;
    const hint = $('hintText');
    const tip = $('hintTip');
    if (s.phase === 'over') {
      hint.textContent = 'Партия окончена — считаем улов';
      tip.textContent = 'ещё партию?';
      return;
    }

    const humanSeats = App.config.seats.filter(function (seat) { return seat.type === 'human'; });
    const botsAlive = App.config.seats.some(function (seat, i) {
      return seat.type === 'bot' && !s.eliminated[i];
    });
    const humansAlive = App.config.seats.some(function (seat, i) {
      return seat.type === 'human' && !s.eliminated[i];
    });

    if (!humanSeats.length) {
      hint.textContent = 'Все места занимают боты — партия идёт сама';
      tip.textContent = 'можно просто смотреть';
      return;
    }
    if (!humansAlive && botsAlive) {
      hint.textContent = 'Все люди застряли — боты доигрывают партию';
      tip.textContent = 'или начните заново';
      return;
    }
    if (!botsAlive && humansAlive && App.config.seats.some(function (seat) { return seat.type === 'bot'; })) {
      hint.textContent = 'Боты застряли — собирайте остатки улова';
      tip.textContent = 'партия почти ваша';
      return;
    }

    const active = s.turn;
    const name = seatName(active);
    const multipleHumans = humanSeats.length > 1;
    const lead = multipleHumans && isHumanSeat(active) ? name + ', ' : '';
    const say = function (text) {
      return lead ? lead + text : text.charAt(0).toUpperCase() + text.slice(1);
    };
    if (s.phase === 'place') {
      if (isHumanSeat(active)) {
        hint.textContent = say('поставьте пингвина на льдину с одной рыбой');
        tip.textContent = 'клик по подсвеченной льдине';
      } else {
        hint.textContent = name + ' расставляет пингвинов';
        tip.textContent = 'у каждого — ' + s.penguinsPerPlayer;
      }
      return;
    }
    if (isHumanSeat(active)) {
      if (App.selectedId) {
        hint.textContent = say('пингвин готов плыть — выберите льдину');
        tip.textContent = 'льдина, с которой он стартует, уйдёт в улов';
      } else {
        hint.textContent = say('выберите пингвина, затем льдину');
        tip.textContent = 'клик по пингвину → льдина';
      }
    } else {
      hint.textContent = App.thinking ? name + ' ищет рыбное место…' : name + ' готовит ход…';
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

  function panFor(r, c2) {
    return Math.max(-.55, Math.min(.55, ((c2 / 14) - .5) * 1.1));
  }

  function noteFor(r, c2) {
    return Math.abs((r * 3 + c2) % 5);
  }

  function stepsBetween(from, to) {
    return Math.max(Math.abs(to.r - from.r), Math.abs(to.c2 - from.c2) / 2);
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

  function makeQuickConfig(levelKey) {
    const prefs = loadPrefs();
    return {
      numPlayers: 2,
      boardSkin: prefs.boardSkin,
      statsLevel: levelKey,
      seats: [
        { type: 'human', level: null, skin: prefs.humanSkin, name: null },
        { type: 'bot', level: levelKey, skin: SKIN_BY_LEVEL[levelKey] || 'explorer', name: null }
      ]
    };
  }

  function normalizeConfig(config) {
    const n = Engine.clampPlayers(config.numPlayers || (config.seats ? config.seats.length : 2));
    const sourceSeats = config.seats || [];
    const seats = [];
    for (let i = 0; i < n; i++) {
      const src = sourceSeats[i] || {};
      seats.push({
        type: src.type === 'bot' ? 'bot' : 'human',
        level: src.type === 'bot' ? (AI.LEVELS[src.level] ? src.level : 'hunter') : null,
        skin: src.skin || null,
        name: null,
        color: null
      });
    }

    const humanCount = seats.filter(function (s) { return s.type === 'human'; }).length;
    const botTotals = {};
    seats.forEach(function (seat) {
      if (seat.type === 'bot') botTotals[seat.level] = (botTotals[seat.level] || 0) + 1;
    });
    const botSeen = {};
    let humanNo = 0;
    const roman = ['', ' II', ' III', ' IV'];

    seats.forEach(function (seat, i) {
      if (seat.type === 'human') {
        humanNo++;
        seat.name = humanCount > 1 ? 'Игрок ' + humanNo : 'Вы';
        seat.color = config.statsLevel
          ? HUMAN_COLOR
          : PLAYER_COLORS[i];
        if (!SKINS.some(function (s) { return s.id === seat.skin; })) {
          seat.skin = loadPrefs().humanSkin;
        }
      } else {
        seat.name = AI.LEVELS[seat.level].name;
        const total = botTotals[seat.level] || 1;
        botSeen[seat.level] = (botSeen[seat.level] || 0) + 1;
        if (total > 1 && botSeen[seat.level] > 1) {
          seat.name += ' ' + ['II', 'III', 'IV'][botSeen[seat.level] - 2];
        }
        seat.color = config.statsLevel && i === 1
          ? LEVEL_COLOR[seat.level]
          : PLAYER_COLORS[i];
        if (!SKINS.some(function (s) { return s.id === seat.skin; })) {
          seat.skin = SKIN_BY_LEVEL[seat.level] || 'explorer';
        }
      }
    });

    return {
      numPlayers: n,
      seats: seats,
      boardSkin: BOARD_SKINS[config.boardSkin] ? config.boardSkin : loadPrefs().boardSkin,
      statsLevel: config.statsLevel || null
    };
  }

  function afterTurnStart() {
    const s = App.game;
    if (!s || s.phase === 'over') return;
    if (isHumanSeat(s.turn)) {
      App.locked = false;
      refreshInteractions();
    } else {
      scheduleBot(420);
    }
  }

  function startGame(levelKey) {
    levelKey = levelKey || App.levelKey || 'hunter';
    App.levelKey = levelKey;
    startConfiguredGame(makeQuickConfig(levelKey));
  }

  function startConfiguredGame(rawConfig) {
    const config = normalizeConfig(rawConfig);
    App.config = config;
    if (config.statsLevel) App.levelKey = config.statsLevel;

    const prefs = loadPrefs();
    prefs.boardSkin = config.boardSkin;
    const humanSeat = config.seats.find(function (seat) { return seat.type === 'human'; });
    if (humanSeat) prefs.humanSkin = humanSeat.skin;
    savePrefs(prefs);

    clearTimers();
    closeResult();
    closeRules();
    closeSetup();

    const state = Engine.createGame({ numPlayers: config.numPlayers });
    App.game = state;
    App.selectedId = null;
    App.thinking = false;
    App.locked = false;
    App.resultCounted = false;
    App.botTimer = null;
    $('toastZone').innerHTML = '';

    applyBoardSkin(config.boardSkin);

    showScreen('game');
    buildPlayerCards();
    renderBoardFx(config.boardSkin);

    const colors = {};
    const skins = {};
    config.seats.forEach(function (seat, i) {
      colors[i] = seat.color;
      skins[i] = seat.skin;
    });

    App.view = new BoardView($('board'), {
      colors: colors,
      skins: skins,
      halo: true,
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
      afterTurnStart();
    }, 560);
    later(function () {
      if (App.game !== state) return;
      App.view.layout();
    }, 30);
  }

  function stopGame() {
    clearTimers();
    App.game = null;
    App.config = null;
    App.selectedId = null;
    App.thinking = false;
    App.locked = false;
    App.botTimer = null;
    App.view = null;
    App.cardEls = [];
    $('players').innerHTML = '';
    $('board').innerHTML = '';
    $('toastZone').innerHTML = '';
    $('boardFx').innerHTML = '';
    closeResult();
    closeRules();
    closeSetup();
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
      if (App.config.statsLevel && s.numPlayers === 2) {
        updateResultStats(App.config.statsLevel, s.winner === 0 ? 0 : null);
      }
      const humanWon = s.winners.length === 1 && isHumanSeat(s.winners[0]);
      if (App.view && s.winners.length === 1 && isHumanSeat(s.winners[0])) {
        App.view.celebrate();
      }
      if (s.winners.length > 1) Sound.draw();
      else if (humanWon) Sound.win();
      else Sound.lose();
    }
    later(function () {
      if (App.game !== s) return;
      showResult();
    }, 780);
  }

  function placeOf(s, player) {
    let place = 1;
    for (let i = 0; i < s.numPlayers; i++) {
      if (i === player) continue;
      if (s.scores[i] > s.scores[player]) place++;
      else if (s.scores[i] === s.scores[player] && s.tilesWon[i] > s.tilesWon[player]) place++;
    }
    return place;
  }

  function showResult() {
    const s = App.game;
    if (!s || !App.config) return;
    const winners = s.winners;
    const single = winners.length === 1 ? winners[0] : null;
    const winnerSeat = single == null ? null : App.config.seats[single];
    const humanSeatsCount = App.config.seats.filter(function (seat) { return seat.type === 'human'; }).length;
    const card = $('resultCard');
    const medal = $('resultMedal');
    const title = $('resultTitle');
    const sub = $('resultSub');
    const humanWon = single != null && winnerSeat.type === 'human';

    card.classList.toggle('win', humanWon || humanSeatsCount === 0);
    if (winners.length > 1) {
      medal.textContent = '≈';
      medal.classList.remove('lose');
      title.textContent = 'Ничья';
      sub.textContent = 'Рыба и льдины разделились между ' +
        winners.map(function (p) { return App.config.seats[p].name; }).join(' и ') + '.';
    } else if (humanSeatsCount === 0) {
      medal.textContent = '✦';
      medal.classList.remove('lose');
      title.textContent = 'Победа: ' + winnerSeat.name;
      sub.textContent = 'Лучший улов — ' + s.scores[single] + ' ' + fishWord(s.scores[single]) + '.';
    } else if (humanWon) {
      medal.textContent = '✦';
      medal.classList.remove('lose');
      title.textContent = humanSeatsCount > 1 ? 'Победа: ' + winnerSeat.name : 'Победа!';
      sub.textContent = humanSeatsCount > 1
        ? winnerSeat.name + ' собрал ' + s.scores[single] + ' ' + fishWord(s.scores[single]) + ' — лучший улов.'
        : 'Вы собрали ' + s.scores[single] + ' ' + fishWord(s.scores[single]) + ' — больше всех.';
    } else {
      medal.textContent = '❄';
      medal.classList.add('lose');
      title.textContent = 'В этот раз не повезло';
      sub.textContent = 'Больше всех собрал «' + winnerSeat.name + '» — ' +
        s.scores[single] + ' ' + fishWord(s.scores[single]) + '.';
    }

    const scoresEl = $('resultScores');
    scoresEl.innerHTML = '';
    const order = [];
    for (let i = 0; i < s.numPlayers; i++) order.push(i);
    order.sort(function (a, b) {
      return s.scores[b] - s.scores[a] || s.tilesWon[b] - s.tilesWon[a];
    });
    order.forEach(function (player) {
      const seat = App.config.seats[player];
      const row = document.createElement('div');
      row.className = 'rs-row' + (winners.indexOf(player) !== -1 ? ' win' : '');
      row.style.setProperty('--pc', seat.color);
      row.innerHTML =
        '<div class="rs-top">' +
          '<span class="rs-avatar">' + penguinSVG(seat.color, { skin: seat.skin, seed: player + 1 }) + '</span>' +
          '<span class="rs-dot"></span>' +
          '<span class="rs-name">' + seat.name + '</span>' +
          '<span class="rs-place">' + placeOf(s, player) + ' место</span>' +
        '</div>' +
        '<div class="rs-main">' +
          '<strong>' + s.scores[player] + '</strong>' +
          '<span class="rs-unit">' + fishWord(s.scores[player]) + '</span>' +
        '</div>' +
        '<small>' + s.tilesWon[player] + ' ' + floeWord(s.tilesWon[player]) + '</small>';
      scoresEl.appendChild(row);
    });

    $('resultModal').classList.add('open');
  }

  /* ---------- взаимодействие ---------- */

  function canHumanAct() {
    const s = App.game;
    return s && App.config && s.phase !== 'over' && isHumanSeat(s.turn) && !App.thinking && !App.locked;
  }

  function refreshInteractions() {
    if (!App.game || !App.view || !App.config) return;
    App.view.clearMarks();
    const s = App.game;
    if (s.phase === 'over') return;
    if (App.locked || App.thinking || !isHumanSeat(s.turn)) return;

    const humanCount = App.config.seats.filter(function (seat) { return seat.type === 'human'; }).length;
    const lead = humanCount > 1 ? seatName(s.turn) + ': ' : '';
    const say = function (text) {
      return lead ? lead + text : text.charAt(0).toUpperCase() + text.slice(1);
    };

    if (s.phase === 'place') {
      App.view.markPlaceable(s);
      setHint(say('поставьте пингвина на льдину с одной рыбой'), 'клик по подсвеченной льдине');
      return;
    }

    if (App.selectedId) {
      const pen = s.penguins.find(function (p) { return p.id === App.selectedId; });
      if (!pen || pen.player !== s.turn) {
        App.selectedId = null;
      } else {
        const moves = Engine.movesForPenguin(s, pen.id);
        App.view.selectPenguin(pen);
        App.view.markMoves(pen.id, moves);
        setHint(say('куда плыть? Соберёте ' + labelFish(moves.length ? moves[0].gain : 0)), 'клик по подсвеченной льдине');
      }
    } else {
      setHint(say('выберите пингвина, затем льдину'), 'клик по пингвину → льдина');
    }
  }

  function occupantMessage(occupant) {
    const name = seatName(occupant.player);
    if (App.config.seats[occupant.player].type === 'bot') {
      return 'Это пингвин «' + name + '». Им управляет бот.';
    }
    return 'Сейчас ходит ' + name + ' — это не ваш пингвин.';
  }

  function handleTile(r, c2) {
    const s = App.game;
    if (!s || !canHumanAct()) return;
    const key = Engine.key(r, c2);
    const t = s.tiles[key];

    if (s.phase === 'place') {
      if (!t || t.fish !== 1) {
        Sound.deny();
        toast('Для старта нужна льдина с одной рыбой', 'bad');
        return;
      }
      if (Engine.penguinAt(s, r, c2)) return;
      if (Engine.placePenguin(s, r, c2)) {
        Sound.place(panFor(r, c2));
        const pen = s.penguins[s.penguins.length - 1];
        App.view.addPenguin(pen, true);
        App.view.snowPuff(key, true);
        updatePanels(true);
        App.view.clearMarks();
        if (s.phase === 'move') {
          setHint('Пингвины на льду — можно плыть', 'ваш ход');
        }
        if (!isHumanSeat(s.turn)) {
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
      if (occupant && occupant.player === s.turn) {
        selectPenguin(occupant.id);
      } else if (occupant) {
        toast(occupantMessage(occupant), 'bad');
      }
      return;
    }

    const moves = Engine.movesForPenguin(s, App.selectedId);
    const target = moves.find(function (m) { return m.to.r === r && m.to.c2 === c2; });
    if (!target) {
      if (occupant && occupant.player === s.turn) {
        selectPenguin(occupant.id);
        return;
      }
      Sound.deny();
      setHint('Туда не доплыть: путь закрыт', 'выберите другую льдину');
      return;
    }
    doMove(target);
  }

  function handlePenguin(pen) {
    const s = App.game;
    if (!s || !canHumanAct()) return;
    if (pen.player !== s.turn) {
      toast(occupantMessage(pen), 'bad');
      return;
    }
    if (s.phase !== 'move') return;
    selectPenguin(pen.id);
  }

  function selectPenguin(id) {
    const s = App.game;
    if (!s || s.phase !== 'move' || !canHumanAct()) return;
    const pen = s.penguins.find(function (p) { return p.id === id; });
    if (!pen || pen.player !== s.turn) return;
    const moves = Engine.movesForPenguin(s, id);
    if (!moves.length) {
      Sound.deny();
      toast('Этот пингвин застрял — скоро заберёт свою льдину', 'bad');
      return;
    }
    Sound.select(panFor(pen.r, pen.c2));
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
    Sound.move(stepsBetween(ev.from, ev.to), panFor(ev.from.r, ev.from.c2));

    const movedEl = App.view.pens.get(ev.penguinId);
    App.view.movePenguin(ev.penguinId, ev.from, ev.to);
    if (movedEl) movedEl.classList.add('moving');

    const fromKey = Engine.key(ev.from.r, ev.from.c2);
    const toKey = Engine.key(ev.to.r, ev.to.c2);
    App.view.trail(fromKey, toKey);
    App.view.snowPuff(fromKey);
    App.view.landPuff(toKey);
    App.view.sinkTile(fromKey);
    App.view.floatGain(fromKey, ev.fish);
    setTimeout(function () {
      Sound.collect(ev.fish, panFor(ev.from.r, ev.from.c2), noteFor(ev.from.r, ev.from.c2));
      App.view.collectBurst(fromKey, ev.fish);
    }, 170);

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
      } else if (!isHumanSeat(s.turn)) {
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
    Sound.elimination(ev.from ? panFor(ev.from.r, ev.from.c2) : 0);

    let total = 0;
    ev.eliminated.forEach(function (group) {
      const fish = group.tiles.reduce(function (a, t) { return a + t.fish; }, 0);
      total += fish;
      if (fish <= 0) return;
      const seat = App.config.seats[group.player];
      const name = seat ? seat.name : 'Пингвин';
      if (seat && seat.type === 'human' && name === 'Вы') {
        toast('Ваши пингвины застряли: +' + fish + ' ' + fishAcc(fish) + ' в улов', 'good');
      } else if (seat && seat.type === 'human') {
        toast(name + ' застрял: +' + fish + ' ' + fishAcc(fish) + ' в улов', 'good');
      } else {
        toast('«' + name + '» застрял: +' + fish + ' ' + fishAcc(fish) + ' в улов', 'bad');
      }
    });
    if (s.phase === 'over' && total > 0) {
      toast('На льду не осталось пингвинов — партия окончена', '');
    }
  }

  function proceedTurn(s, delay) {
    if (!s || App.game !== s) return;
    if (s.phase === 'over') {
      finishGame();
      return;
    }
    if (!isHumanSeat(s.turn)) {
      scheduleBot(delay == null ? 420 : delay);
    } else {
      App.locked = false;
      refreshInteractions();
    }
  }

  function scheduleBot(delay) {
    const s = App.game;
    if (!s || s.phase === 'over' || isHumanSeat(s.turn)) return;
    if (App.botTimer) return;
    const levelId = App.config.seats[s.turn].level || 'hunter';
    App.thinking = true;
    App.locked = true;
    updatePanels(false);
    const wait = delay == null ? 420 + Math.random() * 320 : delay;
    App.botTimer = later(function () {
      App.botTimer = null;
      if (App.game !== s || s.phase === 'over' || isHumanSeat(s.turn)) {
        App.thinking = false;
        updatePanels(false);
        return;
      }

      if (s.phase === 'place') {
        const cell = AI.choosePlacement(s, levelId);
        App.thinking = false;
        if (cell && Engine.placePenguin(s, cell.r, cell.c2)) {
          Sound.place(panFor(cell.r, cell.c2));
          const pen = s.penguins[s.penguins.length - 1];
          App.view.addPenguin(pen, true);
          App.view.snowPuff(Engine.key(cell.r, cell.c2), true);
        }
        updatePanels(true);
        later(function () { proceedTurn(s, 500); }, 320);
        return;
      }

      const move = AI.chooseMove(s, levelId);
      App.thinking = false;
      if (!move) {
        App.locked = false;
        updatePanels(false);
        proceedTurn(s, 400);
        return;
      }
      const ev = Engine.applyMove(s, move.penguinId, move.to);
      if (!ev) {
        App.locked = false;
        updatePanels(false);
        proceedTurn(s, 400);
        return;
      }

      App.view.movePenguin(ev.penguinId, ev.from, ev.to);
      const fromKey = Engine.key(ev.from.r, ev.from.c2);
      const toKey = Engine.key(ev.to.r, ev.to.c2);
      App.view.trail(fromKey, toKey);
      App.view.snowPuff(fromKey);
      App.view.landPuff(toKey);
      App.view.sinkTile(fromKey);
      App.view.floatGain(fromKey, ev.fish);
      Sound.move(stepsBetween(ev.from, ev.to), panFor(ev.from.r, ev.from.c2));
      setTimeout(function () {
        Sound.collect(ev.fish, panFor(ev.from.r, ev.from.c2), noteFor(ev.from.r, ev.from.c2));
        App.view.collectBurst(fromKey, ev.fish);
      }, 180);
      updatePanels(true);
      handleEliminated(ev);
      App.locked = true;

      const dur = Math.min(820, 220 + Math.max(Math.abs(ev.to.r - ev.from.r), Math.abs(ev.to.c2 - ev.from.c2) / 2) * 92);

      later(function () {
        if (App.game !== s) return;
        proceedTurn(s, 450);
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
      if (App.config) startConfiguredGame(App.config);
      else startGame(App.levelKey);
    });

    document.querySelectorAll('.party-card').forEach(function (card) {
      card.addEventListener('click', function () {
        openSetup(Number(card.dataset.count));
      });
    });

    $('setupClose').addEventListener('click', closeSetup);
    $('setupCounts').querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const n = Number(btn.dataset.count);
        if (!App.setup) return;
        while (App.setup.seats.length < n) {
          App.setup.seats.push({
            type: 'human',
            level: 'hunter',
            skin: SKINS[App.setup.seats.length % SKINS.length].id
          });
        }
        App.setup.seats.length = n;
        App.setup.numPlayers = n;
        $('setupCounts').querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('active', Number(b.dataset.count) === n);
        });
        renderSetupRows();
      });
    });
    $('setupBoardSkin').addEventListener('change', function (e) {
      if (!App.setup) return;
      App.setup.boardSkin = e.target.value;
      updateSetupPreview();
    });
    $('setupStart').addEventListener('click', function () {
      if (!App.setup) return;
      const config = {
        numPlayers: App.setup.numPlayers,
        boardSkin: App.setup.boardSkin,
        seats: App.setup.seats.map(function (seat) {
          return { type: seat.type, level: seat.level, skin: seat.skin };
        })
      };
      closeSetup();
      startConfiguredGame(config);
    });

    $('soundBtn').addEventListener('click', function () {
      Sound.setEnabled(!Sound.enabled);
      updateSoundButton();
    });

    $('againBtn').addEventListener('click', function () {
      closeResult();
      if (App.config) startConfiguredGame(App.config);
      else startGame(App.levelKey);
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
        closeSetup();
      }
    });

    document.addEventListener('pointerdown', function () {
      if (Sound.enabled) Sound.wake();
    }, { once: true });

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
