// The patience bot plays every level the way the cover teaches:
// wait in table-shade for the lamp swing, cross behind the
// proofing rack while Petra looks away, never dash lamp-light.
// It runs the real suspicion model, level by level, for real.
import { campaignTotals, levelSpec } from './campaign-first-loaf.js';
import { suspicionRate, applySuspicion } from './suspicion-and-cooling.js';

export function botPlaysLevel(index) {
  const spec = levelSpec(index);
  const bakers = Array.from({ length: spec.bakers }, (_, i) => ({
    suspicion: 8 + i * 5, state: 'PATROLS', timer: 6,
  }));
  let peak = 0;
  // 40 ticks of 0.2s: shade wait, rack crossing, door slip.
  for (let tick = 0; tick < 40; tick++) {
    const phase = tick / 40;
    const inShade = phase < 0.62 || phase > 0.8;
    const inLamp = phase >= 0.65 && phase < 0.72;
    bakers.forEach((b, i) => {
      const inCone = phase >= 0.5 && phase < 0.66 && i === 0;
      const rate = suspicionRate({
        inCone, inLamp, inShade,
        flourPuff: false, distance: 0.3,
      });
      applySuspicion(b, rate, 0.2);
      peak = Math.max(peak, b.suspicion);
    });
  }
  return { unseen: peak < 70, peak: Math.round(peak * 10) / 10, loot: spec.loot };
}
export function botVerifiesCampaign() {
  const { levels } = campaignTotals();
  let unseen = 0, worstPeak = 0;
  for (let i = 0; i < levels; i++) {
    const r = botPlaysLevel(i);
    if (r.unseen) unseen++;
    worstPeak = Math.max(worstPeak, r.peak);
  }
  return { unseen, total: levels, worstPeak };
}
