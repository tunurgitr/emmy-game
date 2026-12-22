# Project notes

Durable facts learned while working on this repo. Added by pi; reviewed by humans.

- 2026-12-20: Ponging 'Round (ponging.html + src/ponging.js, style catalog in src/ponging/catalog.js) saves under localStorage key emmy.ponging.save.v1 and exposes window.__ponging (startMatch(vs), setPuck(x,y,vx,vy), endMatch(won), scorePoint(mine), toMenu(), match getter, state).
- 2026-12-20: Ponging 'Round vs mode — startMatch(true) is two-player (P1 bottom: mouse/A/D; P2 top: arrow keys only). Player 2's name saves as `p2` in the save object. VS matches never touch wins/streak. Paddles are horizontal (PW=96 wide, PH=16 tall); all paddle/rim draw fns use Math.min(w,h)/2 for corner radii.
- 2026-12-21: Ants Eat Pixel Art (ants.html + src/ants.js, rules in src/ants/logic.js, level data in src/ants/levels.js) saves under localStorage key emmy.ants.save.v1 ({cleared, muted, last}) and exposes window.__ants (state getter, loadLevel(i), deploy(ci), recall(ci), undo, restart, levels). Level art rows are character grids validated on import; remaining[] is Int16Array (Int8 overflows past 127 px/color). greedySolve(level) proves each level winnable in node.
- 2026-12-22: Ants game now uses COMMITMENT rules (user's call): 4 slots instead of 5, a committed colony can never be recalled — its spot frees only when that color is fully eaten (logic.js settle()). Undo button and __ants.recall/__ants.undo are gone, so the 2026-12-21 line above is stale on that point. All 10 levels are now Van Gogh subjects.
