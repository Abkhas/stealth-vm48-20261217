# THE FIRST-LOAF BAKERY

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm48-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm48-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**An inhabited bakery at dawn, and the lamps will not sit still.**
A ginger cat in a red scarf steals the $1,340 Saffron Crown Loaf
from a living bakery — brick ovens with fire in their mouths, long
tables of scored loaves, flour sacks, shelves of jars, a chalk menu
that says DO NOT FEED. Three lamps swing on chains, so amber
lamp-light pools sweep the plank floor every 6 seconds and the teal
table-shade slides with them; the forecast is printed before they
move (05:50 lamps swing east, 06:10 shutters widen, 06:25 oven
bell). DASH 2.4s of lamp-light and keep $1,340 (seen +38%/s), WAIT
UNDER TABLE while Odile cools 82% to 18% in 4.6s (toll −$46), or
RING THE OVEN BELL so every head turns (noise 5, −$98). No free
safe move, and every price is printed before you pay it.

Four bakers, each a person with a body, apron, hat and prop: Odile
Crumb (head baker, tall toque, rolling pin — ?82% WARY, hunts the
ghost, 3.1s), Bram Yeast (oven keeper, flat cap, long peel — ?12%
NODS OFF 0.8s), Petra Proof (proof watcher, gold scarf, tray of
rolls — ?34% LOOKS AWAY 1.4s), Hugo Crust (bell ringer, striped
cap, oven bell — ?47% TURNS TO BELL 1.4s). The timer is a promise.
Peaking at 70–99% is a near miss: the baker goes WARY for 6s and a
dashed ghost marks where they think you are, while table-shade
cools 82% to 18% in 4.6s. Flour puffs on the floor are noise
tiles; a yeast-roll throw (−$18) turns heads to the splat, and the
tricks rail prices a flour-puff decoy (−$26), apron-line shade
(−$52), lamp-nudge swing (−$38) and cat-bowl clatter (−$22).

**336 levels (42 bakeries × 8 dawns), 1,008 medals, 20 kinds of
cover, 16 baker kinds** — every count summed from the campaign
data by `tools/verify.mjs`, which also runs a patience bot (wait
in table-shade for the swing, cross behind the proofing rack,
never dash lamp-light) through **all 336 levels unseen**.

Play: WASD/arrows move, 1/2/3 take the priced next move, Q throw
a yeast roll, reach the EXIT door with the loaf. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify with `node tools/verify.mjs`; re-render screenshots
with `python3 tools/render-screenshots.py`. Screens: the lamp-light
dash decision, wary-ghost recovery, lamps swinging east on
forecast, graded UNSEEN S at the door. Sound (oven bell, pin taps,
flour puff, lamp creak) is synthesized, with on-screen labels for
silent play.
