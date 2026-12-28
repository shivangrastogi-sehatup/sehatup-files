// Checks that the risk label, report title, products and timeline all use the same score bands.
// Run: node test-risk-bands.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = new URL('.', import.meta.url);
const load = (file) => {
  const ctx = { window: { productDatabase: {} }, firebase: {}, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(new URL(file, here), 'utf8') + ';this.__c = questionnaireConfig;', ctx);
  return ctx.__c;
};
// Every product key resolves, so product lists can be compared by band.
const db = new Proxy({}, { get: (_, k) => ({ name: String(k), active: true }) });

const quizzes = {
  'mens-weight/public/config-mens-weight.js': { titles: { Critical: 'Critical Metabolic', High: 'High Weight', Moderate: 'Moderate Lifestyle', Low: 'Good Metabolic' } },
  'womens-wellness/public/config-womens-health.js': { titles: { Critical: 'Critical Hormonal', High: 'High Hormonal', Moderate: 'Mild Hormonal', Low: 'Good Hormonal' } },
  'womens-weight/public/config-womens-weight.js': { text: { Critical: 'major lifestyle', High: 'focused lifestyle', Moderate: 'doing better', Low: 'Great job' } },
};
const userInfo = { height: 170, currentWeight: 80, targetWeight: 70, bmi: 27.7 };
const cases = [[0, 'Critical'], [27, 'Critical'], [30, 'Critical'], [31, 'High'], [60, 'High'], [61, 'Moderate'], [82, 'Moderate'], [84, 'Moderate'], [85, 'Low'], [95, 'Low']];

for (const [file, want] of Object.entries(quizzes)) {
  const c = load(file);
  const productsByBand = {};
  for (const [score, band] of cases) {
    assert.equal(c.getRiskType(score), `${band} Risk`, `${file} label at ${score}`);
    const r = c.resultRules(score, {}, c, userInfo);
    if (want.titles) assert.ok(r.issueTitle.startsWith(want.titles[band]), `${file} title at ${score}: ${r.issueTitle}`);
    if (want.text) assert.ok(r.conditionTextHTML.includes(want.text[band]), `${file} text at ${score}`);
    assert.ok(r.timelineData.general.some((t) => t.timelineDesc), `${file} timeline empty at ${score}`);
    const p = c.productRules(score, {}, db, userInfo, c).map((x) => x.name).join(',');
    if (productsByBand[band] !== undefined) assert.equal(p, productsByBand[band], `${file} products differ inside ${band} at ${score}`);
    productsByBand[band] = p;
  }
  console.log('ok', file);
}
