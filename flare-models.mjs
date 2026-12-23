// Visible SSWM forecast labels only. HARP maxima are not disk probabilities.
// FLATE: Lim et al. (2019), doi:10.3847/1538-4357/ab45e7
// IFF: Kim et al. (2026), doi:10.3847/2041-8213/ae6cf8
// FLIMB: Lee et al. (2024), doi:10.3847/2041-8213/ad6b9b
import { renderedElements, fetchPanel } from './flame.mjs';

const models = ['flate', 'iff', 'flimb'];
const source = key => 'https://sswl.mgjeon.com/realtime/' + key;
const ageLimit = 6 * 3600000;
const futureTolerance = 5 * 60000;

function check(ok, what) {
  if (!ok) throw new Error('Invalid or unavailable '+what);
}

function one(list, match, what) {
  const hits = list.filter(match);
  check(hits.length === 1, what);
  return hits[0];
}

function inputTime(nodes, limb, now) {
  const label = limb ? /^AIA 94 (?:Å|Å)$/ : /^HMI LOS Magnetogram(?:\s*\([^()]+\))?$/i;
  const panel = one(nodes, n => label.test(n.children[0]?.text || '') &&
    n.children.some(c => c.tag === 'time'), 'input label');
  const clock = one(panel.children, n => n.tag === 'time', 'input time');
  const visible = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) UTC?$/.exec(clock.text);
  check(visible, 'input time format');
  const rounded = visible[1] + 'T' + visible[2] + '.000Z';
  const attr = clock.attrs.datetime || rounded;
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?(?:Z|\+00:00)$/.test(attr), 'UTC offset');
  // The AIA exposure can have a fractional second, while the visible UT
  // caption is rounded to a second. Preserve the exposure to millisecond precision.
  const stamp = Date.parse(attr);
  check(Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,19) === attr.slice(0,19) &&
    new Date(Math.round(stamp/1000)*1000).toISOString() === rounded, 'input clock consistency');
  const age = now.getTime() - stamp;
  check(age >= -futureTolerance && age <= ageLimit, 'input freshness');
  return new Date(stamp).toISOString();
}

function probability(row, label) {
  check(row.children.length === 2 && row.children[0].text === label &&
    row.children[1].tag === 'b', 'M+ label');
  const shown = row.children[1].text.replace(/\s/g, '');
  check(/^(?:<1|0|[1-9]\d?|100)%$/.test(shown), 'M+ percentage');
  return shown;
}

function regions(nodes) {
  const m_by_harp = {};
  for (const li of nodes.filter(n => n.tag === 'li' && 'data-harp' in n.attrs)) {
    const id = li.attrs['data-harp'];
    const card = one(li.children, n => n.tag === 'button', 'HARP card');
    check(/^[1-9]\d{0,8}$/.test(id) && card.children[0]?.text === 'HARP '+id &&
      !(id in m_by_harp), 'HARP identifier');
    const row = one(card.children, n => n.children[0]?.text === 'M+', 'HARP M+ row');
    check(!row.attrs.title || /24-hour probability of at least one M1\.0 or stronger flare/i.test(row.attrs.title),
      'M+ horizon');
    m_by_harp[id] = probability(row, 'M+');
  }
  const values = Object.values(m_by_harp);
  check(values.length, 'HARP forecasts');
  const max = Math.max(0, ...values.filter(v => v !== '<1%').map(v => parseInt(v,10)));
  const max_m_plus = !max && values.includes('<1%') ? '<1%' : max+'%';
  return {m_by_harp, region_count:values.length, max_m_plus};
}

function inputMode(nodes) {
  const modes = one(nodes, n => n.attrs['aria-label'] === 'SSWM/IFF input mode', 'IFF mode group');
  const buttons = modes.children.flatMap(n => n.tag === 'button' ? [n] : n.children);
  const selected = one(buttons, n => n.tag === 'button' && n.attrs['aria-pressed'] === 'true', 'IFF input mode');
  check(['Snapshot','Time series'].includes(selected.text), 'IFF mode label');
  return selected.text === 'Snapshot' ? 'snapshot' : 'time_series';
}

export function parseFlareModel(key, html, now = new Date()) {
  check(models.includes(key), 'model');
  const panel = one(renderedElements(html), n => n.attrs['data-model'] === key, 'model panel');
  const nodes = [];
  function visit(el) { nodes.push(el); el.children.forEach(visit); }
  visit(panel);
  one(nodes, n => n.attrs.id === 'model-heading' && n.text === 'SSWM/'+key.toUpperCase(), 'model heading');
  check(!nodes.some(n => n.attrs['data-follow-latest'] === 'false' ||
    n.attrs['data-playback-playing'] === 'true'), 'live frame');
  const limb = key === 'flimb';
  const result = {source:source(key), generated_at:now.toISOString(),
    input_at:inputTime(nodes,limb,now), horizon_hours:24};
  if (limb) {
    // This single value covers both limbs combined. Never treat it as a
    // separate region, or add it to any active-region probability.
    const gauge = one(nodes, n => n.attrs['aria-label'] === 'Whole-limb 24-hour M1.0+ flare probability',
      'whole-limb forecast');
    const bar = one(gauge.children, n => n.children[0]?.text === 'M+ Limb', 'limb row');
    return {...result,limb_m_plus:probability(bar,'M+ Limb')};
  }
  if (key === 'iff') result.input_mode = inputMode(nodes);
  return {...result,...regions(nodes)};
}

export async function collectFlareModels() {
  const pairs = await Promise.all(models.map(async key => {
    try {
      const html = await fetchPanel(source(key));
      return [key,parseFlareModel(key,html)];
    } catch (error) {
      console.warn('SSWM/'+key.toUpperCase()+' unavailable:',error.message);
      return [key,null];
    }
  }));
  return Object.fromEntries(pairs);
}
