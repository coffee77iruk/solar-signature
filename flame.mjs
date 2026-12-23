// SSWM/FLAME, Kyung Hee University. Lim et al. (2025), doi:10.5303/JKAS.2025.58.2.197.
// The displayed maximum is conditional on a flare. Each percentage is the
// highest displayed single-HARP probability, not a combined disk probability.
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';

const source = 'https://sswl.mgjeon.com/realtime/flame';
const limit = 8 * 1024 * 1024;
const check = (ok, message) => { if (!ok) throw new Error(message); };

function unescapeText(value) {
  const named = {lt:'<', gt:'>', plus:'+', nbsp:' ', amp:'&', percnt:'%'};
  return value.replace(/&(lt|gt|plus|nbsp|amp|percnt|#\d{1,7}|#x[\da-f]{1,6});/gi, (_,key) => {
    key = key.toLowerCase();
    if (key[0] !== '#') return named[key];
    const code = key[1] === 'x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : '';
  });
}

// Only read an inert, server-rendered main panel. Never execute source code
// or interpret hydration data, embedded chart attributes, or image URLs.
export function renderedElements(html) {
  check(typeof html === 'string' && Buffer.byteLength(html) <= limit,'Invalid page size');
  const publicHTML = html
    .replace(/<(script|style|svg|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'')
    .replace(/<!--[\s\S]*?-->/g,'');
  const mains = [...publicHTML.matchAll(/<main\b[^>]*>[\s\S]*?<\/main\s*>/gi)];
  check(mains.length === 1,'Expected one main panel');
  const stack = [], visible = [];
  const token = /<\/?[\w:-]+(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+/gy;
  const body = mains[0][0];
  let match, pos = 0;
  while ((match = token.exec(body))) {
    pos = token.lastIndex;
    const raw = match[0], parent = stack.at(-1);
    if (raw[0] !== '<') {
      if (parent && !parent.hidden) parent.text += unescapeText(raw);
      continue;
    }
    const tag = raw.match(/^<\/?([\w:-]+)/)[1].toLowerCase();
    if (raw[1] === '/') {
      const node = stack.pop();
      check(node?.tag === tag,'Unbalanced panel markup');
      if (node.hidden) continue;
      node.text = node.text.replace(/\s+/g,' ').trim();
      if (stack.length) stack.at(-1).text += ' ' + node.text + ' ';
      visible.push(node);
      continue;
    }
    const attrs = Object.create(null);
    for (const a of raw.matchAll(/\s+([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    }
    const hidden = parent?.hidden || 'hidden' in attrs || attrs['aria-hidden']==='true'
      || /(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(attrs.style || '');
    if (tag==='br' && parent) parent.text += ' ';
    if (/^(?:br|img|hr|source|wbr|input|area|base|col|embed|link|meta|param|track)$/.test(tag) || raw.endsWith('/>')) continue;
    check(stack.length < 96,'Invalid panel nesting');
    const node = {tag, attrs, hidden, text:'', children:[]};
    if (parent && !hidden) parent.children.push(node);
    stack.push(node);
  }
  check(pos===body.length && stack.length===0,'Incomplete model panel');
  return visible;
}

function only(nodes, what) {
  check(nodes.length===1,'Expected one '+what);
  return nodes[0];
}

function probability(card, letter) {
  const cells = card.children.filter(el => el.children[0]?.text === letter+'+');
  if (cells.length!==1) return null;
  const cell = cells[0];
  if (cell.children.length!==2 || cell.children[1].tag!=='b') return null;
  const value = cell.children[1].text.replace(/\s/g,'');
  // Preserve the actual display precision. Never turn an inequality into 1%.
  if (value==='<1%') return value;
  return /^(?:0|[1-9]\d?|100)%$/.test(value) ? value : null;
}

function highest(values) {
  if (!values.length || values.includes(null)) return null;
  const below = values.includes('<1%');
  const max = Math.max(0,...values.filter(v=>v!=='<1%').map(v=>parseInt(v,10)));
  return max===0 && below ? '<1%' : max+'%';
}

function regionMaxima(nodes) {
  const regions = new Set(), m = [], c = [], byRegion = {};
  const missing = {max_m_plus:null, max_c_plus:null};
  for (const li of nodes.filter(n => n.tag==='li' && 'data-harp' in n.attrs)) {
    const id = li.attrs['data-harp'];
    const card = li.children.find(n => n.tag==='button');
    if (!/^\d+$/.test(id) || regions.has(id) || card?.children[0]?.text !== 'HARP '+id) return missing;
    regions.add(id);
    const major = probability(card,'M'), minor = probability(card,'C');
    if (major && minor && parseInt(major,10) > (minor==='<1%' ? 0 : parseInt(minor,10))) return missing;
    m.push(major);
    c.push(minor);
    byRegion[id] = major;
  }
  return {max_m_plus:highest(m), max_c_plus:highest(c),m_by_harp:byRegion};
}

export function extractForecast(html, now = new Date()) {
  const nodes = renderedElements(html);
  const model = only(nodes.filter(n=>n.attrs['data-model']==='flame'),'FLAME section');
  check(nodes.some(n=>n.attrs.id==='model-heading' && /^SSWM\s*\/\s*FLAME$/i.test(n.text)),
        'Unrecognized model heading');
  const scoped = [];
  function visit(el) { scoped.push(el); el.children.forEach(visit); }
  visit(model);
  const summary = only(scoped.filter(n => n.attrs['aria-label']==='GOES X-ray summary'),'X-ray summary');
  const box = only(summary.children.filter(n =>
    /^Next\s+24\s*h\s+max\s*\(Forecast\)$/i.test(n.children[0]?.text || '')),'next 24h forecast');
  const strength = only(box.children.filter(n=>n.tag==='strong'),'forecast value').text;
  check(/^(?:[ABCM][1-9]|X[1-9]\d{0,2})(?:\.\d{1,2})?$/.test(strength),'Invalid forecast class');

  // The displayed HMI timestamp is a proxy for the age of the inputs. It is
  // neither the clock at the top of the page nor a claimed model issue time.
  const hmi = only(scoped.filter(n => /^HMI LOS Magnetogram(?:\s*\([^()]+\))?$/i.test(n.children[0]?.text || '')
    && n.children.some(child=>child.tag==='time')),'HMI input');
  const time = only(hmi.children.filter(n=>n.tag==='time'),'HMI timestamp');
  const match = /^(\d{4}-\d{2}-\d{2}) (\d\d:\d\d:\d\d) UTC?$/.exec(time.text);
  check(match,'HMI input must use UT');
  const stamp = match[1]+'T'+match[2]+'.000Z';
  const ms = Date.parse(stamp);
  check(Number.isFinite(ms) && new Date(ms).toISOString()===stamp &&
    ms >= Date.UTC(2010,0,1) && ms<=now.getTime()+300000,'Invalid HMI input date');
  if (time.attrs.datetime) {
    check(/(?:Z|\+00:00)$/i.test(time.attrs.datetime) && Date.parse(time.attrs.datetime)===ms,
          'Conflicting HMI timestamps');
  }
  return {source, generated_at:now.toISOString(), input_at:stamp,
    max_class:strength, horizon_hours:24, ...regionMaxima(scoped)};
}

export async function fetchPanel(url) {
  check(/^https:\/\/sswl\.mgjeon\.com\/realtime\/(?:flame|flate|iff|flimb|aespa|aieflux)$/.test(url),'Unexpected model URL');
  const response = await fetch(url, {
    redirect:'error', credentials:'omit', signal:AbortSignal.timeout(15000),
    headers:{accept:'text/html'}
  });
  check(response.status===200 && /^text\/html(?:;|$)/i.test(response.headers.get('content-type') || ''),
        'Unexpected forecast response (HTTP '+response.status+')');
  const chunks = [];
  let total = 0;
  for await (const chunk of response.body) {
    total += chunk.length;
    check(total<=limit,'Oversized forecast page');
    chunks.push(chunk);
  }
  return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
}

export async function fetchForecast() {
  return extractForecast(await fetchPanel(source));
}

async function main(args) {
  check(args.length===2 && args[0]==='--output' && args[1],
        'Usage: node flame.mjs --output site/forecast.json');
  const target = resolve(args[1]);
  const result = await fetchForecast();
  await mkdir(dirname(target),{recursive:true});
  const temp = target+'.'+randomUUID()+'.tmp';
  try {
    await writeFile(temp,JSON.stringify(result)+'\n',{flag:'wx'});
    await rename(temp,target);
  } finally {
    await rm(temp,{force:true});
  }
  console.log('FLAME snapshot saved. HMI input:',result.input_at);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error=>{
    console.error('FLAME forecast not updated:',error.message,error.cause?.code || '');
    process.exitCode=1;
  });
}
