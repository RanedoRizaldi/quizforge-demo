# QuizForge — HTML5 Quiz Game Template (Phaser 3)

A complete, ready-to-reskin multiple-choice quiz game for the web. Players pick
a category, answer timed questions, build streaks, use a 50:50 lifeline, and
get a scored results screen. Everything visual is drawn in code — there are
**no image assets and no external fonts** — so rebranding is done entirely from
one configuration file.

Built with Phaser 3 (engine included in this package, no CDN required).

## What's included

| File | Purpose |
|---|---|
| `index.html` | The page. Open/serve this. |
| `lib/phaser.min.js` | Phaser 3.60 engine, bundled locally (MIT licensed, see below). |
| `js/config.js` | **Reskin file** — title, logo text, colors, gameplay numbers. |
| `js/questions.json` | **Question bank** — 36 sample questions in 3 categories. Replace with your own. |
| `js/game.js` | The game code (menu, gameplay, timer, lifeline, results). |
| `LICENSE.txt` | What your purchase allows. |
| `BUILD-REPORT.md` | Seller's build & verification notes. |

## Features

- Category picker (plus an "All Categories" mixed mode)
- Per-question countdown timer with a shrinking time bar
- Scoring: base points + speed bonus + streak bonus
- 50:50 lifeline (removes two wrong answers), configurable per game
- Results screen: final score, correct count, accuracy, best streak
- Best score saved in the browser (localStorage)
- Responsive layout: scales to fit phones and desktops (800×600 stage)
- No backend, no database, no build step, no paid services

## Running the game

Because the question bank is loaded from a JSON file, the game must be served
over HTTP — opening `index.html` directly from disk (`file://`) will not load
the questions in most browsers.

**Option 1 — any static host.** Upload the whole folder to Netlify, Vercel,
GitHub Pages, itch.io, your web hosting, etc., keeping the folder structure
exactly as it is. Done.

**Option 2 — local test server.** From inside this folder:

```
python3 -m http.server 8000
```

then open `http://localhost:8000` in a browser. (On Windows, `py -m http.server 8000` also works.)

## Reskin guide (5 minutes)

Open **`js/config.js`** — it is the only file you need to touch:

1. `title` / `tagline` / `logoText` — your game's name and the monogram shown
   in the logo badge.
2. `colors` — every color of the UI as hex strings: background, panels,
   primary accent, correct/wrong flashes, buttons, text.
3. Gameplay numbers — `timerSeconds`, `questionsPerGame`, `pointsPerCorrect`,
   `timeBonusMax`, `streakBonusStep`, `lifelinesPerGame` (set to `0` to hide
   the lifeline).
4. `shuffleQuestions` / `shuffleAnswers` — turn randomisation on or off.
5. `showCategoryPicker` — set to `false` to skip the picker and start a mixed
   game from a single Start button.

Save the file and reload the page. That's the whole reskin.

## Question bank format

Edit **`js/questions.json`**. The structure is:

```json
{
  "questions": [
    {
      "category": "Science",
      "question": "What is the chemical symbol for water?",
      "answers": ["CO2", "O2", "NaCl", "H2O"],
      "correct": 3
    }
  ]
}
```

Rules:

- `category` — any string. Categories are discovered automatically and appear
  in the picker. Use at least one; the game ships with three.
- `question` — the question text.
- `answers` — **exactly 4** answer strings.
- `correct` — the **0-based index** of the right answer (`0` = first answer).
- Answers are shuffled in-game when `shuffleAnswers` is on, so the position of
  the correct answer in the file does not matter.
- If a category has fewer questions than `questionsPerGame`, the game simply
  uses all of them.
- Keep the file valid JSON (quotes and commas matter). A free JSON validator
  will catch typos before your players do.

To ship your own quiz, replace the sample questions with yours — no code
changes needed. You can have as many categories and questions as you like.

## Customising further

- Stage size is 800×600 in `js/game.js` (`W`/`H` near the top) and scales to
  fit the screen automatically.
- Feedback timing, panel layout and button styles all live in `js/game.js`
  and are plain Phaser Graphics/Text — no assets to regenerate.

## Licensing

- **Your purchase** of this template is covered by `LICENSE.txt` in this
  folder: you may use it in your own commercial and non-commercial projects;
  you may not resell or redistribute the source code itself.
- **Phaser** (`lib/phaser.min.js`) is open source under the MIT License
  (© Phaser / Photon Storm). Its license travels with the engine file.
- The sample questions in `js/questions.json` are original general-knowledge
  items written for this template; you may keep, edit or replace them.

## Honest notes

- Best score is stored per-browser via localStorage; there is no online
  leaderboard or account system in this template.
- The game is fully client-side: anyone technical can view the question bank
  in their browser. That is normal for HTML5 quiz templates and fine for
  casual/educational use.
- Tested by serving the folder locally and playing full games in a desktop
  browser; the code has no server component to configure.
