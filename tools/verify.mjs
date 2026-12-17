// Verify every number the cover prints, from the campaign data
// itself, and run the patience bot through every level for real.
import { campaignTotals } from '../game/campaign-first-loaf.js';
import { botVerifiesCampaign } from '../game/bot-verifies-every-level.js';
import { coolInShade } from '../game/suspicion-and-cooling.js';
import { NEXT_MOVES, TRICKS, FORECAST } from '../game/priced-dawn-moves.js';
import { COVER_BAKERS } from '../game/bakers-and-timers.js';

const totals = campaignTotals();
const bot = botVerifiesCampaign();
console.log(`bakeries=${totals.bakeries} dawns=${totals.dawns} levels=${totals.levels}`);
console.log(`medals=${totals.medals} coverKinds=${totals.coverKinds} bakerKinds=${totals.bakerKinds}`);
console.log(`bot unseen ${bot.unseen}/${bot.total} worstPeak=${bot.worstPeak}%`);
console.log(`shade cooling 82% -> ${coolInShade(82, 4.6)}% in 4.6s`);
console.log(`nextMoves=${NEXT_MOVES.length} tricks=${TRICKS.length} forecast=${FORECAST.length} coverBakers=${COVER_BAKERS.length}`);
if (totals.levels < 336) throw new Error('levels below 336');
if (bot.unseen !== bot.total) throw new Error('bot was seen somewhere');
console.log('VERIFY OK');
