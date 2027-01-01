import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
const env = process.env;
const missing = ['SUPABASE_URL','SUPABASE_SECRET_KEY','APP_SECRET'].filter(k => !env[k]);
let db;
const OPEN = Date.parse('2027-01-08T16:00:00+05:30'), CLOSE = Date.parse('2027-01-09T19:00:00+05:30');
const hmac = s => crypto.createHmac('sha256', env.APP_SECRET).update(String(s)).digest('hex');

// One line per flower. The last task on each line is its Bonus task.
const rows = s => s.split('\n').map(l => l.split('|'));
const GROUPS = rows(`Is a 2026-27 club president|Speaks Maithili|Has three children|Knows how to make litti chokha|Goes on morning walks (daily)|Shares your birth month|Has attended a Rotary Institute|Belongs to the Host Club|Is a Major Donor
Is a 2026-27 club secretary|Speaks Bhojpuri|Has at least 1 grandchild|Visited the Deoghar temple in the last year|Prefers chai to coffee|Came with their partner and kids (the whole family)|Has led a project for their club|Has studied abroad|Is or was an assistant governor
Joined Rotary in the last 3 years|Speaks Magahi|Has attended an RI Convention|Celebrates Chhath at home|Does yoga|Can name at least 5 Amitabh Bachchan movies|Attended the last conference in Goa|Is under 40|Has been a Rotarian for 25+ years
Is part of the District team|Speaks 4+ languages|Has 2 daughters|Has visited Nalanda University|Has visited at least 15 states in India|Has travelled abroad in the past year|Has organised a health camp or blood donation drive|Was a Rotaractor or Interactor|Has been an RIPR
Is wearing a Rotary pin|Has seen the Burj Khalifa|Has 2 sons|Has served as a conference aide|Grows plants at home|Plays cricket or badminton|Has donated blood (more than once)|Is 60+ and going strong|Has been club president twice
Has planted trees with their club|Is a doctor|Has a family member in Rotary|Has visited Kashmir|Is in a 100% Paul Harris Fellow club|Has the same first initial as you|Has sponsored a new member|Has been married 25+ years|Is a Paul Harris Fellow
Has attended another club's meeting|Has done a rural project in Bihar or Jharkhand|Has a grandchild under 5|Is an artist|Has been on a toy train|Can whistle a tune|Has worked on a school project|Was born in the 1970s|Has started a TRF endowment fund
Knows the Four-Way Test|Has hosted a visiting NID team at home|Has three or more siblings|Has seen the Taj Mahal|Plays a musical instrument|Lives in a different state from you|Has hosted a club event|Has children working in another city|Has started a Global Grant project
Has served on a club committee|Can sing a Chhath song|Is the eldest child|Has visited the Northeast|Loves hosting guests|Has worn traditional dress to a Rotary event|Has attended a district assembly|Has a family business|Is a district officer this year
Can name the Rotary International President and Directors|Has a Rotary friend abroad|Has a pet|Has been to Parasnath|Has visited 10+ countries|Has a birthday this month|Has attended 3+ conferences|Is attending their first conference|Is a past district governor`);
const HINDI = rows(`2026-27 के क्लब अध्यक्ष हैं|मैथिली बोलते हैं|तीन बच्चे हैं|लिट्टी चोखा बनाना जानते हैं|रोज़ सुबह टहलते हैं|आपके जन्म वाले महीने में जन्मे हैं|रोटरी इंस्टीट्यूट में भाग लिया है|होस्ट क्लब के सदस्य हैं|मेजर डोनर हैं
2026-27 के क्लब सचिव हैं|भोजपुरी बोलते हैं|कम से कम एक पोता-पोती या नाती-नातिन है|पिछले एक साल में देवघर मंदिर गए हैं|कॉफ़ी से ज़्यादा चाय पसंद है|जीवनसाथी और बच्चों (पूरे परिवार) के साथ आए हैं|अपने क्लब के किसी प्रोजेक्ट का नेतृत्व किया है|विदेश में पढ़ाई की है|सहायक गवर्नर हैं या रह चुके हैं
पिछले 3 साल में रोटरी से जुड़े हैं|मगही बोलते हैं|RI कन्वेंशन में भाग लिया है|घर पर छठ मनाते हैं|योग करते हैं|अमिताभ बच्चन की कम से कम 5 फ़िल्मों के नाम बता सकते हैं|गोवा के पिछले कॉन्फ्रेंस में आए थे|उम्र 40 से कम है|25 साल से अधिक से रोटेरियन हैं
डिस्ट्रिक्ट टीम में हैं|4 या अधिक भाषाएँ बोलते हैं|2 बेटियाँ हैं|नालंदा विश्वविद्यालय देखा है|भारत के कम से कम 15 राज्य घूमे हैं|पिछले एक साल में विदेश यात्रा की है|स्वास्थ्य या रक्तदान शिविर आयोजित किया है|रोटरैक्टर या इंटरैक्टर रहे हैं|RIPR रह चुके हैं
रोटरी पिन लगाए हुए हैं|बुर्ज खलीफ़ा देखा है|2 बेटे हैं|कॉन्फ्रेंस एड रह चुके हैं|घर में पौधे लगाते हैं|क्रिकेट या बैडमिंटन खेलते हैं|एक से अधिक बार रक्तदान किया है|60+ हैं और पूरे जोश में हैं|दो बार क्लब अध्यक्ष रहे हैं
अपने क्लब के साथ पेड़ लगाए हैं|डॉक्टर हैं|परिवार में कोई और भी रोटरी में है|कश्मीर घूमे हैं|100% पॉल हैरिस फ़ेलो क्लब में हैं|नाम का पहला अक्षर आपके जैसा है|किसी नए सदस्य को जोड़ा है|शादी को 25 साल से अधिक हो गए हैं|पॉल हैरिस फ़ेलो हैं
किसी दूसरे क्लब की बैठक में गए हैं|बिहार या झारखंड में ग्रामीण प्रोजेक्ट किया है|5 साल से छोटा पोता-पोती या नाती-नातिन है|कलाकार हैं|टॉय ट्रेन में बैठे हैं|सीटी से धुन बजा सकते हैं|स्कूल प्रोजेक्ट पर काम किया है|1970 के दशक में जन्मे हैं|TRF एंडोमेंट फ़ंड शुरू किया है
फ़ोर-वे टेस्ट जानते हैं|आई हुई NID टीम की घर पर मेज़बानी की है|तीन या अधिक भाई-बहन हैं|ताजमहल देखा है|कोई वाद्य यंत्र बजाते हैं|आपसे अलग राज्य में रहते हैं|क्लब के किसी कार्यक्रम की मेज़बानी की है|बच्चे दूसरे शहर में काम करते हैं|ग्लोबल ग्रांट प्रोजेक्ट शुरू किया है
क्लब की किसी समिति में रहे हैं|छठ गीत गा सकते हैं|घर की सबसे बड़ी संतान हैं|पूर्वोत्तर भारत घूमे हैं|मेहमाननवाज़ी पसंद है|रोटरी कार्यक्रम में पारंपरिक पोशाक पहनी है|डिस्ट्रिक्ट असेंबली में भाग लिया है|पारिवारिक व्यवसाय है|इस साल डिस्ट्रिक्ट अधिकारी हैं
RI अध्यक्ष और निदेशकों के नाम बता सकते हैं|विदेश में कोई रोटरी मित्र है|घर में पालतू जानवर है|पारसनाथ गए हैं|10 से अधिक देश घूमे हैं|इसी महीने जन्मदिन है|3 या अधिक कॉन्फ्रेंस में भाग लिया है|पहली बार कॉन्फ्रेंस में आए हैं|पूर्व डिस्ट्रिक्ट गवर्नर हैं`);
const club = c => c.toLowerCase().replace(/rotary club of|rc of|[^a-z0-9]/g, '');

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// task id = flower*9 + index; index 8 is the Bonus, placed in the centre
const makeGrid = () => { const [b, ...rest] = shuffle([...Array(10).keys()]).slice(0, 9);
  const g = rest.map(f => f * 9 + Math.floor(Math.random() * 8)); g.splice(4, 0, b * 9 + 8); return g; };
const task = id => ({ flower: Math.floor(id / 9), bonus: id % 9 === 8, en: GROUPS[Math.floor(id / 9)][id % 9], hi: HINDI[Math.floor(id / 9)][id % 9] });
const ok = r => { if (r.error) throw r.error; return r.data; };

async function state(me) {
  const p = ok(await db.from('players').select('name,club,grid').eq('id', me).single());
  const meets = ok(await db.from('meets').select('id,person_id,tile,path').eq('player_id', me).order('created_at'));
  const urls = meets.length ? ok(await db.storage.from('selfies').createSignedUrls(meets.map(m => m.path), 86400)) : [];
  return { me, name: p.name, club: p.club, tiles: p.grid.map(task), meets: meets.map((m, i) => ({ id: m.id, person: m.person_id, tile: m.tile, url: urls[i].signedUrl })) };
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
      const two = ok(await db.from('players').select('club').in('id', [b.id, b.person]));
      if (two.length === 2 && club(two[0].club) === club(two[1].club) && club(two[0].club) !== 'guest') return fail('Pick someone from a different club.');
      const hash = crypto.createHash('sha256').update(img).digest('hex');
      const mine = ok(await db.from('meets').select('person_id,tile,hash').eq('player_id', b.id));
      // A retry of an upload that already worked counts as success
      if (mine.some(m => m.hash === hash && m.person_id === b.person && m.tile === b.tile)) return res.json(await state(b.id));
      if (mine.some(m => m.person_id === b.person)) return fail('You have already added this person.');
      if (mine.some(m => m.hash === hash)) return fail('This photo is already on another tile.');
      if (mine.length >= 21) return fail('You have reached 21 people. Remove one to add another.');
      if (!Number.isInteger(b.tile) || b.tile < 0 || b.tile > 8) return fail('Choose a tile.');
      const t = task(p.grid[b.tile]), path = `${b.id}/${crypto.randomUUID()}.jpg`;
      ok(await db.storage.from('selfies').upload(path, img, { contentType: 'image/jpeg' }));
      const r = await db.from('meets').insert({ player_id: b.id, person_id: b.person, tile: b.tile, task: t.en, bonus: t.bonus, path, hash });
      if (r.error) { await db.storage.from('selfies').remove([path]); throw r.error; }
      return res.json(await state(b.id));
    }
    return fail('Unknown request.');
  } catch (e) { console.error(e); return fail('Something went wrong' + (env.TEST_MODE === 'true' ? ': ' + e.message : '. Please try again.'), 500); }
}
