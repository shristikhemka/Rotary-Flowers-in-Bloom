import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
const env = process.env;
const missing = ['SUPABASE_URL','SUPABASE_SECRET_KEY','APP_SECRET'].filter(k => !env[k]);
let db;
const OPEN = Date.parse('2027-01-08T16:00:00+05:30'), CLOSE = Date.parse('2027-01-09T19:00:00+05:30');
const hmac = s => crypto.createHmac('sha256', env.APP_SECRET).update(String(s)).digest('hex');

// One line per flower. The last task on each line is its Bonus task.
const GROUPS = `Is a club president|Speaks Maithili|Has two children|Loves litti chokha|Is a morning walker|Shares your birth month|Has attended a Rotary Institute|Has helped organise a conference|Is a Major Donor
Is a club secretary|Speaks Bhojpuri|Is a grandparent|Has been to Deoghar|Prefers chai to coffee|Has their spouse here|Has volunteered at a polio drive|Has studied abroad|Is or was an assistant governor
Joined Rotary in the last 2 years|Speaks Magahi|Has attended an RI Convention|Celebrates Chhath at home|Does yoga|Loves old Hindi songs|Has attended an earlier conference|Is under 40|Has been a Rotarian for 25+ years
Is a club treasurer|Loves dhuska|Has a daughter|Has visited Nalanda|Loves cooking|Has been to Kanyakumari|Has organised a health camp|Was a Rotaractor or Interactor|Has been an RIPR
Is wearing a Rotary pin|Has seen Burj Khalifa|Has 2 sons|Has served as a conference aide|Grows plants at home|Plays cricket or badminton|Has donated blood|Is 60+ and going strong|Has been club president twice
Has planted trees with their club|Speaks 3+ languages|Has a family member in Rotary|Has visited Kashmir|Is in a 100% Paul Harris Fellow club|Has the same first initial as you|Has sponsored a new member|Has been married 25+ years|Is a Paul Harris Fellow
Has visited another club's meeting|Has done a rural project in Bihar or Jharkhand|Has a grandchild under 5|Owns something in Madhubani art|Has been on a toy train|Can whistle a tune|Has worked on a school project|Was born in the 1970s|Has started a TRF endowment fund
Knows the Four-Way Test|Has hosted a Rotarian at home|Has three or more siblings|Has seen the Taj Mahal|Plays a musical instrument|Lives in a different state from you|Has hosted a club event|Has children working in another city|Has started a Global Grant project
Has served on a club committee|Can sing a Chhath song|Is the eldest child|Has visited the Northeast|Loves hosting guests|Has worn traditional dress to a Rotary event|Has attended a district assembly|Has a family business|Is a district officer this year
Has a Rotary story to tell|Has a Rotary friend abroad|Has a pet|Has been to Parasnath|Has visited 10+ states|Has a birthday this month|Has attended 3+ conferences|Is attending with family|Is a past district governor`.split('\n').map(l => l.split('|'));

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// task id = flower*9 + index; index 8 is the Bonus, placed in the centre
const makeGrid = () => { const [b, ...rest] = shuffle([...Array(10).keys()]).slice(0, 9);
  const g = rest.map(f => f * 9 + Math.floor(Math.random() * 8)); g.splice(4, 0, b * 9 + 8); return g; };
const task = id => ({ flower: Math.floor(id / 9), bonus: id % 9 === 8, text: GROUPS[Math.floor(id / 9)][id % 9] });
const ok = r => { if (r.error) throw r.error; return r.data; };

async function state(me) {
  const p = ok(await db.from('players').select('name,club,grid').eq('id', me).single());
  const meets = ok(await db.from('meets').select('id,person_id,tile,path').eq('player_id', me).order('created_at'));
  const urls = meets.length ? ok(await db.storage.from('selfies').createSignedUrls(meets.map(m => m.path), 86400)) : [];
  return { me, name: p.name, tiles: p.grid.map(task), meets: meets.map((m, i) => ({ id: m.id, person: m.person_id, tile: m.tile, url: urls[i].signedUrl })) };
}

export default async function handler(req, res) {
  const fail = (error, code = 400) => res.status(code).json({ error });
  try {
    if (missing.length) return fail('Missing in Vercel: ' + missing.join(', ') + '. Add them, then redeploy.', 400);
    db ||= createClient(env.SUPABASE_URL.trim(), env.SUPABASE_SECRET_KEY.trim());
    if (req.method === 'GET') {
      const r = await db.from('players').select('id', { count: 'exact', head: true });
      if (r.error) return fail('Database problem: ' + (r.error.message || 'check SUPABASE_URL, SUPABASE_SECRET_KEY and that setup.sql was run') + ' (status ' + r.status + ')', 500);
      return res.json({ ok: true, players: r.count });
    }
    const b = req.body || {};
    if (b.action === 'people') {
      let all = [];
      for (let i = 0; ; i += 1000) { const d = ok(await db.from('players').select('id,name,club').order('name').range(i, i + 999)); all = all.concat(d); if (d.length < 1000) break; }
      return res.json({ people: all });
    }
    if (b.action === 'register') {
      const name = String(b.name || '').trim().replace(/\s+/g, ' ').slice(0, 60), club = String(b.club || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (!name || !club) return fail('Enter your name and club.');
      if (!/^\d{4}$/.test(b.pin)) return fail('Choose a 4-digit PIN.');
      const like = s => s.replace(/[\\%_]/g, '\\$&');
      if (ok(await db.from('players').select('id').ilike('name', like(name)).ilike('club', like(club))).length) return fail('That name is already listed. Search for it above, or ask the help desk.');
      const { id } = ok(await db.from('players').insert({ name, club, grid: makeGrid() }).select('id').single());
      const pin = hmac(id + ':' + b.pin);
      ok(await db.from('players').update({ pin }).eq('id', id));
      return res.json({ id, token: hmac('t' + pin), ...(await state(id)) });
    }
    if (b.action === 'login') {
      if (!/^\d{4}$/.test(b.pin)) return fail('Enter a 4-digit PIN.');
      const p = ok(await db.from('players').select('*').eq('id', b.id).single());
      if (p.fails >= 10) return fail('Too many tries. Ask the help desk to reset your PIN.', 403);
      const pin = hmac(p.id + ':' + b.pin);
      if (p.pin && p.pin !== pin) { ok(await db.from('players').update({ fails: p.fails + 1 }).eq('id', p.id)); return fail('Wrong PIN for this name.', 403); }
      ok(await db.from('players').update({ pin, fails: 0, grid: p.grid || makeGrid() }).eq('id', p.id));
      return res.json({ token: hmac('t' + pin), ...(await state(p.id)) });
    }
    const p = ok(await db.from('players').select('pin,grid').eq('id', b.id).single());
    if (!p.pin || b.token !== hmac('t' + p.pin)) return fail('Please log in again.', 401);
    if (b.action === 'state') return res.json(await state(b.id));
    const now = Date.now();
    if (env.TEST_MODE !== 'true' && (now < OPEN || now > CLOSE)) return fail('The game is open from 4 pm on 8 January to 7 pm on 9 January.');
    if (b.action === 'remove') {
      const m = ok(await db.from('meets').delete().eq('id', b.meet).eq('player_id', b.id).select('path'));
      if (m.length) ok(await db.storage.from('selfies').remove([m[0].path]));
      return res.json(await state(b.id));
    }
    if (b.action === 'add') {
      if (b.person === b.id) return fail('Pick someone other than yourself.');
      const img = Buffer.from(b.photo || '', 'base64');
      if (!img.length || img.length > 2e6 || img[0] !== 0xff || img[1] !== 0xd8) return fail('That photo could not be read. Try another.');
      const hash = crypto.createHash('sha256').update(img).digest('hex');
      const mine = ok(await db.from('meets').select('person_id,tile,hash').eq('player_id', b.id));
      // A retry of an upload that already worked counts as success
      if (mine.some(m => m.hash === hash && m.person_id === b.person && m.tile === b.tile)) return res.json(await state(b.id));
      if (mine.some(m => m.person_id === b.person)) return fail('You have already added this person.');
      if (mine.some(m => m.hash === hash)) return fail('This photo is already on another tile.');
      if (mine.length >= 20) return fail('You have reached 20 people. Remove one to add another.');
      if (!Number.isInteger(b.tile) || b.tile < 0 || b.tile > 8) return fail('Choose a tile.');
      const t = task(p.grid[b.tile]), path = `${b.id}/${crypto.randomUUID()}.jpg`;
      ok(await db.storage.from('selfies').upload(path, img, { contentType: 'image/jpeg' }));
      const r = await db.from('meets').insert({ player_id: b.id, person_id: b.person, tile: b.tile, task: t.text, bonus: t.bonus, path, hash });
      if (r.error) { await db.storage.from('selfies').remove([path]); throw r.error; }
      return res.json(await state(b.id));
    }
    return fail('Unknown request.');
  } catch (e) { console.error(e); return fail('Something went wrong' + (env.TEST_MODE === 'true' ? ': ' + e.message : '. Please try again.'), 500); }
}
