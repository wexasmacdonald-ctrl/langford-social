import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../lib/daily-deals.ts', import.meta.url), 'utf8');
const start = source.indexOf('function buildBilingualCaption(');
const end = source.indexOf('export function getRunDateForNow', start);
assert.ok(start >= 0 && end > start, 'Caption builder must exist');
const code = ts.transpileModule(source.slice(start, end), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const days = Object.fromEntries(['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(day => [day, day]));
const caption = new Function('DAY_NAMES_EN','DAY_NAMES_FR', `${code}\nreturn buildBilingualCaption;`)(days, days);
for (const weekday_key of Object.keys(days)) {
  const text = caption({ weekday_key, is_daily_special: !['saturday','sunday'].includes(weekday_key), title_en:'Daily platter', title_fr:'Assiette du jour' });
  assert.match(text, /9" Pepperoni Pizza \+ 355ml drink - \$10\.44/);
  assert.match(text, /Pizza pepperoni 9" \+ breuvage 355ml - 10,44 \$/);
  assert.doesNotMatch(text, /your choice|votre choix|extra topping|garniture suppl|pizza only|9" seulement/i);
}
console.log('All seven weekday captions use pepperoni-only pizza with unchanged price/drink.');
