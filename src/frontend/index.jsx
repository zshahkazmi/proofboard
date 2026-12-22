import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Inline,
  Label,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const VERDICT_APPEARANCE = {
  genuine: 'success',
  false: 'removed',
  unproven: 'moved',
};

const VERDICT_LABEL = {
  genuine: 'GENUINE',
  false: 'FALSE',
  unproven: 'UNPROVEN',
};

// UI Kit Textfield onChange passes an event; be defensive in case a
// raw value ever comes through instead.
const valueFromChange = (event) =>
  typeof event === 'string' ? event : event?.target?.value ?? '';

const App = () => {
  const [claims, setClaims] = useState([]);
  const [counts, setCounts] = useState({ genuine: 0, false: 0, unproven: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [verdict, setVerdict] = useState('unproven');
  const [claimText, setClaimText] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const applyResult = (result) => {
    if (result && Array.isArray(result.claims)) setClaims(result.claims);
    if (result && result.counts) setCounts(result.counts);
  };

  useEffect(() => {
    invoke('getClaims')
      .then(applyResult)
      .catch((e) => setError(String(e?.message || e)))
      .finally(() => setLoading(false));
  }, []);

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      applyResult(await fn());
      return true;
    } catch (e) {
      setError(String(e?.message || e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onAddClaim = async () => {
    if (!claimText.trim()) {
      setError('Claim text is required.');
      return;
    }
    const ok = await run(() =>
      invoke('addClaim', { text: claimText, proofUrl, verdict }),
    );
    if (ok) {
      setClaimText('');
      setProofUrl('');
      setVerdict('unproven');
    }
  };

  return (
    <Stack space="space.200">
      <Text>
        Every claim needs proof. No proof link = UNPROVEN, whatever verdict
        you pick.
      </Text>

      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {loading && (
        <Inline space="space.100" alignBlock="center">
          <Spinner />
          <Text>Loading claims…</Text>
        </Inline>
      )}

      <Inline space="space.100">
        <Lozenge appearance="success">Genuine: {counts.genuine}</Lozenge>
        <Lozenge appearance="removed">False: {counts.false}</Lozenge>
        <Lozenge appearance="moved">Unproven: {counts.unproven}</Lozenge>
      </Inline>

      <Stack space="space.100">
        {claims.length === 0 && !loading && (
          <Text>No claims on this issue yet. Add the first one below, or load the demo set.</Text>
        )}
        <Button onClick={() => run(() => invoke('seedDemo'))}>
          Load demo claims (labelled demo data)
        </Button>
      </Stack>

      {claims.map((claim) => (
          <Stack key={claim.id} space="space.050">
            <Inline space="space.100" alignBlock="center">
              <Lozenge appearance={VERDICT_APPEARANCE[claim.verdict]}>
                {VERDICT_LABEL[claim.verdict]}
              </Lozenge>
              <Text>{claim.text}</Text>
            </Inline>
            {claim.proofUrl ? (
              <Text>Proof: {claim.proofUrl}</Text>
            ) : (
              <Text>No proof attached — flagged UNPROVEN.</Text>
            )}
            {claim.forcedUnproven && (
              <Text>
                Verdict was claimed without proof, so ProofBoard forced
                UNPROVEN.
              </Text>
            )}
            <Button
              appearance="subtle"
              onClick={() => run(() => invoke('deleteClaim', { id: claim.id }))}
            >
              Delete claim
            </Button>
          </Stack>
        ))}

      <Stack space="space.100">
        <Label labelFor="proofboard-claimText">Claim</Label>
        <Textfield
          id="proofboard-claimText"
          value={claimText}
          onChange={(event) => setClaimText(valueFromChange(event))}
          placeholder="e.g. Outreach message delivered to Agency A"
        />
        <Label labelFor="proofboard-proofUrl">
          Proof URL (screenshot / log / confirmation link)
        </Label>
        <Textfield
          id="proofboard-proofUrl"
          value={proofUrl}
          onChange={(event) => setProofUrl(valueFromChange(event))}
          placeholder="https://… (leave empty and the claim is UNPROVEN)"
        />
        <Label>Verdict</Label>
        <Inline space="space.100">
          {['genuine', 'false', 'unproven'].map((option) => (
            <Button
              key={option}
              appearance={verdict === option ? 'primary' : 'default'}
              onClick={() => setVerdict(option)}
            >
              {VERDICT_LABEL[option]}
            </Button>
          ))}
        </Inline>
        <Button appearance="primary" onClick={onAddClaim}>
          {busy ? 'Saving…' : 'Add claim'}
        </Button>
      </Stack>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
