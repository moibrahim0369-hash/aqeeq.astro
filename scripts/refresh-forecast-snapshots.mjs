#!/usr/bin/env node
// Refresh only the dated public fallback; do not regenerate layouts or other readings.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SIGNS } from './lib/forecast-navigation.mjs';
import { buildForecastSnapshots } from './lib/forecast-snapshot.mjs';
const root = fileURLToPath(new URL('../',import.meta.url));
const snapshots = buildForecastSnapshots(root);
const pattern = /<!-- aq-forecast-snapshot:start -->[\s\S]*?<!-- aq-forecast-snapshot:end -->/g;
const updates = SIGNS.map(([slug], i) => {
  const file = path.join(root,'signs',slug,'today','index.html');
  const source = fs.readFileSync(file,'utf8');
  if ((source.match(pattern)||[]).length !== 1) throw new Error('Missing or duplicate snapshot: '+slug);
  return [file,source.replace(pattern,()=>snapshots[i])];
});
for (const [file,html] of updates) fs.writeFileSync(file,html);
console.log('Refreshed '+updates.length+' dated public daily snapshots.');
