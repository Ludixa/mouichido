// The player's club and the days it meets, for the timetable.
import * as M from './state.js';
export const clubPart = s => s.story.club ? { name: s.story.club, days: M.clubDays(s.story.club) } : { name: '', days: [] };
