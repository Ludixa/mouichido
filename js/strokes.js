// How each character is written with a brush: its strokes in order, each with the kind of stroke it is and the line the middle of the brush follows, on paper 100 wide and 100 high.
// Drawn for this game by hand, so there's no licence to follow. The order and the direction were checked against KanjiVG, which isn't copied here: see docs/calligraphy.md.
/** The kinds of stroke, in the order of the spoken instructions (scene sho_moves in content/calligraphy.txt). end: how the brush leaves the paper: stop, flick or sweep. */
export const KINDS = {
  h: ['Across, left to right, then stop', 'stop'], v: ['Down, then stop', 'stop'], vh: ['Down, then a flick', 'flick'], l: ['Sweep down to the left', 'sweep'], r: ['Sweep down to the right', 'press'], d: ['A short dot', 'stop'],
  o: ['Across, turn, down, stop', 'stop'], oh: ['Across, turn, down, flick', 'flick'], ol: ['Across, then sweep down to the left', 'sweep'], vo: ['Down, turn, across, stop', 'stop'], ch: ['Down, curve right, flick up', 'flick'], u: ['Up to the right, in one sweep', 'sweep'],
  cv: ['Down, in a gentle curve', 'stop'], lp: ['Round in a big loop, then sweep', 'sweep'], cu: ['Curve left, then on to the right', 'stop'], cr: ['Curve round to the right, then sweep down left', 'sweep'],
};
const RAW = {
  一: 'h 10,52 50,50 90,49', 十: 'h 10,42 90,40/v 50,8 50,92', 大: 'h 12,37 88,35/l 50,8 48,42 36,68 10,90/r 51,38 66,68 92,88',
  上: 'v 48,10 48,84/h 49,45 80,43/h 8,86 92,85', 下: 'h 8,18 92,17/v 48,18 48,92/d 54,40 78,56', 山: 'v 50,10 50,80/vo 17,40 17,82 83,81/v 83,38 83,90', 川: 'l 20,16 20,52 8,90/v 50,20 50,78/v 82,12 82,94',
  水: 'vh 50,8 50,90 38,82/ol 12,34 38,33 28,58 8,78/l 82,22 70,36 56,46/r 53,40 68,64 92,82', 永: 'd 42,6 56,16/oh 28,29 50,28 50,91 38,83/ol 10,47 38,46 28,66 8,82/l 84,28 72,40 56,49/r 53,43 68,68 93,86',
  日: 'v 24,14 24,90/o 25,15 76,14 76,90/h 26,50 74,50/h 26,85 74,85', 月: 'l 28,12 28,56 12,92/oh 29,13 76,12 76,91 64,84/h 30,36 74,36/h 30,59 74,59', 木: 'h 8,33 92,32/v 50,8 50,94/l 48,35 32,60 6,78/r 52,35 68,58 94,76',
  友: 'h 10,28 88,26/l 44,6 36,46 8,88/ol 38,48 74,47 56,76 22,94/r 36,54 58,78 92,92', 心: 'd 18,46 8,72/ch 32,30 36,72 54,85 76,82 74,64/d 46,18 58,34/d 80,38 92,58',
  空: 'v 50,4 50,17/d 14,20 11,36/oh 15,21 88,20 80,34/l 36,26 34,42 14,54/ch 60,26 60,46 86,46 86,38/h 24,62 76,61/v 50,62 50,89/h 8,91 92,90', 花: 'h 8,19 92,18/v 32,6 32,31/v 68,6 66,31/l 36,34 26,54 6,70/v 25,53 25,94/l 86,45 72,57 48,66/ch 54,35 54,86 90,88 91,72',
  光: 'v 50,6 50,40/d 20,14 34,33/l 80,11 64,34/h 8,42 92,41/l 37,44 34,68 8,91/ch 60,43 60,84 90,86 91,69', 夢: 'h 8,12 92,11/v 34,3 34,21/v 66,3 64,21/v 17,27 22,46/o 18,27 83,26 78,46/v 39,28 41,45/v 60,28 59,45/h 23,45 77,45/d 11,52 8,66/oh 12,53 90,52 83,64/l 46,56 36,68 18,78/ol 40,66 72,65 52,86 16,98/d 40,74 54,83',
  春: 'h 18,14 82,13/h 22,26 78,25/h 6,38 94,37/l 48,3 40,40 6,68/r 56,38 72,54 95,65/v 31,56 31,96/o 32,57 70,56 70,96/h 33,74 68,74/h 33,91 68,91', 夏: 'h 8,8 92,7/l 50,8 46,14 40,20/v 25,20 25,62/o 26,21 75,20 75,62/h 27,33 73,33/h 27,46 73,46/h 27,59 73,59/l 40,62 30,74 10,84/ol 36,70 72,69 52,88 14,99/r 32,75 54,89 91,98',
  秋: 'l 42,8 28,15 10,20/h 5,33 48,32/v 28,16 28,93/l 27,35 18,52 4,66/d 32,42 45,55/d 55,33 59,50/l 92,29 86,40 78,48/l 72,8 70,56 42,93/r 72,52 82,76 97,91', 冬: 'l 42,5 30,28 8,47/ol 38,20 72,19 50,52 8,72/r 32,28 56,52 94,66/d 43,64 58,74/d 34,80 60,94',
  笑: 'l 26,3 20,14 8,25/h 20,14 47,13/d 30,17 37,28/l 64,3 58,13 48,23/h 59,13 94,12/d 70,16 79,28/l 74,34 52,41 22,46/h 8,62 92,61/l 50,43 42,76 8,97/r 52,63 66,84 93,95',
  聞: 'v 13,8 13,95/o 14,9 43,8 43,36/h 15,22 41,22/h 15,35 41,35/v 58,8 58,36/oh 59,9 88,8 88,91 77,85/h 60,22 86,22/h 60,35 86,35/h 25,45 76,44/v 37,46 37,79/h 38,56 62,56/h 38,67 62,67/u 23,82 50,79 77,75/v 63,45 63,96',
  あ: 'h 16,26 48,26 80,21/cv 46,8 43,50 54,84/lp 68,38 52,72 26,86 15,70 38,50 70,50 86,68 58,93', り: 'vh 28,14 26,40 30,56 40,46/l 70,12 72,52 46,93', が: 'oh 10,36 52,27 64,40 56,84 40,76/l 38,8 30,50 9,86/d 70,26 84,50/d 78,8 87,21/d 91,3 99,15', と: 'd 34,10 42,40/cu 80,28 44,48 24,68 40,86 84,85', う: 'd 34,9 62,20/cr 22,44 56,34 75,52 64,78 34,95',
  シ: 'd 20,14 40,27/d 12,40 32,53/u 16,88 56,72 90,30', ツ: 'd 14,25 24,48/d 42,19 50,42/l 88,20 76,60 36,91', ソ: 'd 16,20 30,48/l 84,16 72,60 34,92', ン: 'd 16,22 40,38/u 16,88 58,70 92,28',
};
const part = (raw, x, y, w, t, dot) => raw.split('/').map((s, i) => { const [k, ...p] = s.split(' '), out = p.map(q => { const [a, b] = q.split(',').map(Number); return `${Math.round((x + a * w) * 10) / 10},${Math.round((y + b * t) * 10) / 10}`; }); return i === dot ? ['d', out[0], out[1]].join(' ') : [k, ...out].join(' '); }).join('/');
// Characters made of others. As the left half of something, 木 ends in a dot, so there's room.
RAW['明'] = part(RAW['日'], 0, 12, .42, .72) + '/' + part(RAW['月'], 42, 2, .58, .95);
RAW['林'] = part(RAW['木'], 0, 3, .48, .94, 3) + '/' + part(RAW['木'], 46, 0, .54, .98);
RAW['森'] = part(RAW['木'], 14, 0, .72, .48) + '/' + part(RAW['木'], 0, 46, .48, .53, 3) + '/' + part(RAW['木'], 46, 45, .54, .54);
/** Straight lines between corners for the kinds that turn, and a curve through the points for the rest. Gives points close together. */
const CORNER = { o: 1, oh: 1, vo: 1, ol: 1, vh: 1 };
function trace(kind, pts) {
  const round = !CORNER[kind] && pts.length > 2, out = [], at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  // the last part of a sweep after a corner is curved, the corner itself isn't
  for (let i = 0; i < pts.length - 1; i++) {
    const soft = round || kind === 'ol' && i > 0, a = kind === 'ol' && i === 1 ? pts[1] : at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; out.push([0, 1].map(e => soft ? .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t) : b[e] + (c[e] - b[e]) * t)); }
  }
  return out;
}
/** Each character's strokes: { kind, line: [[x, y], ...] }. */
export const STROKES = Object.fromEntries(Object.entries(RAW).map(([c, raw]) => [c, raw.split('/').map(s => { const [kind, ...p] = s.split(' '); return { kind, line: trace(kind, p.map(q => q.split(',').map(Number))) }; })]));
