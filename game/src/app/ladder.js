// The tournament: Tuft at the meadow, Bobbin at the fair, then Dame Purl under
// the moon. Each win opens the next rung; progress is remembered on this machine.
(function (YS) {
  'use strict';

  const RUNGS = Object.freeze([
    Object.freeze({ skip: 'tuft', title: 'Opening round' }),
    Object.freeze({ skip: 'bobbin', title: 'Semi-final' }),
    Object.freeze({ skip: 'purl', title: 'Grand final' }),
  ]);

  const SAVE_KEY = 'yarnspiel.ladder';

  /** Rungs already won. Storage can be unavailable; the ladder then starts over. */
  function loadProgress() {
    try {
      const won = Number(globalThis.localStorage.getItem(SAVE_KEY));
      return Number.isInteger(won) && won >= 0 && won <= RUNGS.length ? won : 0;
    } catch {
      return 0;
    }
  }

  function saveProgress(won) {
    try {
      globalThis.localStorage.setItem(SAVE_KEY, String(won));
    } catch {
      // Private windows may refuse; the run still works until the page closes.
    }
  }

  const isOpen = (won, index) => index <= won;

  /** Rungs won after a match on `index`; `winner` is 0 when the player won. */
  const progressAfter = (won, index, winner) => (winner === 0 ? Math.max(won, index + 1) : won);

  function startRung(app, index) {
    if (!isOpen(app.ladderWon, index)) return;
    app.options.mode = 'cpu';
    app.options.skip = RUNGS[index].skip;
    YS.turns.startMatch(app);
    app.ladderRung = index;
    const skip = YS.skips.skipById(app.options.skip);
    YS.banners.announce(app.banners, `${RUNGS[index].title}: ${skip.name}`, '#2b5287', 2.4);
  }

  /** Records the result of a finished ladder match. */
  function recordResult(app) {
    if (app.ladderRung === null) return;
    app.ladderWon = progressAfter(app.ladderWon, app.ladderRung, app.match.winner);
    saveProgress(app.ladderWon);
  }

  function reset(app) {
    app.ladderWon = 0;
    saveProgress(0);
  }

  YS.ladder = Object.freeze({ RUNGS, loadProgress, isOpen, progressAfter, startRung, recordResult, reset });
})((globalThis.YS = globalThis.YS || {}));
