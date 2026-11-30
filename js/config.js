/*
 * QuizForge — Master Configuration
 * ================================
 * This is the ONLY file you need to edit to reskin the game.
 * Change the title, logo text and colors below, save, and reload the page.
 * No build step, no other files to touch.
 *
 * Colors are CSS hex strings (e.g. "#1a1a2e").
 */

window.QUIZFORGE_CONFIG = {

  /* ---- Branding ------------------------------------------------------- */
  title:        "QuizForge",              // Big title on the menu + results screens
  tagline:      "How much do you really know?",
  logoText:     "QF",                     // Short monogram drawn inside the logo badge

  /* ---- Colors --------------------------------------------------------- */
  colors: {
    background: "#14142b",   // Page / scene background
    panel:      "#1f1f3d",   // Cards and panels
    panelEdge:  "#34345e",   // Panel borders
    primary:    "#ffb703",   // Main accent (buttons, logo, timer)
    primaryDark:"#e09f00",   // Button pressed / hover shade
    text:       "#ffffff",   // Main text
    textDim:    "#b8b8d0",   // Secondary text
    correct:    "#2ecc71",   // Correct answer flash
    wrong:      "#e74c3c",   // Wrong answer flash
    button:     "#2a2a4a",   // Answer button fill
    buttonEdge: "#45456e"    // Answer button border
  },

  /* ---- Gameplay -------------------------------------------------------- */
  timerSeconds:      15,     // Seconds to answer each question
  questionsPerGame:  10,     // Questions drawn per game (per category pool)
  pointsPerCorrect:  100,    // Base points for a correct answer
  timeBonusMax:      50,     // Extra points if answered instantly (scales down with time left)
  streakBonusStep:   25,     // Extra points per streak level (streak 3 = +50, streak 4 = +75, ...)
  lifelinesPerGame:  1,      // Number of 50:50 lifelines per game (0 = disabled)

  /* ---- Behaviour ------------------------------------------------------- */
  shuffleQuestions:  true,   // Randomise question order each game
  shuffleAnswers:    true,   // Randomise answer order each question
  showCategoryPicker: true,  // Let the player pick a category (or "All Categories")

  /* ---- Storage key (best score in localStorage) ------------------------ */
  storageKey: "quizforge_best_score"
};
