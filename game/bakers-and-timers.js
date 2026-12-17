// Four bakers on the cover, each a person with a job, a prop and a
// tell. The timer is a promise: when it runs out, the state flips
// exactly as printed, so the player can plan a crossing to 0.1s.
export const COVER_BAKERS = [
  { name: 'ODILE CRUMB', role: 'head baker', prop: 'rolling pin',
    colour: '#b3001b', skin: '#8d5524', hat: 'tall toque',
    suspicion: 82, state: 'WARY — HUNTS GHOST', timer: 3.1,
    tell: 'pin taps twice before she turns' },
  { name: 'BRAM YEAST', role: 'oven keeper', prop: 'long peel',
    colour: '#1d6fb8', skin: '#f1c27d', hat: 'flat cap',
    suspicion: 12, state: 'NODS OFF', timer: 0.8,
    tell: 'peel dips as he dozes by the oven' },
  { name: 'PETRA PROOF', role: 'proof watcher', prop: 'tray of rolls',
    colour: '#7b2d8b', skin: '#e0ac69', hat: 'gold scarf',
    suspicion: 34, state: 'LOOKS AWAY', timer: 1.4,
    tell: 'checks the proofing rack, back turned' },
  { name: 'HUGO CRUST', role: 'bell ringer', prop: 'oven bell',
    colour: '#1b998b', skin: '#ffdbac', hat: 'striped cap',
    suspicion: 47, state: 'TURNS TO BELL', timer: 1.4,
    tell: 'bell rope creaks before he turns' },
];
const NEXT_STATE = {
  'WARY — HUNTS GHOST': ['PATROLS', 6.0],
  'NODS OFF': ['WAKES — SCANS', 2.2],
  'LOOKS AWAY': ['WATCHES DOOR', 3.6],
  'TURNS TO BELL': ['RINGS — ALL TURN', 4.0],
  'PATROLS': ['WARY — HUNTS GHOST', 3.1],
  'WAKES — SCANS': ['NODS OFF', 0.8],
  'WATCHES DOOR': ['LOOKS AWAY', 1.4],
  'RINGS — ALL TURN': ['TURNS TO BELL', 1.4],
};
export function tickBaker(baker, dt) {
  baker.timer -= dt;
  if (baker.timer <= 0) {
    const [state, timer] = NEXT_STATE[baker.state] || ['PATROLS', 6.0];
    baker.state = state;
    baker.timer = timer;
    baker.facing += Math.PI * 0.85;
    return state;
  }
  return null;
}
