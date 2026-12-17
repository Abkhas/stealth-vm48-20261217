// No free safe move: every option on the cover is priced in
// dollars of loaf value, and the forecast is printed before
// the lamps swing, so a loss is always a chosen loss.
export const LOOT = { name: 'SAFFRON CROWN LOAF', value: 1340 };
export const NEXT_MOVES = [
  { key: '1', verb: 'DASH THE LAMP-LIGHT 2.4s', cost: 0,
    note: 'keep $1,340 — seen +38%/s in the pool' },
  { key: '2', verb: 'WAIT UNDER TABLE — Odile cools', cost: 46,
    note: 'toll -$46, wary 82% to 18% in 4.6s' },
  { key: '3', verb: 'RING THE OVEN BELL — all turn', cost: 98,
    note: 'noise 5, every head turns, -$98' },
];
export const TRICKS = [
  { name: 'yeast-roll throw', price: 18, effect: 'heads turn to the splat' },
  { name: 'flour-puff decoy', price: 26, effect: 'false noise by the sacks' },
  { name: 'apron-line shade', price: 52, effect: 'hang a shade band 8s' },
  { name: 'lamp-nudge swing', price: 38, effect: 'light pool sweeps early' },
  { name: 'cat-bowl clatter', price: 22, effect: 'Bram wakes facing away' },
];
export const FORECAST = [
  { at: '05:50', what: 'lamps swing east — pools slide' },
  { at: '06:10', what: 'shutters widen — dawn band grows' },
  { at: '06:25', what: 'oven bell — Hugo turns, all look' },
];
export const LAMP_SWING = { period: 6.0, slidePx: 120, warnSeconds: 1.2 };
