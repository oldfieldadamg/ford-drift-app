// The end of a run: what the results screen shows, and the records and credits that go into the save.
import { clamp } from '../physics/util.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';
import { v27Order } from '../modes/race.js';
import { countOf, tripOf } from '../physics/trip.js';
import { v27GM } from '../physics/settings.js';
import { lapTime, stageTime } from './format.js';

const PRIZE = [1500, 1000, 700, 450, 300, 250, 200, 150], HARDER = { easy: 0.7, med: 1, hard: 1.3, pro: 1.6 };
const count = v => Math.floor(v).toLocaleString('en-US');
const hundredths = t => Math.round(t * 100) / 100;

/** Miles driven on a real street, at its real scale. c: sim.state. */
export const cruised = c => c.odo / 10.17 / 1609.344;

/** state: sim.state after a "finish" event, done: from that event, save: sim.save, which gets the new records. Returns { title, rows: [[name, value]] }, short: { head: [text, small letters behind it], said, facts: [[name, value, praise]] } for the picture after a run (ui/bookend-card.js), and a finished stage's run as { key, ghost }. */
export function endRun(state, track, save, done) {
  const c = state, key = `${c.car?.id || 'mustang'}|${c.track}`;
  for (const k of ['best', 'bestT', 'ta']) if (!save[k] || typeof save[k] !== 'object') save[k] = {};
  const rows = [], kind = c.gm === 'race' ? race : c.gm === 'drag' ? drag : track.endless ? endless : track.cruise ? cruise : c.gm === 'ta' ? (track.open ? stage : laps) : c.plain ? plain : c.noScore ? other : c.stage ? driftStage : drift;
  const { title, earned, ghost, short } = kind();
  save.credits = (+save.credits || 0) + earned;
  if (kind === drift || kind === driftStage) extras();
  rows.push(['Credits earned', `+${count(earned)}`]);
  const { sky, tod } = save.wx || {};
  if (kind !== drag && V26_SKY[sky] && V26_TOD[tod] && (sky !== 'clear' || tod !== 'day')) rows.push(['Conditions', `${V26_SKY[sky]} · ${V26_TOD[tod]}`]);
  return { title, rows, short: { said: '', ...short, facts: [...short.facts, earned && ['Credits', `+${count(earned)}`]].filter(Boolean) }, ...(ghost && { ghost: { key, ghost } }) };

  function stageRecord() {
    const before = save.bestT[key], record = done && (!before || c.t < before);
    if (record) save.bestT[key] = hundredths(c.t);
    rows.push(['Stage time', done ? stageTime(c.t) : 'DNF'], ['Best stage time', save.bestT[key] ? stageTime(save.bestT[key]) : '-']);
    return !done ? 'STAGE ABANDONED' : record && before ? 'NEW STAGE RECORD!' : 'STAGE COMPLETE';
  }
  function stageShort(title, ...facts) { return { head: [done ? stageTime(c.t) : 'No time'], said: done ? 'Stage time' : 'Stage abandoned', facts: [save.bestT[key] && ['Best time', stageTime(save.bestT[key]), title === 'NEW STAGE RECORD!' && 'New record'], ...facts] }; }
  function stage() { const title = stageRecord(); return { title, short: stageShort(title), earned: done ? Math.round(track.len / 40) : 0, ghost: done && c.rec?.length ? { t: c.t, d: c.rec.slice(), v: 1, stage: true } : undefined }; }
  function laps() {
    const L = c.lap || { laps: [], n: 0 }, total = L.laps.reduce((a, b) => a + b, 0), id = `${key}|${c.laps}`;
    const full = done && c.laps && L.n >= c.laps, before = save.ta[id], record = full && (!before || total < before);
    if (record) save.ta[id] = hundredths(total);
    const of = `${c.laps} lap${c.laps === 1 ? '' : 's'}`;
    if (c.laps) rows.push([`Total (${of})`, full ? lapTime(total) : 'DNF'], [`Record (${of})`, save.ta[id] ? lapTime(save.ta[id]) : '-']);
    L.laps.forEach((t, i) => rows.push([`Lap ${i + 1}`, lapTime(t) + (t === L.sbest ? '  ★' : '')]));
    rows.push(['Lap record', c.lbest ? lapTime(c.lbest.t) : '-']);
    const short = { head: [full ? lapTime(total) : L.sbest ? lapTime(L.sbest) : 'No time'], said: full ? of : L.sbest ? 'Best lap' : 'Session over', facts: [full && L.sbest && ['Best lap', lapTime(L.sbest), newLap() && 'New record'], c.laps ? save.ta[id] && [`Record (${of})`, lapTime(save.ta[id]), record && before && 'New'] : ['Laps', String(L.n)], !full && c.lbest && ['Lap record', lapTime(c.lbest.t), newLap() && 'New']] };
    return { short, title: !full ? 'SESSION OVER' : record && before ? 'NEW TIME TRIAL RECORD!' : 'TIME TRIAL COMPLETE', earned: L.n * 60 };
  }
  function endless() {
    if (!save.trips || typeof save.trips !== 'object') save.trips = {};
    const now = tripOf(c, track), best = save.trips[key] ||= {}, fresh = {}, flies = now.air !== undefined, long = now.miles >= 1; // an average counts from a mile on
    for (const [k, v] of Object.entries({ far: now.miles, avg: long ? now.average : 0, flips: now.flips, ...(flies && { air: now.air, longest: now.longest }) })) if (v > (best[k] || 0)) { fresh[k] = !!best[k]; best[k] = hundredths(v); }
    const row = (name, k, text, unit) => rows.push([name, `${text}${fresh[k] ? '  ★' : best[k] && !(k in fresh) ? `  (best ${unit(best[k])})` : ''}`]), miles = v => `${v.toFixed(2)} mi`, mph = v => `${v.toFixed(1)} mph`, s = v => `${v.toFixed(1)} s`, plain = v => String(v);
    row('Distance', 'far', miles(now.miles), miles); row('Average speed', 'avg', mph(now.average), mph); row('Flips', 'flips', plain(now.flips), plain);
    if (flies) { row('Airtime', 'air', s(now.air), s); row('Longest jump', 'longest', s(now.longest), s); }
    const roam = track.endless.roam && c.roam, all = roam && countOf(save.roam?.seed === track.endless.seed ? save.roam : c.roamed);
    if (roam) rows.push(['New trails', String(roam.fresh)], ['Trails finished', String(roam.finished)], ['Found in these mountains', `${all.found}, ${all.finished} finished`]);
    rows.push(['Top speed', mph(now.top)], ['Time', stageTime(now.time)]);
    const praise = k => fresh[k] && 'New record';
    return { title: fresh.far ? 'NEW DISTANCE RECORD!' : 'RUN COMPLETE', earned: Math.round(now.miles * 100) + (roam?.earned || 0), short: { head: [now.miles.toFixed(2), 'mi'], said: fresh.far ? 'Farthest yet' : 'Distance', facts: [['Average speed', mph(now.average), praise('avg')], roam && ['Trails found', String(all.found), roam.fresh && `${roam.fresh} new`], ['Flips', plain(now.flips), praise('flips')], flies && ['Airtime', s(now.air), praise('air')]] } };
  }
  function cruise() {
    const miles = cruised(c), average = miles / Math.max(c.rt, 1) * 3600;
    rows.push(['Distance', `${miles.toFixed(2)} mi`], ['Time', stageTime(c.rt)], ['Average speed', `${average.toFixed(0)} mph`]);
    return { title: 'END OF THE CRUISE', earned: Math.round(miles * 100), short: { head: [miles.toFixed(2), 'mi'], said: 'Cruised', facts: [['Time', stageTime(c.rt)], ['Average speed', `${average.toFixed(0)} mph`]] } };
  }
  function plain() {
    const miles = cruised(c), angle = `${Math.round(c.maxAngle)}\u00b0`;
    rows.push(['Distance', `${miles.toFixed(2)} mi`], ['Time', stageTime(c.rt)], ['Max slip angle', angle]);
    return { title: 'RUN COMPLETE', earned: Math.round(miles * 100), short: { head: [miles.toFixed(2), 'mi'], said: 'Driven', facts: [['Time', stageTime(c.rt)], ['Largest angle', angle]] } };
  }
  function drift() {
    const best = c.score > (save.best[key] || 0);
    if (best) save.best[key] = Math.floor(c.score);
    rows.push(['Total drift score', count(c.score)], ['Best chain', count(c.bestChain)], ['Max slip angle', `${Math.round(c.maxAngle)}°`], ['Drift chains banked', String(c.drifts)]);
    if (c.conesHit) rows.push(['Cones hit', String(c.conesHit)]);
    if (c.maxAir > 0.3) rows.push(['Longest air', `${c.maxAir.toFixed(2)} s`]);
    rows.push(['Personal best', count(save.best[key] || 0)]);
    return { title: best ? 'NEW PERSONAL BEST!' : 'RUN COMPLETE', short: { head: [count(c.score)], said: best ? 'New personal best' : 'Drift score', facts: [['Best chain', count(c.bestChain)], ['Largest angle', `${Math.round(c.maxAngle)}°`]] }, earned: Math.floor(c.score / 10) };
  }
  function driftStage() {
    const title = stageRecord(), bonus = done ? Math.round(track.len * 0.5 * clamp(track.len / 330 / Math.max(c.t, 1), 0.3, 1.6)) : 0, total = c.score + bonus;
    if (total > (save.best[key] || 0)) save.best[key] = Math.floor(total);
    rows.push(['Drift score', count(c.score)], ['Completion bonus', `+${count(bonus)}`], ['Best chain', count(c.bestChain)], ['Max slip angle', `${Math.round(c.maxAngle)}°`]);
    return { title, short: stageShort(title, ['Drift score', count(total)]), earned: Math.floor(total / 10) };
  }
  function other() { return { title: done ? 'RUN COMPLETE' : 'RUN ABANDONED', short: { head: ['Done'], facts: [] }, earned: 0 }; }
  function race() {
    if (done && c.fin == null) c.fin = c.rt;
    const order = v27Order({ G: c }, c), place = order.findIndex(e => e.me) + 1, pace = Math.max(120, (c.rp.dist || 1) / Math.max(c.rt, 1)), full = track.open ? track.clen : c.laps * track.clen;
    order.forEach((e, i) => {
      const late = !e.me && done ? `~${lapTime(c.rt + Math.max(0, full - e.dist) / pace)}` : e.me ? 'DNF' : '-'; // the others are still driving
      rows.push([`P${i + 1}  ${e.me ? 'YOU' : e.name} ${e.car.name || ''}`, e.fin != null ? lapTime(e.fin) : late]);
    });
    if (c.lap?.sbest) rows.push(['Your best lap', lapTime(c.lap.sbest)]);
    const best = c.lap?.sbest && ['Best lap', lapTime(c.lap.sbest), newLap() && 'New record'];
    if (!done) return { title: 'RACE ABANDONED', short: { head: ['Race ended'], facts: [best] }, earned: 0 };
    if (place === 1) save.raceWins = (save.raceWins || 0) + 1;
    return { title: place === 1 ? 'YOU WIN!' : `FINISHED P${place}`, short: { head: [String(place), ['st', 'nd', 'rd'][place - 1] || 'th'], facts: [['Total time', lapTime(c.fin)], best] }, earned: Math.round((PRIZE[place - 1] || 150) * (HARDER[v27GM({ save }).diff] || 1) * (track.open ? 1 : Math.sqrt(c.laps / 3))) };
  }
  function drag() {
    const d = c.dg, o = d.opp, info = c.v4pM?.info, home = d.fin != null, won = home && !d.red && (o?.fin == null || d.fin < o.fin);
    const s3 = t => (t == null ? '-' : `${t.toFixed(3)} s`), s2 = t => (t == null ? '-' : `${t.toFixed(2)} s`), at = (t, mph) => (t == null ? '-' : `${s3(t)} @ ${mph.toFixed(1)} mph`);
    rows.push(['Reaction time', s3(d.rt) + (d.red ? ' (red light)' : '')], ['60 ft', s3(d.sp[60])], ['330 ft', s3(d.sp[330])], ['1/8 mile', at(d.sp[660], d.mph[660])]);
    if (d.ft >= 1320) rows.push(['1000 ft', s3(d.sp[1000])], ['1/4 mile', home ? at(d.et, d.trap) : '-']);
    rows.push(['0-60 mph', s2(d.t60)], ['0-100 mph', s2(d.t100)]);
    if (d.shifts.length) rows.push(['Shifts', `${d.shifts.length} (avg at ${Math.round(d.shifts.reduce((a, b) => a + b, 0) / d.shifts.length * 100)}% of redline)`]);
    if (o) rows.push([`Opponent: ${o.name}`, o.fin != null ? `${at(o.et, o.trap)} (RT ${o.rt.toFixed(3)})` : '-']);
    if (info) {
      const { t60, t100, q, trap } = info.sp;
      rows.push([info.real ? 'Real-world figures' : `Class estimate (${info.tpl.n})`, [t60 && `0-60 ${t60} s`, t100 && `0-100 ${t100} s`, q && `1/4 ${q} s${trap ? ` @ ${trap} mph` : ''}`].filter(Boolean).join(' · ') || '-']);
    }
    let title = !home ? 'NO TIME' : 'RUN COMPLETE';
    if (d.red) title = 'RED LIGHT';
    if (o && home) title = d.red ? 'RED LIGHT: YOU LOSE' : won ? 'YOU WIN!' : 'YOU LOSE';
    const short = { head: d.red ? ['Red light'] : home ? [d.et.toFixed(3), 's'] : ['No time'], said: o && home ? (won ? 'You win' : 'You lose') : d.dn, facts: [home && ['Speed at the line', `${d.trap.toFixed(1)} mph`], d.rt != null && ['Reaction', s3(d.rt)]] };
    if (!home || d.red) return { title, short, earned: 0 };
    if (!save.drag || typeof save.drag !== 'object') save.drag = {};
    const id = `${c.car?.id || 'mustang'}|${d.ft}`, before = save.drag[id];
    if (!before || d.et < before) {
      save.drag[id] = Math.round(d.et * 1000) / 1000;
      if (before) short.said += ' \u00b7 New best'; // the time above is the record
      if (before) title = title === 'YOU LOSE' ? 'YOU LOSE (NEW BEST ET)' : 'NEW BEST ET!';
    }
    rows.push([`Best ET (${d.dn})`, s3(save.drag[id])]);
    return { title, short, earned: Math.round(d.ft / 1320 * 150 + (o?.fin != null && d.fin < o.fin ? 250 : 0)) };
  }
  function newLap() { return !!c.lap?.sbest && c.lbest?.t === c.lap.sbest; }
  function extras() {
    if (c.lap?.n) rows.push(['Laps completed', String(c.lap.n)], ['Best lap this run', lapTime(c.lap.sbest)], ['Lap record', c.lbest ? lapTime(c.lbest.t) : '-']);
    if (c.bestRun) rows.push(['Judged runs', `${c.zres.length}  (average ${Math.round(c.zres.reduce((a, b) => a + b, 0) / c.zres.length)} of 100)`], ['Best judged run', `${c.bestRun.total} of 100  (line ${c.bestRun.line}/40, angle ${c.bestRun.angle}/40, style ${c.bestRun.style}/20)`]);
    if (c.trk?.n) rows.push(['Jumps landed', `${c.trk.n}${c.trk.bestCombo > 1 ? `  (best combo x${c.trk.bestCombo})` : ''}`]);
  }
}
