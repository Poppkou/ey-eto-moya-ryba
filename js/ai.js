/* Боты «Эй! Это моя рыба!»
 * 2 игрока — альфа-бета с итеративным углублением.
 * 3–4 игрока — «max^n»: каждый бот максимизирует собственный улов.
 */
(function (global) {
  'use strict';

  const Engine = global.Engine;
  const now = typeof performance !== 'undefined' ? function () { return performance.now(); } : Date.now;

  const LEVELS = {
    chick: {
      id: 'chick',
      name: 'Птенец',
      tagline: 'Ходит наугад, но иногда удивляет',
      depth: 1,
      time: 140,
      noise: 0.5,
      placementNoise: 0.8,
      medal: ''
    },
    fisher: {
      id: 'fisher',
      name: 'Рыбак',
      tagline: 'Собирает рыбу и бережёт своё',
      depth: 1,
      time: 200,
      noise: 0.06,
      placementNoise: 0.3,
      medal: '★'
    },
    hunter: {
      id: 'hunter',
      name: 'Охотник',
      tagline: 'Просчитывает ваши ответы',
      depth: 2,
      time: 300,
      noise: 0,
      placementNoise: 0,
      medal: '★★'
    },
    master: {
      id: 'master',
      name: 'Мастер',
      tagline: 'Видит партию на несколько ходов',
      depth: 7,
      time: 1000,
      noise: 0,
      placementNoise: 0,
      medal: '★★★'
    }
  };

  let nodes = 0;
  let timedOut = false;
  let deadline = 0;

  function finalDiff(state, player) {
    const opp = 1 - player;
    const fish = state.scores[player] - state.scores[opp];
    const tiles = state.tilesWon[player] - state.tilesWon[opp];
    return fish * 5000 + tiles * 3;
  }

  function accessStats(state, player) {
    const seen = new Set();
    let fishSum = 0;
    let moves = 0;
    for (let i = 0; i < state.penguins.length; i++) {
      const pen = state.penguins[i];
      if (pen.player !== player) continue;
      const start = state.tiles[Engine.key(pen.r, pen.c2)];
      if (!start) continue;
      for (let d = 0; d < Engine.DIRS.length; d++) {
        const dr = Engine.DIRS[d][0];
        const dc = Engine.DIRS[d][1];
        let r = pen.r;
        let c2 = pen.c2;
        for (;;) {
          r += dr;
          c2 += dc;
          if (!Engine.isValidCell(r, c2)) break;
          const t = state.tiles[Engine.key(r, c2)];
          if (!t) break;
          if (Engine.penguinAt(state, r, c2)) break;
          moves++;
          const k = Engine.key(r, c2);
          if (!seen.has(k)) {
            seen.add(k);
            fishSum += t.fish;
          }
        }
      }
    }
    return { moves: moves, fish: fishSum };
  }

  function evaluate(state, player) {
    const opp = 1 - player;
    const secured = Engine.securedFish(state, player) - Engine.securedFish(state, opp);
    const my = accessStats(state, player);
    const his = accessStats(state, opp);
    return secured * 100 + (my.fish - his.fish) * 32 + (my.moves - his.moves) * 2;
  }

  /* ---------- 2 игрока ---------- */

  function alphaBeta(state, depth, alpha, beta) {
    nodes++;
    if ((nodes & 63) === 0 && now() > deadline) {
      timedOut = true;
      return 0;
    }
    const me = state.turn;
    if (state.phase === 'over') return finalDiff(state, me);
    if (depth <= 0) return evaluate(state, me);

    const moves = Engine.legalMovesFor(state, me);
    if (!moves.length) return evaluate(state, me);
    moves.sort(function (a, b) { return b.gain - a.gain; });

    let best = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      const child = Engine.cloneState(state);
      Engine.applyMove(child, moves[i].penguinId, moves[i].to);
      let value;
      if (child.phase === 'over') {
        value = finalDiff(child, me);
      } else {
        value = -alphaBeta(child, depth - 1, -beta, -alpha);
      }
      if (timedOut) return best === -Infinity ? 0 : best;
      if (value > best) best = value;
      if (value > alpha) alpha = value;
      if (alpha >= beta) break;
    }
    return best;
  }

  function chooseTwoPlayer(state, level, moves) {
    moves.sort(function (a, b) { return b.gain - a.gain; });
    let bestMove = moves[0];
    let ordered = moves.slice();

    let maxDepth = level.depth;
    let budget = level.time;
    if (level.id === 'master') {
      const tilesLeft = Engine.remainingTiles(state);
      if (tilesLeft <= 20 && moves.length <= 26) {
        maxDepth = 14;
        budget = 1400;
      }
    }

    nodes = 0;
    timedOut = false;
    deadline = now() + budget;

    for (let depth = 1; depth <= maxDepth; depth++) {
      let bestValue = -Infinity;
      let localBest = null;
      let alpha = -Infinity;
      for (let i = 0; i < ordered.length; i++) {
        const m = ordered[i];
        const child = Engine.cloneState(state);
        Engine.applyMove(child, m.penguinId, m.to);
        let value;
        if (child.phase === 'over') {
          value = finalDiff(child, state.turn);
        } else {
          value = -alphaBeta(child, depth - 1, -Infinity, -alpha);
        }
        if (timedOut) break;
        if (value > bestValue) {
          bestValue = value;
          localBest = m;
          if (value > alpha) alpha = value;
        }
        if (now() > deadline) {
          timedOut = true;
          break;
        }
      }
      if (timedOut || !localBest) break;
      bestMove = localBest;
      ordered.sort(function (a, b) {
        if (a === bestMove) return -1;
        if (b === bestMove) return 1;
        return b.gain - a.gain;
      });
    }
    return bestMove;
  }

  /* ---------- 3–4 игрока: max^n ---------- */

  function utilities(state) {
    const n = state.numPlayers;
    const out = new Array(n);
    for (let p = 0; p < n; p++) {
      if (state.phase === 'over') {
        out[p] = state.scores[p] * 100 + state.tilesWon[p];
      } else {
        const acc = accessStats(state, p);
        out[p] = Engine.securedFish(state, p) * 100 + acc.fish * 28 + acc.moves * 2;
      }
    }
    return out;
  }

  function mpSearch(state, depth) {
    nodes++;
    if ((nodes & 31) === 0 && now() > deadline) {
      timedOut = true;
      return null;
    }
    if (state.phase === 'over') return utilities(state);
    if (depth <= 0) return utilities(state);

    const me = state.turn;
    const moves = Engine.legalMovesFor(state, me);
    if (!moves.length) return utilities(state);
    moves.sort(function (a, b) { return b.gain - a.gain; });

    let best = null;
    for (let i = 0; i < moves.length; i++) {
      const child = Engine.cloneState(state);
      Engine.applyMove(child, moves[i].penguinId, moves[i].to);
      const vec = mpSearch(child, depth - 1);
      if (timedOut || !vec) return best;
      if (!best || vec[me] > best[me]) best = vec;
    }
    return best;
  }

  function chooseMultiPlayer(state, level, moves) {
    moves.sort(function (a, b) { return b.gain - a.gain; });
    let bestMove = moves[0];
    let ordered = moves.slice();

    const n = state.numPlayers;
    let maxDepth = level.id === 'master' ? 4 : (level.id === 'hunter' ? 2 : 1);
    const budget = level.time * (n === 4 ? 1.1 : 1);

    nodes = 0;
    timedOut = false;
    deadline = now() + budget;

    for (let depth = 1; depth <= maxDepth; depth++) {
      let bestValue = -Infinity;
      let localBest = null;
      for (let i = 0; i < ordered.length; i++) {
        const m = ordered[i];
        const child = Engine.cloneState(state);
        Engine.applyMove(child, m.penguinId, m.to);
        const vec = mpSearch(child, depth - 1);
        if (timedOut || !vec) break;
        const value = vec[state.turn];
        if (value > bestValue) {
          bestValue = value;
          localBest = m;
        }
        if (now() > deadline) {
          timedOut = true;
          break;
        }
      }
      if (timedOut || !localBest) break;
      bestMove = localBest;
      ordered.sort(function (a, b) {
        if (a === bestMove) return -1;
        if (b === bestMove) return 1;
        return b.gain - a.gain;
      });
    }

    if (level.id === 'master' && Engine.remainingTiles(state) <= 18 && !timedOut) {
      // В эндшпиле пробуем ещё один уровень глубины.
      maxDepth = 5;
      timedOut = false;
      deadline = now() + 1100;
      let localBest = bestMove;
      let bestValue = -Infinity;
      for (let i = 0; i < ordered.length; i++) {
        const m = ordered[i];
        const child = Engine.cloneState(state);
        Engine.applyMove(child, m.penguinId, m.to);
        const vec = mpSearch(child, maxDepth - 1);
        if (timedOut || !vec) break;
        if (vec[state.turn] > bestValue) {
          bestValue = vec[state.turn];
          localBest = m;
        }
      }
      if (!timedOut) bestMove = localBest;
    }
    return bestMove;
  }

  /* ---------- общий выбор ---------- */

  function chooseRandom(moves) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  function chooseMove(state, levelId) {
    const level = LEVELS[levelId] || LEVELS.hunter;
    const moves = Engine.legalMovesFor(state, state.turn);
    if (!moves.length) return null;
    if (moves.length === 1) return moves[0];

    if (level.noise > 0 && Math.random() < level.noise) {
      return chooseRandom(moves);
    }

    if (state.numPlayers === 2) return chooseTwoPlayer(state, level, moves);
    return chooseMultiPlayer(state, level, moves);
  }

  /* ---------- расстановка ---------- */

  function placementScore(state, cell) {
    const seen = new Set();
    let fish = 0;
    let rays = 0;
    let length = 0;
    for (let d = 0; d < Engine.DIRS.length; d++) {
      const dr = Engine.DIRS[d][0];
      const dc = Engine.DIRS[d][1];
      let r = cell.r;
      let c2 = cell.c2;
      let rayLen = 0;
      for (;;) {
        r += dr;
        c2 += dc;
        if (!Engine.isValidCell(r, c2)) break;
        const t = state.tiles[Engine.key(r, c2)];
        if (!t) break;
        if (Engine.penguinAt(state, r, c2)) break;
        rayLen++;
        const k = Engine.key(r, c2);
        if (!seen.has(k)) {
          seen.add(k);
          fish += t.fish;
        }
      }
      if (rayLen > 0) rays++;
      length += rayLen;
    }
    const centerDist = Math.abs(cell.c2 / 2 - 3.5) * 0.6 + Math.abs(cell.r - 3.5) * 0.5;
    return fish * 10 + rays * 4 + length - centerDist * 2;
  }

  function choosePlacement(state, levelId) {
    const level = LEVELS[levelId] || LEVELS.hunter;
    const cells = Engine.placeableCells(state);
    if (!cells.length) return null;

    if (level.placementNoise > 0 && Math.random() < level.placementNoise) {
      return cells[Math.floor(Math.random() * cells.length)];
    }

    const scored = cells.map(function (cell) {
      return { cell: cell, score: placementScore(state, cell) + Math.random() * 4 };
    });
    scored.sort(function (a, b) { return b.score - a.score; });

    if (level.id === 'chick') {
      const top = scored.slice(0, Math.max(1, Math.ceil(scored.length / 3)));
      return top[Math.floor(Math.random() * top.length)].cell;
    }
    if (level.id === 'fisher') {
      const top = scored.slice(0, Math.max(1, Math.ceil(scored.length / 6)));
      return top[Math.floor(Math.random() * top.length)].cell;
    }
    return scored[0].cell;
  }

  const AI = {
    LEVELS,
    chooseMove,
    choosePlacement
  };

  global.AI = AI;
  if (typeof module !== 'undefined' && module.exports) module.exports = AI;
})(typeof window !== 'undefined' ? window : globalThis);
