#!/usr/bin/env node
/**
 * Builds assets/images/daily/_registry.json: the single source of truth for
 * which image belongs to which surface, so a reused image is detectable.
 *
 * Rule: no image may be used twice anywhere. Each sign has its own
 * element-correct image, each sky effect has its own, and every article cover
 * is unique.
 *
 * Run: node scripts/image-registry.mjs
 * Then: git diff assets/images/daily/_registry.json to see collisions.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dailyDir = path.join(root, 'assets/images/daily');
const jsPath = path.join(root, 'assets/js/home-daily-moonly.js');
const featuredPath = path.join(root, 'assets/data/featured-content.json');
const outPath = path.join(dailyDir, '_registry.json');

const ELEMENTS = ['fire', 'earth', 'air', 'water', 'fire', 'earth', 'air', 'water', 'fire', 'earth', 'air', 'water'];
const PLANET_ORDER = ['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const js = fs.readFileSync(jsPath, 'utf8');

// The registry has to build on any revision of the site, including one where the
// sign and planet maps have not landed yet. Each read is optional: when a shape
// is missing we keep the entry that is already in the registry, so the file never
// depends on a design change being merged first.
const previous = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : null;

const splitList = (s) => s.split(',').map((x) => x.trim().replace(/^'|'$/g, '')).filter(Boolean);

function grab(re) {
  const m = js.match(re);
  return m ? m[1] : null;
}

function readSignImages() {
  const raw = grab(/SIGNIMG\s*=\s*\[([^\]]+)\]/);
  if (raw) return splitList(raw);
  const prev = (previous && previous.signs) || [];
  if (prev.length) return prev.map((s) => s.image).filter(Boolean);
  return [];
}

function readPlanetImages() {
  const out = {};
  const raw = grab(/PLIMG\s*=\s*\{([^}]+)\}/);
  if (raw) {
    for (const pair of raw.split(',')) {
      const [k, v] = pair.split(':');
      if (k && v) out[k.trim()] = v.trim().replace(/^'|'$/g, '');
    }
    return out;
  }
  for (const p of (previous && previous.planets) || []) {
    if (p && p.planet && p.image) out[p.planet] = p.image;
  }
  return out;
}

const signImages = readSignImages();
const planetImages = readPlanetImages();

const signNames = splitList(grab(/var DS\s*=\s*\[([^\]]+)\]/) || '');

const featured = JSON.parse(fs.readFileSync(featuredPath, 'utf8'));
const articles = (featured.articles || []).map((a) => ({
  slug: a.slug || a.id,
  cover: a.coverImage || '',
}));

const files = new Set(
  fs.readdirSync(dailyDir)
    .filter((f) => f.endsWith('.jpg') && !f.endsWith('-hd.jpg'))
    .map((f) => f.slice(0, -4)),
);

const base = (p) => path.basename(p).replace(/\.(jpg|png|webp)$/i, '');
const inDaily = (p) => /assets\/images\/daily\//.test(p);

const used = new Map(); // image -> [surfaces]
const claim = (img, where) => {
  if (!used.has(img)) used.set(img, []);
  used.get(img).push(where);
};

const signs = signImages.map((img, i) => {
  const name = signNames[i]
    || (previous && previous.signs && previous.signs[i] && previous.signs[i].sign)
    || String(i);
  claim(img, 'sign:' + name);
  return { index: i, sign: name, element: ELEMENTS[i] || '', image: img, exists: files.has(img) };
});

const planets = PLANET_ORDER.filter((k) => planetImages[k]).map((k) => {
  claim(planetImages[k], 'planet:' + k);
  return { planet: k, image: planetImages[k], exists: files.has(planetImages[k]) };
});

for (const a of articles) {
  if (!a.cover) continue;
  if (!inDaily(a.cover)) continue;
  claim(base(a.cover), 'article:' + a.slug);
}

const collisions = [...used.entries()]
  .filter(([, where]) => where.length > 1)
  .map(([image, where]) => ({ image, usedBy: where }));

const articleImages = new Set(articles.filter((a) => inDaily(a.cover)).map((a) => base(a.cover)));
const assigned = new Set([...signImages, ...Object.values(planetImages)]);
const free = [...files].filter((f) => !assigned.has(f) && !articleImages.has(f)).sort();

const missing = [
  ...signs.filter((s) => !s.exists).map((s) => 'sign:' + s.sign + ' -> ' + s.image),
  ...planets.filter((p) => !p.exists).map((p) => 'planet:' + p.planet + ' -> ' + p.image),
];

// for each collision, offer free images nobody has claimed yet, so a swap is mechanical
let cursor = 0;
const collisionsWithSwaps = collisions.map((c) => {
  const swapCandidates = free.slice(cursor, cursor + 3);
  cursor += 3;
  return { ...c, swapCandidates };
});

const registry = {
  version: 1,
  sourceMapsFound: {
    SIGNIMG: /SIGNIMG\s*=\s*\[/.test(js),
    PLIMG: /PLIMG\s*=\s*\{/.test(js),
  },
  generatedAt: new Date().toISOString().slice(0, 10),
  rule: 'no image may be used twice anywhere: every sign is element-correct and unique, every sky effect has its own image, every article cover is unique',
  source: {
    signs: 'assets/js/home-daily-moonly.js SIGNIMG',
    planets: 'assets/js/home-daily-moonly.js PLIMG',
    articles: 'assets/data/featured-content.json coverImage',
  },
  signs,
  planets,
  articles,
  free,
  collisions: collisionsWithSwaps,
  missingFiles: missing,
};

fs.writeFileSync(outPath, JSON.stringify(registry, null, 1) + '\n');

console.log('images in library:', files.size);
console.log('signs:', signs.length, 'planets:', planets.length, 'articles using daily images:', articleImages.size);
console.log('free for new work:', free.length);
if (missing.length) {
  console.log('\nMISSING FILES:');
  for (const m of missing) console.log('  ' + m);
}
if (collisions.length) {
  console.log('\nCOLLISIONS (' + collisions.length + '):');
  for (const c of collisions) console.log('  ' + c.image + ' <- ' + c.usedBy.join(', '));
} else {
  console.log('\nno collisions');
}
console.log('\nwrote ' + path.relative(root, outPath));
