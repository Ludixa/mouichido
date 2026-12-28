// The three school years. Day numbers count from the day the player arrives and simply carry on; dates, weekdays and holidays are those of April 2026 to March 2029, but the year is never shown.
// The same 'MM-DD' comes round once a year, so anything that's remembered should be kept by day number.
import * as M from './state.js';

const DAY = 864e5, FIRST = { april: Date.UTC(2026, 3, 5), july: Date.UTC(2026, 6, 5), september: Date.UTC(2026, 7, 30) }, END = [0, Date.UTC(2027, 2, 28), Date.UTC(2028, 2, 26), Date.UTC(2029, 2, 25)];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = [['日曜日', 'Sunday'], ['月曜日', 'Monday'], ['火曜日', 'Tuesday'], ['水曜日', 'Wednesday'], ['木曜日', 'Thursday'], ['金曜日', 'Friday'], ['土曜日', 'Saturday']];
/** When the player joined the school: 'april', 'july' or 'september'. */
export const start = () => FIRST[M.S.story.start] ? M.S.story.start : 'april';
/** Whether something marked only: 'april' or 'september' is for this player. Whoever came in July is with everyone else by the time it's 'april' business: the end of the summer and the start of term. */
export const meant = only => !only || only === start() || only === 'april' && start() === 'july';
/** The day the club forms are due. */
export const formsDue = () => dayOf({ april: '04-28', july: '07-22', september: '09-17' }[start()]);
const two = n => String(n).padStart(2, '0'), stamp = d => FIRST[start()] + d * DAY;
/** Day number -> { m, date, wd (0 is Sunday), key 'MM-DD' }. */
export function dateOf(d) { const t = new Date(stamp(d)), m = t.getUTCMonth() + 1, date = t.getUTCDate(); return { m, date, wd: t.getUTCDay(), key: `${two(m)}-${two(date)}` }; }
/** The last day of a school year, always a Sunday in March. */
export const lastDay = (y = schoolYear()) => Math.round((END[y] - FIRST[start()]) / DAY);
/** Which year of high school a day is in, 1 to 3. Each begins on the Monday after the last one ended. */
export const schoolYear = (d = M.S.story.day) => d <= lastDay(1) ? 1 : d <= lastDay(2) ? 2 : 3;
/** 'MM-DD' -> day number in a school year, this one if y is left out. Negative if it was before the player came. The last days of March, after a year has ended, are the start of the next one. */
export function dayOf(key, y = schoolYear()) {
  const [m, d] = key.split('-').map(Number), at = year => Math.round((Date.UTC(year, m - 1, d) - FIRST[start()]) / DAY), early = at(2025 + y);
  return m > 3 || y > 1 && early > lastDay(y - 1) ? early : at(2026 + y);
}
/** 'First-year' and so on, for the player and everyone in their year. */
export const grade = (y = schoolYear()) => ['First-year', 'Second-year', 'Third-year'][y - 1];
export const weekday = d => WEEK[dateOf(d).wd];
/** ['四月二十日', '20 April'] */
export function dateText(d) { const { m, date } = dateOf(d); return [kan(m) + '月' + kan(date) + '日', `${date} ${MONTHS[m - 1]}`]; }
const DIGIT = '〇一二三四五六七八九', kan = n => n < 10 ? DIGIT[n] : (n < 20 ? '' : DIGIT[Math.floor(n / 10)]) + '十' + (n % 10 ? DIGIT[n % 10] : '');

/* ---- days without school ---- */
const SAME = { '04-29': ['昭和の日', 'Showa Day'], '05-03': ['憲法記念日', 'Constitution Day'], '05-04': ['みどりの日', 'Greenery Day'], '05-05': ['こどもの日', 'Children’s Day'], '08-11': ['山の日', 'Mountain Day'], '11-03': ['文化の日', 'Culture Day'], '11-23': ['勤労感謝の日', 'Labour Thanksgiving Day'], '01-01': ['元日', 'New Year’s Day'], '02-11': ['建国記念の日', 'National Foundation Day'], '02-23': ['天皇誕生日', 'the Emperor’s Birthday'] };
const MOVED = ['振替休日', 'an extra day off, because a holiday fell on Sunday'], SEA = ['海の日', 'Marine Day'], AGED = ['敬老の日', 'Respect for the Aged Day'], FALL = ['秋分の日', 'Autumn Equinox Day'], SPORT = ['スポーツの日', 'Sports Day'], ADULT = ['成人の日', 'Coming of Age Day'], SPRING = ['春分の日', 'Spring Equinox Day'];
// The equinoxes of 2028 and 2029 are worked out, not announced yet: the government names them each February for the year after.
export const HOLIDAYS = [{},
  { ...SAME, '05-06': MOVED, '07-20': SEA, '09-21': AGED, '09-22': ['国民の休日', 'a day off between two holidays'], '09-23': FALL, '10-12': SPORT, '01-11': ADULT, '03-21': SPRING, '03-22': MOVED },
  { ...SAME, '07-19': SEA, '09-20': AGED, '09-23': FALL, '10-11': SPORT, '01-10': ADULT, '03-20': SPRING },
  { ...SAME, '07-17': SEA, '09-18': AGED, '09-22': FALL, '10-09': SPORT, '01-08': ADULT, '02-12': MOVED, '03-20': SPRING }];
// School breaks (first and last day), school events held on a day off, and the days off given in return for them, for each year.
const SUMMER = ['夏休み', 'the summer holidays'], WINTER = ['冬休み', 'the winter holidays'], BLOSSOM = ['春休み', 'the spring holidays'], HOME = ['自由登校', 'the weeks when third-years study at home'];
const BREAKS = [[], [['07-18', '08-31', ...SUMMER], ['12-25', '01-07', ...WINTER], ['03-25', '03-31', ...BLOSSOM]],
  [['04-01', '04-06', ...BLOSSOM], ['07-17', '08-31', ...SUMMER], ['12-25', '01-07', ...WINTER], ['03-25', '03-31', ...BLOSSOM]],
  [['04-01', '04-06', ...BLOSSOM], ['07-15', '08-31', ...SUMMER], ['12-23', '01-08', ...WINTER], ['02-01', '03-08', ...HOME], ['03-10', '03-31', ...BLOSSOM]]];
const OPEN = [[], ['04-25', '05-30', '09-19', '09-20'], ['05-29', '09-18', '09-19'], ['05-27', '09-16', '09-17', '02-14', '03-08']], INSTEAD = [[], ['06-01', '09-24'], ['05-31', '09-21'], ['05-29', '09-19']];
const order = key => (+key.slice(0, 2) + 8) % 12 * 100 + +key.slice(3);   // April first, March last
export const breakOn = d => { const k = order(dateOf(d).key); return BREAKS[schoolYear(d)].find(([a, b]) => k >= order(a) && k <= order(b)); };
export const holidayOn = d => HOLIDAYS[schoolYear(d)][dateOf(d).key];
export const isSchool = d => { const { key, wd } = dateOf(d), y = schoolYear(d); return OPEN[y].includes(key) || wd > 0 && wd < 6 && !HOLIDAYS[y][key] && !breakOn(d) && !INSTEAD[y].includes(key); };
/** Why there's no school, as [Japanese, English], or null on a school day. */
export function dayOff(d) {
  if (isSchool(d)) return null; const { key } = dateOf(d), b = breakOn(d);
  return holidayOn(d) || (INSTEAD[schoolYear(d)].includes(key) ? ['振替休日', 'a day off in return for the weekend'] : b ? [b[2], b[3]] : null) || ['週末', 'the weekend'];
}

/* ---- seasons and weather ---- */
const WET = [0, .1, .15, .22, .25, .25, .55, .3, .15, .35, .28, .2, .12], DRY = ['04-22', '04-25', '05-02', '05-04', '05-05', '05-25', '05-30', '06-18', '07-25', '07-21', '07-28', '07-29', '08-02', '08-03', '08-04', '08-05', '08-08', '08-10', '08-14', '08-22', '08-29', '08-30', '09-19', '09-20', '09-25', '10-24', '11-06', '11-15', '12-09', '12-10', '12-11', '12-12', '12-24', '01-01', '01-03', '01-04', '01-06', '01-22', '03-09', '03-27', '03-28'], FIXED = { '06-10': true };
/** Fine days in the later years, because something happens outside. */
const FINE = [0, [], ['04-04', '04-08', '05-03', '05-29', '07-10', '07-31', '08-12', '08-31', '09-18', '09-19', '08-04', '08-05', '08-06', '10-23', '01-01', '01-21', '03-08', '03-18'], ['04-10', '05-27', '07-08', '07-22', '08-05', '08-26', '09-16', '09-17', '10-21', '01-06', '03-09', '03-11', '03-14', '03-15', '03-16', '03-24', '03-25']], SNOW = [['01-25'], ['01-25', '01-26', '01-27', '01-28', '02-09'], ['01-23']];
/** The same number every time for the same day, so the weather doesn't change when a day is played again. */
const chance = (d, salt) => { const x = Math.sin((stamp(d) / DAY + salt) * 12.9898) * 43758.5453; return x - Math.floor(x); };
/** { season: 'spring' | 'summer' | 'autumn' | 'winter', rain, snow, uniform: 'summer' | 'winter', blossom, hot, cold }. The first two weeks set their own weather. */
export function climate(d) {
  const { m, key } = dateOf(d), k = order(key), y = schoolYear(d), snow = SNOW[y - 1].includes(key), rain = d > 14 && !(y === 1 ? DRY : FINE[y]).includes(key) && !snow && (FIXED[key] ?? chance(d, 7) < WET[m]);
  return { season: m < 3 || m === 12 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn', rain, snow, uniform: k >= order('06-02') && k < order('10-01') ? 'summer' : 'winter', blossom: k <= order('04-12') || k >= order('03-25'), hot: m > 6 && m < 9 || key.startsWith('06-2') || key.startsWith('09-0'), cold: m < 3 || m === 12 };
}
