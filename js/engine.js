/* "Эй! Это моя рыба!" — игровой движок
 * Поле: 8 рядов гексов, ряды чередуются 7/8 льдин (60 всего).
 * Ход: по одной из 6 линий гексагональной сетки, на любое расстояние,
 * нельзя проходить через дыры и пингвинов. Льдина, с которой ушёл
 * пингвин, уходит в улов игрока.
 */
(function (global) {
  'use strict';

  const ROWS = 8;
  const NUM_PLAYERS = 2;
  const PENGUINS_PER_PLAYER = 4;

  // Шаги в «двойных» координатах: x = c2 / 2, y = r * sqrt(3)/2.
  const DIRS = [
    [0, 2],    // восток
    [0, -2],   // запад
    [-1, 1],   // северо-восток
    [-1, -1],  // северо-запад
    [1, 1],    // юго-восток
    [1, -1]    // юго-запад
  ];

  function rowLen(r) {
    return r % 2 === 0 ? 7 : 8;
  }

  function isValidCell(r, c2) {
    if (r < 0 || r >= ROWS) return false;
    if (r % 2 === 0) return c2 >= 1 && c2 <= 13 && c2 % 2 === 1;
    return c2 >= 0 && c2 <= 14 && c2 % 2 === 0;
  }

  function key(r, c2) {
    return r + ':' + c2;
  }

  function shuffle(list, rng) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }

  function buildDeck() {
    const deck = [];
    for (let i = 0; i < 30; i++) deck.push(1);
    for (let i = 0; i < 20; i++) deck.push(2);
    for (let i = 0; i < 10; i++) deck.push(3);
    return deck;
  }

  function createGame(options) {
    options = options || {};
    const rng = options.rng || Math.random;
    const deck = shuffle(buildDeck(), rng);
    const tiles = {};
    let n = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c2 = 0; c2 <= 14; c2++) {
        if (!isValidCell(r, c2)) continue;
        tiles[key(r, c2)] = { r: r, c2: c2, fish: deck[n++] };
      }
    }
    const state = {
      tiles: tiles,
      penguins: [],
      scores: [0, 0],
      tilesWon: [0, 0],
      turn: 0,
      starter: 0,
      phase: 'place', // place -> move -> over
      placementsLeft: [PENGUINS_PER_PLAYER, PENGUINS_PER_PLAYER],
      played: [PENGUINS_PER_PLAYER, PENGUINS_PER_PLAYER],
      eliminated: [false, false],
      numPlayers: NUM_PLAYERS,
      nextPenguinId: 1,
      winner: null,
      lastEvent: null
    };
    return state;
  }

  function createCustom(layout) {
    const tiles = {};
    (layout.tiles || []).forEach(function (t) {
      tiles[key(t.r, t.c2)] = { r: t.r, c2: t.c2, fish: t.fish };
    });
    const penguins = (layout.penguins || []).map(function (p, i) {
      return { id: i + 1, player: p.player, r: p.r, c2: p.c2 };
    });
    return {
      tiles: tiles,
      penguins: penguins,
      scores: [0, 0],
      tilesWon: [0, 0],
      turn: layout.turn || 0,
      starter: layout.turn || 0,
      phase: layout.phase || 'move',
      placementsLeft: (layout.placementsLeft || [0, 0]).slice(),
      played: [PENGUINS_PER_PLAYER, PENGUINS_PER_PLAYER],
      eliminated: [false, false],
      numPlayers: NUM_PLAYERS,
      nextPenguinId: penguins.length + 1,
      winner: null,
      lastEvent: null
    };
  }

  function tileAt(state, r, c2) {
    return state.tiles[key(r, c2)] || null;
  }

  function penguinAt(state, r, c2) {
    for (let i = 0; i < state.penguins.length; i++) {
      const p = state.penguins[i];
      if (p.r === r && p.c2 === c2) return p;
    }
    return null;
  }

  function hasPenguins(state, player) {
    for (let i = 0; i < state.penguins.length; i++) {
      if (state.penguins[i].player === player) return true;
    }
    return false;
  }

  function penguinsOf(state, player) {
    return state.penguins.filter(function (p) { return p.player === player; });
  }

  /** Все ходы игрока: пингвин скользит по прямой до любой свободной льдины. */
  function legalMovesFor(state, player) {
    const moves = [];
    for (let i = 0; i < state.penguins.length; i++) {
      const pen = state.penguins[i];
      if (pen.player !== player) continue;
      const startTile = state.tiles[key(pen.r, pen.c2)];
      if (!startTile) continue;
      for (let d = 0; d < DIRS.length; d++) {
        const dr = DIRS[d][0];
        const dc = DIRS[d][1];
        let r = pen.r;
        let c2 = pen.c2;
        for (;;) {
          r += dr;
          c2 += dc;
          if (!isValidCell(r, c2)) break;
          const t = state.tiles[key(r, c2)];
          if (!t) break;                       // дыра — дальше нельзя
          if (penguinAt(state, r, c2)) break;  // пингвин — дальше нельзя
          moves.push({
            penguinId: pen.id,
            player: player,
            from: { r: pen.r, c2: pen.c2 },
            to: { r: r, c2: c2 },
            dir: d,
            gain: startTile.fish
          });
        }
      }
    }
    return moves;
  }

  function movesForPenguin(state, penguinId) {
    return legalMovesFor(state, state.turn).filter(function (m) {
      return m.penguinId === penguinId;
    });
  }

  function placeableCells(state) {
    if (state.phase !== 'place') return [];
    const out = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c2 = 0; c2 <= 14; c2++) {
        if (!isValidCell(r, c2)) continue;
        const t = state.tiles[key(r, c2)];
        if (t && t.fish === 1 && !penguinAt(state, r, c2)) {
          out.push({ r: r, c2: c2, fish: 1 });
        }
      }
    }
    return out;
  }

  function placePenguin(state, r, c2) {
    if (state.phase !== 'place') return false;
    const player = state.turn;
    if (state.placementsLeft[player] <= 0) return false;
    const t = state.tiles[key(r, c2)];
    if (!t || t.fish !== 1 || penguinAt(state, r, c2)) return false;

    const pen = {
      id: state.nextPenguinId++,
      player: player,
      r: r,
      c2: c2
    };
    state.penguins.push(pen);
    state.placementsLeft[player]--;
    state.lastEvent = { type: 'place', penguin: pen };

    let next = null;
    for (let i = 1; i <= state.numPlayers; i++) {
      const q = (player + i) % state.numPlayers;
      if (state.placementsLeft[q] > 0) {
        next = q;
        break;
      }
    }
    if (next === null) {
      state.phase = 'move';
      state.turn = state.starter;
    } else {
      state.turn = next;
    }
    return true;
  }

  function applyMove(state, penguinId, to) {
    if (state.phase !== 'move') return null;
    const pen = state.penguins.find(function (p) { return p.id === penguinId; });
    if (!pen || pen.player !== state.turn) return null;

    const legal = legalMovesFor(state, state.turn);
    const move = legal.find(function (m) {
      return m.penguinId === penguinId && m.to.r === to.r && m.to.c2 === to.c2;
    });
    if (!move) return null;

    const fromKey = key(pen.r, pen.c2);
    const tile = state.tiles[fromKey];
    if (!tile) return null;

    state.scores[pen.player] += tile.fish;
    state.tilesWon[pen.player] += 1;
    delete state.tiles[fromKey]; // остаётся прорубь
    pen.r = move.to.r;
    pen.c2 = move.to.c2;

    const event = {
      type: 'move',
      penguinId: pen.id,
      player: pen.player,
      from: move.from,
      to: move.to,
      fish: tile.fish,
      eliminated: []
    };
    state.lastEvent = event;
    advanceTurn(state, pen.player, event);
    return event;
  }

  function eliminate(state, player, event) {
    const removed = [];
    const kept = [];
    for (let i = state.penguins.length - 1; i >= 0; i--) {
      const pen = state.penguins[i];
      if (pen.player !== player) continue;
      const t = state.tiles[key(pen.r, pen.c2)];
      if (t) {
        state.scores[player] += t.fish;
        state.tilesWon[player] += 1;
        kept.push({ r: t.r, c2: t.c2, fish: t.fish });
        delete state.tiles[key(t.r, t.c2)];
      }
      removed.push(pen);
      state.penguins.splice(i, 1);
    }
    state.eliminated[player] = true;
    if (event) {
      event.eliminated.push({ player: player, penguins: removed, tiles: kept });
    }
    return kept;
  }

  function advanceTurn(state, mover, event) {
    const eliminatedNow = [];
    for (let i = 1; i <= state.numPlayers; i++) {
      const q = (mover + i) % state.numPlayers;
      if (!hasPenguins(state, q)) continue;
      if (legalMovesFor(state, q).length === 0) {
        eliminate(state, q, event);
        eliminatedNow.push(q);
      } else {
        state.turn = q;
        if (event) event.nextTurn = q;
        return;
      }
    }
    finishGame(state);
  }

  function finishGame(state) {
    state.phase = 'over';
    let winner = null;
    if (state.scores[0] > state.scores[1]) winner = 0;
    else if (state.scores[1] > state.scores[0]) winner = 1;
    else if (state.tilesWon[0] > state.tilesWon[1]) winner = 0;
    else if (state.tilesWon[1] > state.tilesWon[0]) winner = 1;
    state.winner = winner; // null — ничья
    // Безопасность: если на поле чудом остались пингвины, забираем их льдины.
    for (let p = 0; p < state.numPlayers; p++) {
      if (hasPenguins(state, p)) eliminate(state, p, state.lastEvent);
    }
  }

  function cloneState(state) {
    const tiles = {};
    for (const k in state.tiles) {
      tiles[k] = { r: state.tiles[k].r, c2: state.tiles[k].c2, fish: state.tiles[k].fish };
    }
    return {
      tiles: tiles,
      penguins: state.penguins.map(function (p) {
        return { id: p.id, player: p.player, r: p.r, c2: p.c2 };
      }),
      scores: state.scores.slice(),
      tilesWon: state.tilesWon.slice(),
      turn: state.turn,
      starter: state.starter,
      phase: state.phase,
      placementsLeft: state.placementsLeft.slice(),
      played: state.played.slice(),
      eliminated: state.eliminated.slice(),
      numPlayers: state.numPlayers,
      nextPenguinId: state.nextPenguinId,
      winner: state.winner,
      lastEvent: null
    };
  }

  /** Рыба, которая уже гарантированно уйдёт игроку (улов + под пингвинами). */
  function securedFish(state, player) {
    let sum = state.scores[player];
    for (let i = 0; i < state.penguins.length; i++) {
      const p = state.penguins[i];
      if (p.player !== player) continue;
      const t = state.tiles[key(p.r, p.c2)];
      if (t) sum += t.fish;
    }
    return sum;
  }

  function remainingTiles(state) {
    return Object.keys(state.tiles).length;
  }

  const Engine = {
    ROWS,
    NUM_PLAYERS,
    PENGUINS_PER_PLAYER,
    DIRS,
    rowLen,
    isValidCell,
    key,
    createGame,
    createCustom,
    tileAt,
    penguinAt,
    hasPenguins,
    penguinsOf,
    legalMovesFor,
    movesForPenguin,
    placeableCells,
    placePenguin,
    applyMove,
    cloneState,
    securedFish,
    remainingTiles
  };

  global.Engine = Engine;
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
