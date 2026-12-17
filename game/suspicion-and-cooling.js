// Suspicion is priced in percent per second by where the cat
// stands: lamp-light exposes, table-shade cools, flour puffs
// make noise. Peaking at 70-99% is a near miss, never free:
// the baker goes WARY and hunts a ghost of where you were.
export function suspicionRate({ inCone, inLamp, inShade, flourPuff, distance }) {
  let rate = 0;
  if (inCone) rate += inLamp ? 46 : inShade ? 9 : 26;
  if (inLamp && !inShade) rate += 14;
  if (flourPuff) rate += 18;
  if (inShade && !inCone) rate -= 15;
  if (distance < 0.12) rate += 20;
  return rate;
}
export function applySuspicion(baker, rate, dt) {
  const before = baker.suspicion;
  baker.suspicion = Math.max(0, Math.min(100, baker.suspicion + rate * dt));
  if (baker.suspicion >= 100) return 'caught';
  if (before < 70 && baker.suspicion >= 70) {
    baker.state = 'WARY — HUNTS GHOST';
    baker.timer = 6.0;
    return 'near-miss';
  }
  return null;
}
// Shade cooling is the printed promise: 82% -> 18% in 4.6s,
// i.e. about 13.9 points per second under the table.
export function coolInShade(start, seconds) {
  return Math.max(0, Math.round(start - 13.9 * seconds));
}
export const NEAR_MISS = { peak: 82, coolsTo: 18, seconds: 4.6, warySeconds: 6 };
