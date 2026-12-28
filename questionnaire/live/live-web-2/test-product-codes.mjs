// Every product code a quiz recommends must exist in PRODUCT_REGISTRY, or the product is silently dropped.
// Run: node test-product-codes.mjs   (add --store to also check each handle against the live store)
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const db = read('_shared/public/product-database-common.js');
const registry = Object.fromEntries([...db.matchAll(/^\s+([A-Z_0-9]+): \{ handle: '([^']+)' \}/gm)].map((m) => [m[1], m[2]]));

// Hydrate the product database as if every registry product were in the store.
const live = Object.fromEntries(Object.values(registry).map((h) => [h, { title: h, featuredImage: '', variants: { 1: { available: true, price: 100 } } }]));
const ctx = { window: { shopifyLiveProducts: live }, console };
vm.createContext(ctx);
vm.runInContext(db, ctx);
const productDatabase = ctx.window.productDatabase;

const quizzes = ['mens-weight/public/config-mens-weight.js', 'mens-wellness/public/config-mens-health.js', 'womens-weight/public/config-womens-weight.js', 'womens-wellness/public/config-womens-health.js'];
for (const file of quizzes) {
  const src = read(file);
  const c = vm.runInContext(src + ';questionnaireConfig', vm.createContext({ window: { productDatabase }, firebase: {}, console }));
  const rules = c.productRules.toString();
  const codes = [...new Set([...rules.matchAll(/['"]([A-Z][A-Z0-9_]{2,})['"]/g)].map((m) => m[1]))];
  for (const code of codes) assert.ok(registry[code], `${file}: ${code} is not in PRODUCT_REGISTRY`);
  // Every band (and every concern for men's wellness) returns at least one product.
  for (const score of [10, 45, 70, 90]) {
    for (const concern of ['ED', 'PE', 'BOTH']) {
      const answers = { concern: [{ text: concern }], medical: [], lifestyle: [], health: [], hygiene: [] };
      const out = c.productRules(score, answers, productDatabase, { bmi: 27 }, c);
      assert.ok(out.length > 0, `${file}: no products at score ${score}`);
    }
  }
  console.log('ok', file, codes.join(' '));
}

if (process.argv.includes('--store')) {
  for (const [code, handle] of Object.entries(registry)) {
    const r = await fetch(`https://www.sehatup.com/products/${handle}.js`);
    assert.ok(r.ok, `${code}: /products/${handle} returned ${r.status}`);
  }
  console.log('ok all handles exist in the store');
}
