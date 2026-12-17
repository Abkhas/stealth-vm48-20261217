// The First-Loaf campaign: 42 neighbourhood bakeries, each played
// through 8 dawns as the shutters open wider and the lamps swing
// faster. Every number the cover prints is summed from this table.
export const BAKERIES = [
  'Crumb & Ember', 'The Proofing Room', 'Saffron Corner', 'Hearth No.9',
  'The Rolling Pin', 'Dawn Patrol Bakes', 'Flour Hour', 'The Warm Shelf',
  'Bramley & Rye', 'Ovenmouth Lane', 'The Quiet Crust', 'Yeast of Eden',
  'Golden Hour Bakes', 'The Sourdough Post', 'Ember & Apron', 'First Light Loaves',
  'The Chalk Menu', 'Butterfat Row', 'The Swinging Lamp', 'Proof & Patience',
  'The Cat Bowl Bakery', 'Honeycomb Hearth', 'The Early Tray', 'Stonefloor Bakes',
  'The Saffron Crown', 'Warm Window Co.', 'The Proofing Basket', 'Crust & Whistle',
  'The Dawn Ledger', 'Flour Sack Alley', 'The Oven Bell', 'Banneton House',
  'The Quiet Shelf', 'Amber Crumb Co.', 'The Lamplight Loaf', 'Proofreader Bakes',
  'The Hearth Cat', 'Sourdough Signal', 'The First Tray Out', 'Ember Window Bakes',
  'The Apron Pocket', 'Last Lamp Bakery',
];
export const DAWNS = [
  'first shutter', 'lamp swing', 'proofing rush', 'oven bell',
  'flour delivery', 'market morning', 'saffron day', 'the crown bake',
];
export const COVER_KINDS = [
  'under-table shade', 'flour-sack stack', 'oven-mouth shadow', 'shelf awning',
  'proofing-rack shade', 'chalkboard lee', 'crate stack', 'curtain fall',
  'banneton pile', 'tray-rack shadow', 'sack barricade', 'window-blind band',
  'cooling-rack shade', 'apron-line shadow', 'barrel cluster', 'stool shadow',
  'menu-board lee', 'dough-bin shade', 'lamp-blind wedge', 'doorway gloom',
];
export const BAKER_KINDS = [
  'head baker', 'oven keeper', 'proof watcher', 'tray runner',
  'flour porter', 'chalk writer', 'lamp trimmer', 'dough kneader',
  'crust tapper', 'saffron guard', 'bell ringer', 'sack counter',
  'window opener', 'cat watcher', 'ledger keeper', 'crown carrier',
];
export function campaignTotals() {
  const bakeries = BAKERIES.length;
  const dawns = DAWNS.length;
  const levels = bakeries * dawns;
  return {
    bakeries, dawns, levels,
    medals: levels * 3,
    coverKinds: COVER_KINDS.length,
    bakerKinds: BAKER_KINDS.length,
  };
}
export function levelSpec(index) {
  const bakery = Math.floor(index / DAWNS.length);
  const dawn = index % DAWNS.length;
  return {
    bakery: BAKERIES[bakery], dawn: DAWNS[dawn],
    lampPeriod: 7.5 - dawn * 0.45,
    bakers: 3 + (dawn > 2 ? 1 : 0),
    loot: 900 + bakery * 11 + dawn * 35,
  };
}
