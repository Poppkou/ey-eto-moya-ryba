/* Обучение: пять коротких интерактивных уроков. */
(function (global) {
  'use strict';

  const Engine = global.Engine;
  const GameUI = global.GameUI;

  const COLORS = { 0: GameUI.humanColor, 1: '#b49bff' };
  const $ = function (id) { return document.getElementById(id); };

  const LESSONS = [
    {
      kind: 'intro',
      title: 'Льдины и рыба',
      body:
        '<p>Перед вами залив, расколотый на льдины. На каждой спрятана рыба: одна, две или три.</p>' +
        '<p>У вас <strong>четыре пингвина</strong> — и у соперника тоже. Соберите больше рыбы, чем он, пока льдины не растаяли.</p>' +
        '<p>Пингвин скользит по прямой в любую из шести сторон. Через прорубь или другого пингвина не проплыть.</p>',
      hint: 'Самое вкусное — льдины с тремя рыбами. Но и одна рыба иногда решает партию.',
      task: '',
      build: function () {
        const tiles = [
          [2, 3, 2], [2, 5, 1], [2, 7, 3], [2, 9, 2], [2, 11, 1],
          [3, 4, 1], [3, 6, 2], [3, 8, 1], [3, 10, 3], [3, 12, 1],
          [4, 3, 1], [4, 5, 2], [4, 7, 1], [4, 9, 3], [4, 11, 2]
        ];
        return Engine.createCustom({
          tiles: tiles.map(function (t) { return { r: t[0], c2: t[1], fish: t[2] }; }),
          penguins: [],
          phase: 'move',
          turn: 0
        });
      },
      canNext: function () { return true; }
    },
    {
      kind: 'place',
      title: 'Расстановка',
      body:
        '<p>В начале партии все пингвины выходят на лёд. Каждый игрок занимает <strong>четыре льдины с одной рыбой</strong> — по очереди, одну за другой.</p>' +
        '<p>Льдины с двумя и тремя рыбами пока пустуют. Здесь, в уроке, вы поставите двух пингвинов.</p>',
      hint: 'Клик по льдине с одной рыбой — и пингвин встанет на лёд.',
      task: 'Поставьте двух пингвинов на свободные льдины с одной рыбой.',
      build: function () {
        const tiles = [
          [2, 3, 2], [2, 5, 1], [2, 7, 3], [2, 9, 1], [2, 11, 2],
          [3, 4, 1], [3, 6, 2], [3, 8, 1], [3, 10, 3], [3, 12, 1],
          [4, 3, 3], [4, 5, 1], [4, 7, 2], [4, 9, 1], [4, 11, 3]
        ];
        return Engine.createCustom({
          tiles: tiles.map(function (t) { return { r: t[0], c2: t[1], fish: t[2] }; }),
          penguins: [
            { player: 1, r: 2, c2: 3 },
            { player: 1, r: 4, c2: 11 }
          ],
          phase: 'place',
          placementsLeft: [2, 0],
          turn: 0
        });
      },
      canNext: function (state) { return state.phase === 'move'; }
    },
    {
      kind: 'move',
      title: 'Ход и улов',
      body:
        '<p>Выберите своего пингвина, затем льдину. Пингвин скользит по прямой — через всю свободную линию.</p>' +
        '<p>Льдина, <strong>с которой он стартовал</strong>, уходит в ваш улов. На её месте остаётся прорубь: через нее больше не проплыть. Льдина, на которую вы приплыли, пока остаётся на поле.</p>',
      hint: 'Сначала клик по пингвину — потом по подсвеченной льдине.',
      task: 'Сделайте ход и соберите рыбу со стартовой льдины.',
      build: function () {
        const tiles = [
          [2, 3, 2], [2, 5, 1], [2, 7, 1], [2, 9, 2], [2, 11, 3],
          [3, 4, 1], [3, 6, 3], [3, 8, 2], [3, 10, 1], [3, 12, 1],
          [4, 3, 1], [4, 5, 2], [4, 7, 3], [4, 9, 1], [4, 11, 2]
        ];
        return Engine.createCustom({
          tiles: tiles.map(function (t) { return { r: t[0], c2: t[1], fish: t[2] }; }),
          penguins: [
            { player: 0, r: 2, c2: 7 },
            { player: 1, r: 4, c2: 9 }
          ],
          phase: 'move',
          turn: 0
        });
      },
      canNext: function () { return Tutorial.moved; }
    },
    {
      kind: 'puzzle',
      title: 'Перехват',
      body:
        '<p>Лучший улов — не всегда самый быстрый. Иногда выгоднее <strong>встать на пути</strong> соперника: через другого пингвина не проплыть.</p>' +
        '<p>Если сопернику больше некуда ходить, его пингвины уходят с поля и приносят ему рыбу со своих льдин. Это не потеря — просто конец его охоты.</p>',
      hint: 'У вашего пингвина только один выход. Встаньте на него.',
      task: 'Сделайте ход, после которого синий пингвин застрянет.',
      build: function () {
        const tiles = [
          [1, 4, 3],
          [2, 3, 2],
          [2, 9, 1],
          [3, 0, 1], [3, 6, 2], [3, 8, 3],
          [4, 3, 1], [4, 9, 1], [4, 11, 2]
        ];
        return Engine.createCustom({
          tiles: tiles.map(function (t) { return { r: t[0], c2: t[1], fish: t[2] }; }),
          penguins: [
            { player: 0, r: 2, c2: 9 },
            { player: 1, r: 3, c2: 6 }
          ],
          phase: 'move',
          turn: 0
        });
      },
      canNext: function () { return Tutorial.solved; }
    },
    {
      kind: 'final',
      title: 'Пора на лёд',
      body:
        '<ul>' +
        '<li>Держитесь ближе к центру: оттуда открыто больше линий.</li>' +
        '<li>Не бойтесь застрять: льдина под вашим пингвином всё равно уйдёт в ваш улов.</li>' +
        '<li>Стройте проруби с умом — и отрезайте чужие пути.</li>' +
        '<li>Считайте не только рыбу, но и льдины: при равенстве они решают исход.</li>' +
        '</ul>' +
        '<p>Партия занимает пять–десять минут. Можно начать с «Рыбака» — он честно собирает рыбу и не прощает невнимательности.</p>',
      hint: 'Вы всегда можете вернуться в обучение или посмотреть правила в верхней панели.',
      task: '',
      build: function () {
        const tiles = [
          [2, 1, 3], [2, 3, 1], [2, 5, 2], [2, 7, 1], [2, 9, 2], [2, 11, 1], [2, 13, 3],
          [3, 0, 1], [3, 2, 2], [3, 4, 1], [3, 6, 3], [3, 8, 1], [3, 10, 2], [3, 12, 1], [3, 14, 2],
          [4, 1, 1], [4, 3, 2], [4, 5, 1], [4, 7, 2], [4, 9, 3], [4, 11, 1], [4, 13, 2],
          [5, 2, 1], [5, 4, 3], [5, 6, 1], [5, 8, 2], [5, 10, 1], [5, 12, 2]
        ];
        return Engine.createCustom({
          tiles: tiles.map(function (t) { return { r: t[0], c2: t[1], fish: t[2] }; }),
          penguins: [
            { player: 0, r: 3, c2: 4 },
            { player: 0, r: 2, c2: 11 },
            { player: 1, r: 3, c2: 10 },
            { player: 1, r: 4, c2: 9 }
          ],
          phase: 'move',
          turn: 0
        });
      },
      canNext: function () { return true; }
    }
  ];

  const Tutorial = {
    active: false,
    idx: 0,
    state: null,
    view: null,
    selectedId: null,
    moved: false,
    solved: false,
    locked: false,
    timers: [],

    open: function () {
      if (this.active) return;
      this.active = true;
      this.idx = 0;
      this.moved = false;
      this.solved = false;
      GameUI.showScreen('tutorial');
      this.render();
    },

    close: function () {
      if (!this.active) return;
      this.active = false;
      this.clearTimers();
      this.view = null;
      this.state = null;
      GameUI.showScreen('menu');
    },

    clearTimers: function () {
      this.timers.forEach(function (id) { clearTimeout(id); });
      this.timers = [];
    },

    later: function (fn, ms) {
      const id = setTimeout(fn, ms);
      this.timers.push(id);
      return id;
    },

    layout: function () {
      if (this.view) this.view.layout();
    },

    toast: function (text, kind) {
      const el = $('tutToast');
      if (!el) return;
      el.innerHTML = text;
      el.className = 'tut-toast ' + (kind || '');
      el.style.opacity = '1';
    },

    clearToast: function () {
      const el = $('tutToast');
      if (el) {
        el.textContent = '';
        el.className = 'tut-toast';
        el.style.opacity = '0';
      }
    },

    render: function () {
      this.clearTimers();
      this.clearToast();
      this.selectedId = null;
      this.moved = false;
      this.solved = false;
      this.locked = false;

      const tutLayout = document.querySelector('.tutorial-layout');
      if (tutLayout) tutLayout.scrollTop = 0;

      const lesson = LESSONS[this.idx];
      if (!lesson) return;

      $('lessonNum').textContent = 'Урок ' + (this.idx + 1);
      $('lessonTotal').textContent = 'из ' + LESSONS.length;
      $('lessonTitle').textContent = lesson.title;

      let body = lesson.body;
      if (lesson.task) {
        body += '<p class="lesson-task">Задание: ' + lesson.task + '</p>';
      }
      $('lessonBody').innerHTML = body;
      $('lessonHint').textContent = lesson.hint;
      $('lessonHint').style.display = '';

      const progress = $('lessonProgress');
      progress.innerHTML = '';
      for (let i = 0; i < LESSONS.length; i++) {
        const span = document.createElement('span');
        if (i < this.idx) span.className = 'done';
        else if (i === this.idx) span.className = 'on';
        progress.appendChild(span);
      }

      this.state = lesson.build();
      this.buildBoard();
      this.updateActions();
    },

    buildBoard: function () {
      this.view = new GameUI.BoardView($('tutBoard'), {
        colors: COLORS,
        skins: { 0: 'classic', 1: 'explorer' },
        halo: false,
        pad: 10,
        maxW: 76,
        onTile: function (r, c2) { Tutorial.onTile(r, c2); },
        onPenguin: function (pen) { Tutorial.onPenguin(pen); }
      });
      this.view.build(this.state);
      this.view.layout();

      if (LESSONS[this.idx].kind === 'place') {
        this.view.markPlaceable(this.state);
      }
    },

    updateActions: function () {
      const lesson = LESSONS[this.idx];
      const prev = $('tutPrev');
      const next = $('tutNext');
      prev.disabled = this.idx === 0;
      const last = this.idx === LESSONS.length - 1;
      next.textContent = last ? 'Играть' : 'Дальше';
      next.disabled = last ? false : !lesson.canNext(this.state);
    },

    setHint: function (text) {
      const el = $('lessonHint');
      el.textContent = text;
      el.style.display = '';
    },

    onTile: function (r, c2) {
      if (!this.active || this.locked || this.solved) return;
      const lesson = LESSONS[this.idx];
      const state = this.state;
      if (!state) return;

      if (lesson.kind === 'place') {
        if (state.phase !== 'place') return;
        const t = state.tiles[Engine.key(r, c2)];
        if (!t || t.fish !== 1) {
          global.Sound.blocked();
          this.toast('Для расстановки нужна льдина с одной рыбой', 'bad');
          return;
        }
        if (Engine.penguinAt(state, r, c2)) return;
        if (Engine.placePenguin(state, r, c2)) {
          global.Sound.place();
          const pen = state.penguins[state.penguins.length - 1];
          this.view.addPenguin(pen, true);
          this.view.clearMarks();
          if (state.phase === 'move') {
            this.toast('Пингвины на местах. Теперь можно плыть!', 'good');
            this.setHint('Расстановка закончена. В настоящей партии здесь начинаются ходы.');
          } else {
            this.view.markPlaceable(state);
            this.toast('Хорошо! Остался ещё один пингвин.', 'good');
          }
          this.updateActions();
        }
        return;
      }

      if (lesson.kind !== 'move' && lesson.kind !== 'puzzle') return;
      if (state.phase !== 'move' || state.turn !== 0) return;

      const pen = Engine.penguinAt(state, r, c2);
      if (pen && pen.player === 0) {
        this.selectPenguin(pen);
        return;
      }
      if (!this.selectedId) return;
      const moves = Engine.movesForPenguin(state, this.selectedId);
      const move = moves.find(function (m) { return m.to.r === r && m.to.c2 === c2; });
      if (!move) {
        global.Sound.blocked();
        this.toast('Туда не доплыть: путь закрыт', 'bad');
        return;
      }
      this.applyMove(move);
    },

    onPenguin: function (pen) {
      if (!this.active || this.locked || this.solved) return;
      const lesson = LESSONS[this.idx];
      if (lesson.kind !== 'move' && lesson.kind !== 'puzzle') return;
      if (!this.state || this.state.phase !== 'move' || this.state.turn !== 0) return;
      if (pen.player !== 0) {
        this.toast('Это пингвин соперника — им управляет бот.', 'bad');
        return;
      }
      this.selectPenguin(pen);
    },

    selectPenguin: function (pen) {
      const state = this.state;
      const moves = Engine.movesForPenguin(state, pen.id);
      if (!moves.length) {
        global.Sound.blocked();
        this.toast('Этот пингвин уже застрял', 'bad');
        return;
      }
      this.selectedId = pen.id;
      global.Sound.tap();
      this.view.clearMarks();
      this.view.selectPenguin(pen);
      this.view.markMoves(pen.id, moves);
      this.setHint('Куда плыть? Кликните по подсвеченной льдине.');
    },

    applyMove: function (move) {
      const state = this.state;
      const ev = Engine.applyMove(state, move.penguinId, move.to);
      if (!ev) return;

      this.selectedId = null;
      this.locked = true;
      this.view.clearMarks();
      global.Sound.slide();

      this.view.movePenguin(ev.penguinId, ev.from, ev.to);
      const fromKey = Engine.key(ev.from.r, ev.from.c2);
      this.view.sinkTile(fromKey);
      this.view.floatGain(fromKey, ev.fish);
      this.later(function () { global.Sound.collect(ev.fish); }, 170);

      this.handleEliminated(ev);
      this.moved = true;

      const lesson = LESSONS[this.idx];
      const dur = Math.min(820, 220 + Math.max(Math.abs(ev.to.r - ev.from.r), Math.abs(ev.to.c2 - ev.from.c2) / 2) * 92);

      if (lesson.kind === 'puzzle') {
        if (state.eliminated[1]) {
          this.solved = true;
          this.toast('Перехват! Соперник застрял и забрал свою льдину.', 'good');
          this.setHint('Синий пингвин ушёл с поля. Вы заняли выход — и жирную льдину.');
        } else {
          this.toast('Пока не получилось: синий ещё может плыть.', 'bad');
          this.setHint('Попробуйте ещё раз: встаньте на выход из коридора.');
        }
      } else {
        this.toast('+' + ev.fish + ' ' + GameUI.fishWord(ev.fish) + ' в улове. Прорубь перекрыла путь.', 'good');
        this.setHint('Ход сделан: льдина-старт ушла в улов, на её месте — прорубь. Теперь отвечал бы соперник.');
      }

      this.updateActions();

      this.later(function () {
        if (this.state !== state) return;
        this.locked = false;
        if (lesson.kind === 'puzzle' && !this.solved) {
          this.resetPuzzle();
        }
      }, Math.max(700, dur + 300));
    },

    handleEliminated: function (ev) {
      if (!ev || !ev.eliminated || !ev.eliminated.length) return;
      ev.eliminated.forEach(function (group) {
        group.tiles.forEach(function (t) { this.view.sinkTile(Engine.key(t.r, t.c2)); }, this);
        group.penguins.forEach(function (pen) {
          this.view.removePenguin(pen.id);
        }, this);
      }, this);
      global.Sound.elimination();
    },

    resetPuzzle: function () {
      if (this.idx !== 3) return;
      this.render();
      this.toast('Сброс позиции. У вашего пингвина один выход — встаньте на него.', '');
      this.setHint(LESSONS[3].hint);
    },

    next: function () {
      if (!this.active) return;
      if (this.idx === LESSONS.length - 1) {
        const self = this;
        this.close();
        GameUI.startGame('fisher');
        return;
      }
      const lesson = LESSONS[this.idx];
      if (!lesson.canNext(this.state)) return;
      global.Sound.tap();
      this.idx += 1;
      this.render();
    },

    prev: function () {
      if (!this.active || this.idx === 0) return;
      global.Sound.tap();
      this.idx -= 1;
      this.render();
    }
  };

  $('tutNext').addEventListener('click', function () { Tutorial.next(); });
  $('tutPrev').addEventListener('click', function () { Tutorial.prev(); });

  global.Tutorial = Tutorial;
})(typeof window !== 'undefined' ? window : globalThis);
