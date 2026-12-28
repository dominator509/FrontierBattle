import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { checkZoneProposal, loadCatalog } from "./check_zone_proposal.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./check_zone_proposal.mjs", import.meta.url));
const TEMPLATE = fileURLToPath(new URL("../../docs/contributing/world-zone-template.md", import.meta.url));
const catalog = loadCatalog();

// Synthetic test input, not zone content.
const VALID = `# Test Zone

- **World ID:** alpha_primus
- **Layer ID:** alpha_primus__past_origin_citadel
- **Era:** past
- **Status:** Proposed; not approved canon

## Description

First test sentence. Second test sentence.

## Landmarks (3–5)

- Marker A — test purpose
- Marker B — test purpose
- Marker C — test purpose

## Enemies (2)

- Foe A — test behavior
- Foe B — test behavior

Proposed stats, levels, and spawn rules remain undecided pending balancing.

## Items or rewards (1–2)

- Reward A — test use; repeatable: yes; one-of-a-kind: no.

## Lore

**Game fiction:** Test story.

**Real history or tradition (optional):** None

**Sources:** None — entirely fictional

## Review questions

Test question?
`;

// Errors after replacing one piece of the valid proposal.
function errorsAfter(from, to) {
  assert.ok(VALID.includes(from), from);
  return checkZoneProposal(VALID.replace(from, () => to), catalog).errors.join("\n");
}

test("accepts a complete proposal, with CRLF line ends or without", () => {
  assert.deepEqual(checkZoneProposal(VALID, catalog).errors, []);
  assert.deepEqual(checkZoneProposal(VALID.replace(/\n/g, "\r\n"), catalog).errors, []);
});

test("requires one zone and one era", () => {
  assert.match(errorsAfter("## Description", "# Second Zone\n\n## Description"), /one zone/);
  assert.match(errorsAfter("- **Era:** past", "- **Era:** past\n- **Era:** future"), /Era: required exactly once/);
  assert.match(errorsAfter("Test story.", "Also see alpha_primus__future_ascendant_spire."), /one zone, one era/);
  assert.match(errorsAfter("- **Era:** past", "- **Era:** future"), /layer is past/);
  assert.match(errorsAfter("- **Era:** past", "- **Era:** past and future"), /"past" or "future"/);
});

test("requires a known world and a matching layer", () => {
  assert.match(errorsAfter("alpha_primus\n", "atlantis\n"), /unknown world/);
  assert.match(errorsAfter("alpha_primus\n", "omega_ultimus\n"), /belongs to alpha_primus/);
  assert.match(errorsAfter("alpha_primus__past_origin_citadel", "alpha_primus__past_new_place"), /unknown layer/);
  assert.equal(errorsAfter("alpha_primus\n", "`alpha_primus`\n"), "");
});

test("requires every field and section", () => {
  for (const field of ["World ID", "Layer ID", "Era", "Status"]) {
    assert.match(errorsAfter(`- **${field}:**`, "- **Other:**"), new RegExp(`${field}: required`));
  }
  for (const section of ["Description", "Landmarks", "Enemies", "Items or rewards", "Lore", "Review questions"]) {
    assert.match(errorsAfter(`## ${section}`, "## Something else"), new RegExp(`${section}: section required`));
  }
  assert.match(errorsAfter("Test question?", ""), /Review questions: section is empty/);
  assert.match(errorsAfter("Proposed; not approved canon", "Approved"), /Status/);
  assert.match(errorsAfter("Test question?", "[What needs review?]"), /placeholder/);
});

test("enforces the template counts", () => {
  assert.match(errorsAfter(" Second test sentence.", ""), /2 to 4 sentences/);
  assert.match(errorsAfter("- Marker C — test purpose\n", ""), /3 to 5/);
  assert.match(errorsAfter("- Foe B — test behavior", "- Foe B — test behavior\n- Foe C — test behavior"), /needs 2 list items/);
  assert.match(errorsAfter("- Marker C — test purpose", "- Marker C"), /name — details/);
});

test("allows repeatable rewards only", () => {
  assert.match(errorsAfter("repeatable: yes", "repeatable: no"), /repeatable: yes/);
  assert.match(errorsAfter("one-of-a-kind: no", "one-of-a-kind: yes"), /one-of-a-kind: no/);
  assert.match(errorsAfter("; repeatable: yes", ""), /repeatable: yes/);
  assert.match(errorsAfter("repeatable: yes;", "repeatable: yes; repeatable: no;"), /repeatable: yes/);
  assert.match(errorsAfter("Reward A", "The True Lance"), /one-of-a-kind item/);
});

test("keeps fiction separate from history", () => {
  const history = "**Real history or tradition (optional):** None\n\n**Sources:** None — entirely fictional";
  const sourced = "**Real history or tradition (optional):** A claim.\n\n**Sources:** [Page](https://example.org/page)";
  assert.equal(errorsAfter(history, sourced), "");
  assert.equal(errorsAfter("**Real history or tradition (optional):** None\n\n", ""), "");
  assert.match(errorsAfter("(optional):** None", "(optional):** A claim."), /needs an HTTPS link/);
  assert.match(errorsAfter(history, sourced.replace("https://example.org/page", "http://example.org/page")), /must be HTTPS/);
  assert.match(errorsAfter(history, sourced.replace("https://example.org/page", "https:///page")), /with a host/);
  assert.match(errorsAfter("Test story.", "Test story. https://example.org"), /apart from fiction/);
  assert.match(errorsAfter("**Game fiction:**", "A loose claim.\n\n**Game fiction:**"), /outside a label/);
  assert.match(errorsAfter("**Game fiction:**", "**Story:**"), /unexpected label/);
  assert.match(errorsAfter("**Sources:** None — entirely fictional", "**Sources:** A book"), /HTTPS link/);
});

test("rejects crypto references anywhere", () => {
  for (const text of [
    "An NFT.", "Two NFTs.", "A non-fungible prize.", "Tokenized loot.",
    "Minting opens.", "A minted prize.", "Players mint a badge.", "It uses a blockchain.", "A block chain.",
    "Stored on-chain.", "Stored onchain.", "Kept off\u2011chain.", "A smart-contract.", "Smart\ncontracts.",
    "Pays crypto.", "Pays cryptocurrency.", "<!-- nft -->",
  ]) {
    assert.match(errorsAfter("Test story.", text), /guide step 5/, text);
  }
  assert.match(errorsAfter("# Test Zone", "# Crypto Vault"), /guide step 5/);
  assert.match(errorsAfter("- Foe A", "- NFT Golem"), /guide step 5/);
  assert.match(errorsAfter("Test question?", "Should this mint the reward?"), /guide step 5/);
  assert.match(
    errorsAfter("**Sources:** None — entirely fictional", "**Sources:** [Page](https://example.org/crypto_wallet)"),
    /guide step 5/,
  );
});

test("allows ordinary words that only look similar", () => {
  for (const text of [
    "A heavy chain holds the gate.", "Guards wear chain mail.", "Chainmail hangs on chains.",
    "A chain of islands.", "Mint leaves grow here.", "A crypt under a cryptic sign.",
    "Settlers settle by the river.", "A block, chained to the wall.", "A contract with a smith.",
    "The tokamak hums.",
  ]) {
    assert.equal(errorsAfter("Test story.", text), "", text);
  }
});

test("rejects settlement in the chain or payment sense", () => {
  for (const text of [
    "On-chain settlement.", "Onchain settlements.", "Token settlement.", "Crypto settlement.", "Payment settlement.",
    "PAYMENT\nSETTLEMENT.", "Wallet settlement.", "Chain settlement.", "Blockchain settlement.",
    "Changes canonical settlement authority.", "A settlement layer.", "Settlement on-chain.",
    "Settlement on the blockchain.", "Settlement of payments.", "Settlement of all transactions.",
    "A settlement fee.", "<!-- payment settlement -->",
  ]) {
    assert.match(errorsAfter("Test story.", text), /guide step 5 rules out "[^"]*settlement/, text);
  }
  assert.match(
    errorsAfter("**Sources:** None — entirely fictional", "**Sources:** [Page](https://example.org/payment_settlement)"),
    /settlement/,
  );
});

test("allows settlement as a place", () => {
  for (const text of [
    "A small settlement by the river.", "The village settlement trades bread.", "Two settlements share a well.",
    "A chain of settlements.", "Island chain settlements trade fish.", "The settlement changes hands each winter.",
    "A settlement of fishers.", "The elders pay for the settlement.",
  ]) {
    assert.equal(errorsAfter("Test story.", text), "", text);
  }
  assert.equal(
    errorsAfter("**Sources:** None — entirely fictional", "**Sources:** [Page](https://example.org/Human_settlement)"),
    "",
  );
});

test("rejects token in the crypto or economy sense", () => {
  for (const text of [
    "A crypto token.", "A blockchain token.", "An NFT token.", "Governance tokens.", "A utility token.",
    "Reward tokens.", "An ERC token.", "An ERC-20 token.", "A token sale.", "The token supply.", "A token economy.",
    "A token contract.", "Token holders vote.", "A token airdrop.", "Token gating.", "A token-gated door.",
    "Minting a token.", "Players mint tokens.", "TOKEN\nSALE.",
  ]) {
    assert.match(errorsAfter("Test story.", text), /guide step 5 rules out "[^"]*token/, text);
  }
  assert.match(errorsAfter("Test story.", "They tokenize loot."), /rules out "tokenize"/);
  assert.match(
    errorsAfter("**Sources:** None — entirely fictional", "**Sources:** [Page](https://example.org/token_sale)"),
    /token_sale/,
  );
});

test("allows everyday uses of token", () => {
  for (const text of [
    "A token of thanks.", "A clay token.", "Tokens of friendship.", "Each guard carries a brass token.",
    "A token gesture.", "Trade the token at the shrine.", "A mint sprig and a clay token.",
  ]) {
    assert.equal(errorsAfter("Test story.", text), "", text);
  }
});

test("command validates exactly one file and never passes the template", () => {
  const dir = mkdtempSync(join(tmpdir(), "zone-proposal-"));
  try {
    const file = join(dir, "zone.md");
    writeFileSync(file, VALID);
    const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });
    assert.equal(run(file).status, 0);
    assert.equal(run(TEMPLATE).status, 1);
    assert.equal(run().status, 2);
    assert.equal(run(file, file).status, 2);
    assert.equal(run(join(dir, "missing.md")).status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
