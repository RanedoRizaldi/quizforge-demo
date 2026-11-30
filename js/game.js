/*
 * QuizForge — HTML5 Quiz Game Template (Phaser 3)
 * =================================================
 * All visuals are drawn at runtime with Phaser Graphics + Text.
 * No image assets, no external fonts, no backend.
 *
 * Files:
 *   js/config.js     — reskin here (title, colors, gameplay numbers)
 *   js/questions.json — the question bank (see README for the format)
 *
 * Scenes: Boot -> Menu -> Game -> Results
 */

(function () {
  'use strict';

  var CFG = window.QUIZFORGE_CONFIG;
  var W = 800, H = 600;

  function c(hex) { return Phaser.Display.Color.HexStringToColor(hex).color; }
  function col() { return CFG.colors; }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* A rounded-rect button with hover/press states. Returns a container with
     helper methods: setFill(hex), setLabel(str), setEnabled(bool). */
  function makeButton(scene, x, y, w, h, label, opts) {
    opts = opts || {};
    var fill = opts.fill || col().button;
    var edge = opts.edge || col().buttonEdge;
    var fontSize = opts.fontSize || 22;
    var g = scene.add.graphics();
    var txt = scene.add.text(0, 0, label, {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: fontSize + 'px',
      color: opts.textColor || col().text,
      align: 'center',
      wordWrap: { width: w - 24 }
    }).setOrigin(0.5);

    var box = scene.add.container(x, y, [g, txt]);
    box.setSize(w, h);

    function draw(f, e) {
      g.clear();
      g.fillStyle(f, 1);
      g.lineStyle(2, e, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    }
    draw(typeof fill === 'number' ? fill : c(fill), typeof edge === 'number' ? edge : c(edge));

    box._draw = draw;
    box._fill = typeof fill === 'number' ? fill : c(fill);
    box._edge = typeof edge === 'number' ? edge : c(edge);
    box.setFill = function (f, e) {
      box._fill = f; if (e !== undefined) box._edge = e;
      draw(box._fill, box._edge);
    };
    box.setLabel = function (s) { txt.setText(s); };
    box.setEnabled = function (on) {
      if (on) { box.setInteractive({ useHandCursor: true }); box.setAlpha(1); }
      else { box.disableInteractive(); }
    };
    box.setInteractive({ useHandCursor: true });
    box.on('pointerover', function () { draw(c(col().primaryDark), box._edge); });
    box.on('pointerout', function () { draw(box._fill, box._edge); });
    if (opts.onClick) box.on('pointerdown', opts.onClick);
    return box;
  }

  function drawBackground(scene) {
    var g = scene.add.graphics();
    g.fillStyle(c(col().background), 1);
    g.fillRect(0, 0, W, H);
    // subtle decorative circles in the brand color
    g.fillStyle(c(col().primary), 0.05);
    g.fillCircle(90, 70, 130);
    g.fillCircle(730, 540, 160);
    g.fillCircle(700, 60, 70);
  }

  function drawPanel(scene, x, y, w, h) {
    var g = scene.add.graphics();
    g.fillStyle(c(col().panel), 1);
    g.lineStyle(2, c(col().panelEdge), 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 16);
    return g;
  }

  /* ------------------------------------------------------------------ BOOT */
  function BootScene() { Phaser.Scene.call(this, { key: 'Boot' }); }
  BootScene.prototype = Object.create(Phaser.Scene.prototype);
  BootScene.prototype.preload = function () {
    this.load.json('qbank', 'js/questions.json');
  };
  BootScene.prototype.create = function () {
    drawBackground(this);
    var bank = this.cache.json.get('qbank');
    if (!bank || !bank.questions || !bank.questions.length) {
      this.add.text(W / 2, H / 2,
        'Could not load js/questions.json.\nPlease serve this folder over HTTP\n(see README — "Running the game").',
        { fontFamily: 'Arial', fontSize: '20px', color: col().wrong, align: 'center' }).setOrigin(0.5);
      return;
    }
    this.registry.set('bank', bank.questions);
    var cats = [];
    bank.questions.forEach(function (q) { if (cats.indexOf(q.category) === -1) cats.push(q.category); });
    this.registry.set('categories', cats);
    document.title = CFG.title;
    this.scene.start('Menu');
  };

  /* ------------------------------------------------------------------ MENU */
  function MenuScene() { Phaser.Scene.call(this, { key: 'Menu' }); }
  MenuScene.prototype = Object.create(Phaser.Scene.prototype);
  MenuScene.prototype.create = function () {
    drawBackground(this);
    var cats = this.registry.get('categories');

    // Logo badge
    var badge = this.add.graphics();
    badge.fillStyle(c(col().primary), 1);
    badge.fillCircle(W / 2, 108, 52);
    badge.lineStyle(3, c(col().panelEdge), 1);
    badge.strokeCircle(W / 2, 108, 52);
    this.add.text(W / 2, 108, CFG.logoText, {
      fontFamily: 'Arial', fontSize: '40px', fontStyle: 'bold', color: col().background
    }).setOrigin(0.5);

    this.add.text(W / 2, 196, CFG.title, {
      fontFamily: 'Arial', fontSize: '52px', fontStyle: 'bold', color: col().text
    }).setOrigin(0.5);
    this.add.text(W / 2, 240, CFG.tagline, {
      fontFamily: 'Arial', fontSize: '20px', color: col().textDim
    }).setOrigin(0.5);

    var best = parseInt(localStorage.getItem(CFG.storageKey) || '0', 10);
    if (best > 0) {
      this.add.text(W / 2, 282, 'Best score: ' + best, {
        fontFamily: 'Arial', fontSize: '18px', color: col().primary
      }).setOrigin(0.5);
    }

    var self = this;
    function startGame(category) { self.scene.start('Game', { category: category }); }

    if (CFG.showCategoryPicker) {
      this.add.text(W / 2, 324, 'Choose a category', {
        fontFamily: 'Arial', fontSize: '18px', color: col().textDim
      }).setOrigin(0.5);
      var labels = ['All Categories'].concat(cats);
      labels.forEach(function (label, i) {
        makeButton(self, W / 2, 366 + i * 54, 340, 48, label, {
          fontSize: 20,
          fill: i === 0 ? col().primary : col().button,
          textColor: i === 0 ? col().background : col().text,
          onClick: function () { startGame(label === 'All Categories' ? null : label); }
        });
      });
    } else {
      makeButton(this, W / 2, 392, 340, 56, 'Start Quiz', {
        fontSize: 24, fill: col().primary, textColor: col().background,
        onClick: function () { startGame(null); }
      });
    }

    this.add.text(W / 2, H - 26,
      CFG.questionsPerGame + ' questions  ·  ' + CFG.timerSeconds + 's each  ·  50:50 lifeline included',
      { fontFamily: 'Arial', fontSize: '14px', color: col().textDim }).setOrigin(0.5);
  };

  /* ------------------------------------------------------------------ GAME */
  function GameScene() { Phaser.Scene.call(this, { key: 'Game' }); }
  GameScene.prototype = Object.create(Phaser.Scene.prototype);

  GameScene.prototype.init = function (data) {
    this.category = data.category || null;
  };

  GameScene.prototype.create = function () {
    drawBackground(this);
    var bank = this.registry.get('bank');
    var pool = this.category
      ? bank.filter(function (q) { return q.category === this.category; })
      : bank.slice();
    if (CFG.shuffleQuestions) pool = shuffle(pool);
    this.queue = pool.slice(0, Math.min(CFG.questionsPerGame, pool.length));
    this.qIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correctCount = 0;
    this.lifelines = CFG.lifelinesPerGame;

    // HUD
    drawPanel(this, W / 2, 44, 760, 56);
    this.scoreText = this.add.text(36, 44, 'Score: 0', hudStyle()).setOrigin(0, 0.5);
    this.progressText = this.add.text(W / 2, 44, '', hudStyle()).setOrigin(0.5);
    this.streakText = this.add.text(W - 36, 44, '', hudStyle()).setOrigin(1, 0.5);

    // Timer bar
    this.timerBg = this.add.graphics();
    this.timerBg.fillStyle(c(col().panelEdge), 1);
    this.timerBg.fillRoundedRect(40, 88, W - 80, 12, 6);
    this.timerBar = this.add.graphics();
    this.timeText = this.add.text(W - 40, 118, '', {
      fontFamily: 'Arial', fontSize: '16px', color: col().textDim
    }).setOrigin(1, 0.5);

    // Question panel
    drawPanel(this, W / 2, 196, 760, 128);
    this.catText = this.add.text(W / 2, 152, '', {
      fontFamily: 'Arial', fontSize: '15px', color: col().primary
    }).setOrigin(0.5);
    this.qText = this.add.text(W / 2, 204, '', {
      fontFamily: 'Arial', fontSize: '25px', fontStyle: 'bold', color: col().text,
      align: 'center', wordWrap: { width: 700 }
    }).setOrigin(0.5);

    // Lifeline button
    var self = this;
    this.lifelineBtn = makeButton(this, W / 2, 556, 220, 40,
      '50 : 50  (' + this.lifelines + ')', {
        fontSize: 17,
        onClick: function () { self.useLifeline(); }
      });
    if (this.lifelines <= 0) this.lifelineBtn.setVisible(false);

    this.showQuestion();
  };

  function hudStyle() {
    return { fontFamily: 'Arial', fontSize: '19px', fontStyle: 'bold', color: col().text };
  }

  GameScene.prototype.showQuestion = function () {
    var q = this.queue[this.qIndex];
    this.answered = false;
    this.timeLeft = CFG.timerSeconds;

    this.progressText.setText('Question ' + (this.qIndex + 1) + ' / ' + this.queue.length);
    this.catText.setText(q.category);
    this.qText.setText(q.question);
    this.updateHud();

    // Build answer buttons
    if (this.answerBtns) this.answerBtns.forEach(function (b) { b.destroy(); });
    this.answerBtns = [];
    var answers = q.answers.map(function (text, i) { return { text: text, correct: i === q.correct }; });
    if (CFG.shuffleAnswers) answers = shuffle(answers);
    this.currentAnswers = answers;

    var self = this;
    var letters = ['A', 'B', 'C', 'D'];
    answers.forEach(function (a, i) {
      var btn = makeButton(self, W / 2, 316 + i * 62, 720, 52, letters[i] + '.   ' + a.text, {
        fontSize: 20,
        onClick: function () { self.answer(i); }
      });
      btn._answerData = a;
      self.answerBtns.push(btn);
    });

    // Timer
    if (this.timerEvent) this.timerEvent.remove(false);
    this.timerEvent = this.time.addEvent({
      delay: 100, loop: true,
      callback: function () {
        if (self.answered) return;
        self.timeLeft = Math.max(0, self.timeLeft - 0.1);
        self.drawTimer();
        if (self.timeLeft <= 0) self.answer(-1); // timed out
      }
    });
    this.drawTimer();
  };

  GameScene.prototype.drawTimer = function () {
    var frac = CFG.timerSeconds > 0 ? this.timeLeft / CFG.timerSeconds : 0;
    var wdt = (W - 80) * frac;
    this.timerBar.clear();
    this.timerBar.fillStyle(c(frac <= 0.3 ? col().wrong : col().primary), 1);
    if (wdt > 0) this.timerBar.fillRoundedRect(40, 88, wdt, 12, 6);
    this.timeText.setText(Math.ceil(this.timeLeft) + 's');
  };

  GameScene.prototype.updateHud = function () {
    this.scoreText.setText('Score: ' + this.score);
    this.streakText.setText(this.streak >= 2 ? 'Streak x' + this.streak : '');
  };

  GameScene.prototype.useLifeline = function () {
    if (this.answered || this.lifelines <= 0) return;
    this.lifelines--;
    this.lifelineBtn.setLabel('50 : 50  (' + this.lifelines + ')');
    if (this.lifelines <= 0) this.lifelineBtn.setEnabled(false);
    var wrong = this.answerBtns.filter(function (b) { return !b._answerData.correct && b.active; });
    shuffle(wrong).slice(0, 2).forEach(function (b) {
      b.setEnabled(false);
      b.setAlpha(0.25);
      b._removed = true;
    });
  };

  GameScene.prototype.answer = function (idx) {
    if (this.answered) return;
    this.answered = true;
    if (this.timerEvent) this.timerEvent.remove(false);

    var correctIdx = -1;
    this.currentAnswers.forEach(function (a, i) { if (a.correct) correctIdx = i; });
    var wasCorrect = idx === correctIdx;

    this.answerBtns.forEach(function (b, i) {
      b.setEnabled(false);
      b.removeAllListeners('pointerover');
      b.removeAllListeners('pointerout');
      if (i === correctIdx) b.setFill(c(col().correct), c(col().correct));
      else if (i === idx) b.setFill(c(col().wrong), c(col().wrong));
      else b.setAlpha(0.45);
    });

    if (wasCorrect) {
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.correctCount++;
      var timeBonus = Math.round((this.timeLeft / CFG.timerSeconds) * CFG.timeBonusMax);
      var streakBonus = Math.max(0, this.streak - 1) * CFG.streakBonusStep;
      this.score += CFG.pointsPerCorrect + timeBonus + streakBonus;
    } else {
      this.streak = 0;
    }
    this.updateHud();

    var self = this;
    this.time.delayedCall(1150, function () {
      self.qIndex++;
      if (self.qIndex >= self.queue.length) {
        self.scene.start('Results', {
          score: self.score,
          correct: self.correctCount,
          total: self.queue.length,
          bestStreak: self.bestStreak,
          category: self.category
        });
      } else {
        self.showQuestion();
      }
    });
  };

  /* --------------------------------------------------------------- RESULTS */
  function ResultsScene() { Phaser.Scene.call(this, { key: 'Results' }); }
  ResultsScene.prototype = Object.create(Phaser.Scene.prototype);
  ResultsScene.prototype.init = function (data) { this.stats = data; };
  ResultsScene.prototype.create = function () {
    drawBackground(this);
    var s = this.stats;
    var accuracy = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;

    var prevBest = parseInt(localStorage.getItem(CFG.storageKey) || '0', 10);
    var isNewBest = s.score > prevBest;
    if (isNewBest) localStorage.setItem(CFG.storageKey, String(s.score));
    var best = Math.max(prevBest, s.score);

    this.add.text(W / 2, 92, 'Results', {
      fontFamily: 'Arial', fontSize: '44px', fontStyle: 'bold', color: col().text
    }).setOrigin(0.5);
    if (s.category) {
      this.add.text(W / 2, 128, s.category, {
        fontFamily: 'Arial', fontSize: '17px', color: col().primary
      }).setOrigin(0.5);
    }

    drawPanel(this, W / 2, 268, 520, 216);
    this.add.text(W / 2, 196, 'Final score', {
      fontFamily: 'Arial', fontSize: '18px', color: col().textDim
    }).setOrigin(0.5);
    this.add.text(W / 2, 240, String(s.score), {
      fontFamily: 'Arial', fontSize: '56px', fontStyle: 'bold', color: col().primary
    }).setOrigin(0.5);
    if (isNewBest && s.score > 0) {
      this.add.text(W / 2, 282, 'New best score!', {
        fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: col().correct
      }).setOrigin(0.5);
    }
    this.add.text(W / 2, 322,
      'Correct: ' + s.correct + ' / ' + s.total + '   ·   Accuracy: ' + accuracy + '%   ·   Best streak: x' + s.bestStreak,
      { fontFamily: 'Arial', fontSize: '18px', color: col().text }).setOrigin(0.5);
    this.add.text(W / 2, 352, 'Best score so far: ' + best, {
      fontFamily: 'Arial', fontSize: '16px', color: col().textDim
    }).setOrigin(0.5);

    var self = this;
    makeButton(this, W / 2 - 130, 452, 240, 54, 'Play Again', {
      fontSize: 21, fill: col().primary, textColor: col().background,
      onClick: function () { self.scene.start('Game', { category: s.category }); }
    });
    makeButton(this, W / 2 + 130, 452, 240, 54, 'Change Category', {
      fontSize: 21,
      onClick: function () { self.scene.start('Menu'); }
    });
  };

  /* ------------------------------------------------------------------ BOOT */
  window.addEventListener('load', function () {
    // The game instance is exposed as window.QUIZFORGE_GAME for debugging
    // and integration (e.g. pausing from your page). Safe to leave in.
    window.QUIZFORGE_GAME = new Phaser.Game({
      type: Phaser.AUTO,
      width: W,
      height: H,
      parent: 'game',
      backgroundColor: CFG.colors.background,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [BootScene, MenuScene, GameScene, ResultsScene]
    });
  });
})();
