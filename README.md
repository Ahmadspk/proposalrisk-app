# ProposalRisk

Consensus risk scoring for DAO/governance proposals on GenLayer Studio
(chain 61999, test GEN only).

- Contract: `0x8d048cb122c45232501cB2DE4491308ca845e0c2`
  (explorer: https://explorer-studio.genlayer.com/address/0x8d048cb122c45232501cB2DE4491308ca845e0c2)
- Live app: https://ahmadspk.github.io/proposalrisk-app/
- Source: `proposalrisk.py`; page: `index.html` + `app.js`/`bundle.js`.

Anyone submits a proposal URL; validators independently fetch it and
score treasury exposure, centralization, execution clarity and
reversibility (0-25 each, higher = riskier) with evidence quotes via
`gl.eq_principle.prompt_comparative`. The contract sums the dimension
scores and derives the LOW (<35) / MEDIUM (35-64) / HIGH (>=65) band
deterministically. Revised proposals can supersede assessed ones.

Live record: proposal_1 (demo DAO overview page, deliberately not a
real proposal) assessed HIGH 90/100 — missing treasury amounts and
execution steps scored maximum risk, as designed. See
`test-results.json`; `verify-read.mjs` reads state with no key.

Honest limits: one demo assessment, no external users yet, risk read
only — no voting, treasury or payment integration, test GEN only.
