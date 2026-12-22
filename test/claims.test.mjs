// Plain-Node tests for the claim logic. Run: npm test
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { makeClaim, summarise, demoClaims, isValidProofUrl } = require('../src/lib/claims.js');

// No proof => UNPROVEN, even if the user claims "genuine".
const noProof = makeClaim({ text: 'Message sent to Agency X', verdict: 'genuine' });
assert.equal(noProof.verdict, 'unproven');
assert.equal(noProof.forcedUnproven, true);
assert.equal(noProof.proofUrl, null);

// Proof + genuine stays genuine.
const proven = makeClaim({
  text: 'Message sent to Agency Y',
  proofUrl: 'https://example.com/shot.png',
  verdict: 'genuine',
});
assert.equal(proven.verdict, 'genuine');
assert.equal(proven.forcedUnproven, false);

// Proof + false stays false (evidence of failure is still evidence).
const failed = makeClaim({
  text: 'Agency Z returned 403',
  proofUrl: 'https://example.com/log',
  verdict: 'false',
});
assert.equal(failed.verdict, 'false');

// Invalid inputs throw.
assert.throws(() => makeClaim({ text: '  ' }), /required/);
assert.throws(
  () => makeClaim({ text: 'x', proofUrl: 'not a url' }),
  /valid http/,
);
assert.throws(
  () => makeClaim({ text: 'x', proofUrl: 'ftp://example.com/a' }),
  /valid http/,
);

// Unknown verdict defaults to unproven.
assert.equal(
  makeClaim({ text: 'x', proofUrl: 'https://example.com', verdict: 'maybe' }).verdict,
  'unproven',
);

assert.equal(isValidProofUrl('https://example.com/a'), true);
assert.equal(isValidProofUrl(''), false);
assert.equal(isValidProofUrl(null), false);

// Demo seed: 1 genuine, 1 false, 2 unproven (one forced).
const demo = demoClaims();
assert.equal(demo.length, 4);
assert.ok(demo.every((c) => c.demo));
assert.deepEqual(summarise(demo), { genuine: 1, false: 1, unproven: 2, total: 4 });

console.log('claims.test.mjs: all tests passed');
