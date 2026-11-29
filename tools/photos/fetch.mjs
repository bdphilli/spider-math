// Downloads freely licensed photo candidates from Wikimedia Commons for every subject in subjects.json.
// Needs Node 18+ and internet. Usage: node tools/photos/fetch.mjs [outDir=photo-candidates] [perSubject=6]
// Output: <outDir>/<id>/<n>.jpg (640 px wide) and <outDir>/<id>/meta.json with license and author.
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] || 'photo-candidates';
const per = Number(process.argv[3] || 6);
const subjects = JSON.parse(fs.readFileSync(new URL('./subjects.json', import.meta.url)));
const UA = 'SpiderMathPhotoFetcher/1.0 (educational kids app)';
const FREE = /^(cc0|public domain|pd\b|cc[ -]by(-sa)?[ -]\d)/i;
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ format: 'json', ...params });
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  return r.json();
}

for (const [id, queries] of Object.entries(subjects)) {
  const dir = path.join(out, id);
  fs.mkdirSync(dir, { recursive: true });
  const found = [];
  for (const q of queries) {
    if (found.length >= per) break;
    const j = await api({ action: 'query', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: 6, gsrlimit: 40, prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: 640 });
    const pages = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index);
    for (const p of pages) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const m = ii.extmetadata || {};
      const license = strip(m.LicenseShortName?.value);
      if (!FREE.test(license) || !/jpeg|png/.test(ii.mime) || ii.width < 640) continue;
      if (found.some((f) => f.title === p.title)) continue;
      found.push({ title: p.title, source: ii.descriptionurl, thumb: ii.thumburl, license, licenseUrl: m.LicenseUrl?.value || '', artist: strip(m.Artist?.value).slice(0, 120), width: ii.width, height: ii.height, description: strip(m.ImageDescription?.value).slice(0, 200) });
      if (found.length >= per) break;
    }
    await sleep(300);
  }
  for (let i = 0; i < found.length; i++) {
    const r = await fetch(found[i].thumb, { headers: { 'User-Agent': UA } });
    if (!r.ok) { found[i].error = r.status; continue; }
    found[i].file = `${i}.jpg`;
    fs.writeFileSync(path.join(dir, found[i].file), Buffer.from(await r.arrayBuffer()));
    await sleep(250);
  }
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(found, null, 2));
  console.log(id.padEnd(18), found.filter((f) => f.file).length, 'photos');
}
