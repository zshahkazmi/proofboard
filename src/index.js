// ProofBoard resolver (Forge backend).
// Claims are stored per Jira issue in Forge key-value storage:
//   key:   claims:<issueId>
//   value: array of claim objects (see src/lib/claims.js)
//
// CommonJS on purpose. @forge/resolver and @forge/kvs ship CJS
// (exports.default / exports.kvs); ESM imports here made Forge's
// bundler hand back a namespace object and every invoke failed with
// "out_namespaceObject is not a constructor".
const Resolver = require('@forge/resolver').default;
const { kvs } = require('@forge/kvs');
const { makeClaim, summarise, demoClaims } = require('./lib/claims');

const resolver = new Resolver();

function issueKeyFromContext(context) {
  const issue = context && context.extension && context.extension.issue;
  const id = issue && (issue.id || issue.key);
  if (!id) throw new Error('No Jira issue in context.');
  return 'claims:' + id;
}

async function loadClaims(context) {
  const stored = await kvs.get(issueKeyFromContext(context));
  return Array.isArray(stored) ? stored : [];
}

async function saveClaims(context, claims) {
  await kvs.set(issueKeyFromContext(context), claims);
  return { claims: claims, counts: summarise(claims) };
}

resolver.define('getClaims', async function (req) {
  const claims = await loadClaims(req.context);
  return { claims: claims, counts: summarise(claims) };
});

resolver.define('addClaim', async function (req) {
  const claims = await loadClaims(req.context);
  const claim = makeClaim(req.payload || {});
  claims.unshift(claim);
  return saveClaims(req.context, claims);
});

resolver.define('deleteClaim', async function (req) {
  const claims = await loadClaims(req.context);
  const id = req.payload && req.payload.id;
  const remaining = claims.filter(function (claim) {
    return claim.id !== id;
  });
  return saveClaims(req.context, remaining);
});

// First-run / demo-video helper: seed labelled demo claims on this issue.
resolver.define('seedDemo', async function (req) {
  const claims = await loadClaims(req.context);
  const seeded = demoClaims().concat(claims);
  return saveClaims(req.context, seeded);
});

exports.handler = resolver.getDefinitions();
