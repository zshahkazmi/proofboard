# ProofBoard

**Outreach claims in Jira must carry proof — or they're flagged UNPROVEN.**

ProofBoard is an Atlassian Forge app (Jira issue panel) built for
[Codegeist 2026](https://devpost.com/software/proofboard-p5fivy).

▶️ [49-second demo video](https://youtu.be/qM_l-LGCMpY)

![ProofBoard demo](docs/demo.png)

## The problem

Teams track outreach in Jira: "message sent to Agency A", "500 businesses
contacted", "campaign delivered". Those claims are usually taken on faith.
But in real form outreach, "sent" is often a lie the tooling tells you: the
form cleared but showed no confirmation, the server accepted the HTTP
request but nothing was delivered, a CAPTCHA gate appeared after submit, or
the site returned 403.

I learned this running a real outreach system. An audit of messages my own
engine had marked "delivered" found only 9 of 20 were genuinely delivered.
The rest were silent failures wearing a success label. So I rebuilt the
system around one rule: **a claim without evidence is UNPROVEN, and
unproven never counts as sent.** That rule now runs a live campaign that
has reached over 1,500 genuine, confirmation-shown deliveries, with
hundreds of unproven kept strictly separate.

ProofBoard brings that discipline into Jira, where teams already track the
work.

## What it does

On any Jira issue — say, a campaign task — you record delivery claims.
Each claim has:

- the claim text,
- a proof URL (screenshot, log, or confirmation link),
- a verdict: **GENUINE**, **FALSE**, or **UNPROVEN**.

The panel enforces the rule: **if you pick GENUINE but attach no proof,
ProofBoard stores the claim as UNPROVEN and tells you it did.** Counts at
the top always show genuine / false / unproven separately, so a campaign's
real state is visible at a glance and nobody can quietly inflate the
genuine number.

## Try it

- **Judges:** use the Forge installation link in the
  [Devpost submission](https://devpost.com/software/proofboard-p5fivy),
  install on any Jira Cloud site, open any issue, and use
  **Load demo claims** in the ProofBoard panel for a first look. Then add a
  claim, pick GENUINE, leave the proof URL empty — it must come back
  flagged UNPROVEN.
- **No Jira handy?** Open [`demo/index.html`](demo/index.html) in a browser.
  It is a standalone single-file demo of the same UI and rule, with clearly
  labelled demo data.

## How it's built

- **Atlassian Forge** app with a `jira:issuePanel` module, deployed and
  installed on a live Jira Cloud site.
- **UI Kit** frontend (`@forge/react`, native rendering): claim list with
  verdict lozenges, counts, add-claim form, delete, and a labelled
  demo-data seed for first run.
- **Resolver backend** (`@forge/resolver`) with `getClaims`, `addClaim`,
  `deleteClaim`, and `seedDemo`, called via `@forge/bridge` `invoke`.
- **Forge key-value storage** (`@forge/kvs`, `storage:app` scope), one key
  per issue.
- Verdict rules in a pure, dependency-free module
  ([`src/lib/claims.js`](src/lib/claims.js)) with unit tests: proof must be
  a valid http(s) URL, missing proof forces UNPROVEN, counts never mix.

## Run the tests

```bash
npm test
```

## Deploy your own copy

You need Node 22.23.4+ (or 24.22.1+) and the Forge CLI:

```bash
npm install -g @forge/cli
forge login
npm install
forge register ProofBoard   # writes your own app ID into manifest.yml
forge deploy
forge install               # pick Jira and your site
```

The `app.id` in `manifest.yml` is a placeholder — `forge register`
replaces it with your app's ID.

## Privacy

See [PRIVACY.md](PRIVACY.md). In short: ProofBoard stores only the claims
you enter, in Forge storage scoped to the installation. No external
servers, no analytics, no personal data.

## What's next

- A board view across issues: genuine / false / unproven columns for a
  whole campaign.
- Proof attachments (screenshot upload) alongside proof URLs.
- A Rovo agent that audits an issue's claims and flags every unproven one
  for follow-up.
- Webhook/API intake so outreach engines can file claims with proof
  automatically.

Built by Zaigham Abbas for Codegeist 2026.
