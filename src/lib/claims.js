// Pure claim logic for ProofBoard. No Forge imports here, so this file
// can be unit-tested with plain Node (see test/claims.test.mjs).
// CommonJS on purpose: Forge resolver bundling expects CJS; ESM here
// caused "out_namespaceObject is not a constructor" at invoke time.
//
// Core rule (the whole point of the app):
//   A claim WITHOUT proof is UNPROVEN. Always. The verdict a user picks
//   cannot override missing proof — "sent" with no evidence is not sent.

const VERDICTS = ['genuine', 'false', 'unproven'];

function isValidProofUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Normalise raw input into a stored claim.
 * Throws Error with a user-facing message on invalid input.
 */
function makeClaim(input, now = new Date()) {
  const text = typeof input?.text === 'string' ? input.text.trim() : '';
  if (!text) throw new Error('Claim text is required.');
  if (text.length > 500) throw new Error('Claim text is too long (max 500 characters).');

  const proofUrlRaw = typeof input?.proofUrl === 'string' ? input.proofUrl.trim() : '';
  const hasProof = isValidProofUrl(proofUrlRaw);
  if (proofUrlRaw && !hasProof) {
    throw new Error('Proof must be a valid http(s) URL (screenshot, log, or confirmation link).');
  }

  const requested = VERDICTS.includes(input?.verdict) ? input.verdict : 'unproven';

  // The ProofBoard rule: no proof => UNPROVEN, whatever was requested.
  const verdict = hasProof ? requested : 'unproven';
  const forcedUnproven = !hasProof && requested !== 'unproven';

  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`,
    text,
    proofUrl: hasProof ? proofUrlRaw : null,
    verdict,
    forcedUnproven,
    demo: Boolean(input?.demo),
    createdAt: now.toISOString(),
  };
}

function summarise(claims) {
  const counts = { genuine: 0, false: 0, unproven: 0, total: claims.length };
  for (const claim of claims) {
    if (VERDICTS.includes(claim.verdict)) counts[claim.verdict] += 1;
  }
  return counts;
}

// Demo seed claims. Fictional businesses; every row is labelled demo data
// in the UI. Used for the demo video and first-run experience.
function demoClaims(now = new Date()) {
  const seed = [
    {
      text: '[Demo] Outreach message delivered to Agency A — confirmation screen shown',
      proofUrl: 'https://example.com/proof/agency-a-confirmation',
      verdict: 'genuine',
      demo: true,
    },
    {
      text: '[Demo] Outreach message delivered to Agency B — form cleared, no confirmation text',
      proofUrl: null,
      verdict: 'genuine', // requested genuine, forced UNPROVEN: no proof
      demo: true,
    },
    {
      text: '[Demo] Outreach to Agency C — server returned 403, message never accepted',
      proofUrl: 'https://example.com/proof/agency-c-403-log',
      verdict: 'false',
      demo: true,
    },
    {
      text: '[Demo] Outreach to Agency D — HTTP accepted, no confirmation shown',
      proofUrl: 'https://example.com/proof/agency-d-http-log',
      verdict: 'unproven',
      demo: true,
    },
  ];
  return seed.map((item, i) =>
    makeClaim(item, new Date(now.getTime() + i * 1000)),
  );
}

module.exports = { VERDICTS, isValidProofUrl, makeClaim, summarise, demoClaims };
