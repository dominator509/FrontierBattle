import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  hashProposalPayload,
  packageProposal,
  stableStringify,
  type Phase13PackagedProposal,
} from "./phase13_proposal_packager_20260521";
import { PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH } from "./phase13_proposal_validator_20260521";

export interface Phase13GovernanceProposalCustodyReport {
  schemaVersion: "phase13.governance_proposal_custody.v1";
  authority: "non_canonical_governance_proposal_custody_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "ready_for_governance_review" | "blocked" | "failed";
  proposalPath?: string;
  schemaPath: string;
  casDir?: string;
  signingKeyPath?: "<redacted>" | undefined;
  publicKeyPath?: "<redacted>" | undefined;
  proposalId?: string;
  proposalType?: string;
  proposalHash?: string;
  packageHash?: string;
  signatureAlgorithm?: "ed25519";
  signatureScope?: "phase13_governance_proposal_package_hash";
  signatureBase64?: string;
  publicKeyFingerprint?: string;
  casUri?: string;
  casFetchHash?: string;
  duplicateProposalIds: string[];
  duplicatePackageHashes: string[];
  package?: Phase13PackagedProposal;
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  custodyEvidenceHash?: string;
}

interface Phase13GovernanceProposalCustodyInput {
  proposalPath?: string;
  schemaPath: string;
  signingKeyPath?: string;
  publicKeyPath?: string;
  casDir?: string;
  outPath?: string;
  packageOutPath?: string;
  allowDuplicate: boolean;
  pretty: boolean;
}

interface Phase13GovernanceProposalCasIndex {
  schemaVersion: "phase13.governance_proposal_cas_index.v1";
  authority: "LOCAL_PROPOSAL_CAS_INDEX_NOT_PRODUCTION_DUPLICATE_ENGINE";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  records: Array<{
    proposalId: string;
    proposalType?: string;
    packageHash: string;
    proposalHash: string;
    casUri: string;
    publicKeyFingerprint: string;
    signatureBase64: string;
  }>;
}

const INDEX_FILENAME = "phase13_governance_proposal_cas_index_20260606.json";

export async function runPhase13GovernanceProposalCustodyCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    readBytes?: (path: string) => Promise<Buffer>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdir?: (path: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase13GovernanceProposalCustodyReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const readBytes = io.readBytes ?? ((path) => readFile(path));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const makeDir = io.mkdir ?? ((path) => mkdir(path, { recursive: true }));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const preflightBlockers = preflight(input);
    if (preflightBlockers.length > 0) {
      const report = blockedReport(input, preflightBlockers, []);
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 13 proposal custody blocked: ${preflightBlockers.join(", ")}\n`);
      return report;
    }

    const [proposalText, schemaText, signingKeyPem, publicKeyPem] = await Promise.all([
      readText(input.proposalPath!),
      readText(input.schemaPath),
      readBytes(input.signingKeyPath!),
      readBytes(input.publicKeyPath!),
    ]);
    const proposal = JSON.parse(proposalText);
    const schema = JSON.parse(schemaText);
    const packaged = packageProposal(proposal, schema);
    const blockers = [...packaged.blockers];
    const checks = [
      ...packaged.checks,
      "governance_proposal_custody_non_canonical",
      "governance_proposal_local_cas_required",
    ];
    const warnings = [
      "governance_proposal_custody_is_local_rehearsal_only",
      "production_signatures_key_custody_moderation_and_on_chain_activation_required",
    ];

    if (packaged.status !== "ready_for_governance_review") blockers.push("proposal_package_blocked");

    const signingKey = createPrivateKey(signingKeyPem);
    const publicKey = createPublicKey(publicKeyPem);
    const publicKeyFingerprint = fingerprintPublicKey(publicKeyPem);
    const signaturePayload = proposalSignaturePayload(packaged);
    const signature = sign(null, Buffer.from(stableStringify(signaturePayload)), signingKey);
    const signatureBase64 = signature.toString("base64");
    if (!verify(null, Buffer.from(stableStringify(signaturePayload)), publicKey, signature)) {
      blockers.push("proposal_signature_verification_failed");
    } else checks.push("governance_proposal_signature_verified");

    const casPath = localCasPath(input.casDir!, packaged.package_hash);
    const casUri = `local-cas://phase13/governance-proposals/${packaged.package_hash}`;
    const indexPath = join(input.casDir!, INDEX_FILENAME);
    const index = await readCasIndex(indexPath, readText);
    const duplicateProposalIds = index.records
      .filter((record) => record.proposalId === packaged.proposal_id)
      .map((record) => record.proposalId);
    const duplicatePackageHashes = index.records
      .filter((record) => record.packageHash === packaged.package_hash)
      .map((record) => record.packageHash);
    if (!input.allowDuplicate && duplicateProposalIds.length > 0) blockers.push("duplicate_proposal_id_detected");
    if (!input.allowDuplicate && duplicatePackageHashes.length > 0) blockers.push("duplicate_package_hash_detected");

    let casFetchHash: string | undefined;
    if (blockers.length === 0) {
      await makeDir(dirname(casPath));
      await makeDir(dirname(indexPath));
      const packageText = `${JSON.stringify(packaged, null, input.pretty ? 2 : 0)}\n`;
      await writeText(casPath, packageText);
      if (input.packageOutPath) await writeText(input.packageOutPath, packageText);
      const fetched = await readText(casPath);
      casFetchHash = hashStoredPackage(JSON.parse(fetched));
      if (casFetchHash !== packaged.package_hash) blockers.push("cas_fetch_hash_mismatch");
      else checks.push("governance_proposal_cas_upload_fetch_verified");
      if (blockers.length === 0) {
        index.records.push({
          proposalId: packaged.proposal_id ?? "",
          proposalType: packaged.proposal_type,
          packageHash: packaged.package_hash,
          proposalHash: packaged.canonical_payload_hash,
          casUri,
          publicKeyFingerprint,
          signatureBase64,
        });
        await writeText(indexPath, `${JSON.stringify(index, null, input.pretty ? 2 : 0)}\n`);
        checks.push("governance_proposal_duplicate_index_updated");
      }
    }

    const reportWithoutHashes: Omit<Phase13GovernanceProposalCustodyReport, "reportHash" | "custodyEvidenceHash"> = {
      schemaVersion: "phase13.governance_proposal_custody.v1",
      authority: "non_canonical_governance_proposal_custody_rehearsal",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: blockers.length === 0 ? "ready_for_governance_review" : "blocked",
      proposalPath: input.proposalPath,
      schemaPath: input.schemaPath,
      casDir: input.casDir,
      signingKeyPath: "<redacted>",
      publicKeyPath: "<redacted>",
      proposalId: packaged.proposal_id,
      proposalType: packaged.proposal_type,
      proposalHash: packaged.canonical_payload_hash,
      packageHash: packaged.package_hash,
      signatureAlgorithm: "ed25519",
      signatureScope: "phase13_governance_proposal_package_hash",
      signatureBase64,
      publicKeyFingerprint,
      casUri,
      casFetchHash,
      duplicateProposalIds: [...new Set(duplicateProposalIds)],
      duplicatePackageHashes: [...new Set(duplicatePackageHashes)],
      package: packaged,
      blockers: [...new Set(blockers)],
      warnings,
      checks: [...new Set(checks)],
    };
    const report = finalizePhase13GovernanceProposalCustodyReport({
      ...reportWithoutHashes,
      custodyEvidenceHash: hashText(stableStringify({ ...reportWithoutHashes, package: undefined })),
    });
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "ready_for_governance_review") {
      stderr(`Phase 13 proposal custody ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase13GovernanceProposalCustodyReport({
      ...blockedReport(input, [`governance_proposal_custody_failed:${messageFromError(error)}`], []),
      status: "failed",
    });
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 13 proposal custody failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase13GovernanceProposalCustodyReportHash(
  report:
    | Phase13GovernanceProposalCustodyReport
    | Omit<Phase13GovernanceProposalCustodyReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return hashText(stableStringify(payload));
}

function finalizePhase13GovernanceProposalCustodyReport(
  report: Omit<Phase13GovernanceProposalCustodyReport, "reportHash">,
): Phase13GovernanceProposalCustodyReport {
  return {
    ...report,
    reportHash: computePhase13GovernanceProposalCustodyReportHash(report),
  };
}

function preflight(input: Phase13GovernanceProposalCustodyInput): string[] {
  const blockers: string[] = [];
  if (!input.proposalPath) blockers.push("proposal_path_missing");
  if (!input.schemaPath) blockers.push("schema_path_missing");
  if (!input.signingKeyPath) blockers.push("signing_key_path_missing");
  if (!input.publicKeyPath) blockers.push("public_key_path_missing");
  if (!input.casDir) blockers.push("cas_dir_missing");
  return blockers;
}

function blockedReport(
  input: Phase13GovernanceProposalCustodyInput,
  blockers: string[],
  checks: string[],
): Phase13GovernanceProposalCustodyReport {
  return finalizePhase13GovernanceProposalCustodyReport({
    schemaVersion: "phase13.governance_proposal_custody.v1",
    authority: "non_canonical_governance_proposal_custody_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: "blocked",
    proposalPath: input.proposalPath,
    schemaPath: input.schemaPath,
    casDir: input.casDir,
    signingKeyPath: input.signingKeyPath ? "<redacted>" : undefined,
    publicKeyPath: input.publicKeyPath ? "<redacted>" : undefined,
    duplicateProposalIds: [],
    duplicatePackageHashes: [],
    blockers,
    warnings: ["governance_proposal_custody_is_local_rehearsal_only"],
    checks,
  });
}

function proposalSignaturePayload(packaged: Phase13PackagedProposal): Record<string, unknown> {
  return {
    schemaVersion: "phase13.governance_proposal_signature_payload.v1",
    proposalId: packaged.proposal_id,
    proposalType: packaged.proposal_type,
    proposalHash: packaged.canonical_payload_hash,
    packageHash: packaged.package_hash,
    authority: packaged.authority,
    canonicalAuthority: packaged.canonicalAuthority,
    settlementAuthority: packaged.settlementAuthority,
    activationAuthority: packaged.activationAuthority,
  };
}

async function readCasIndex(
  indexPath: string,
  readText: (path: string) => Promise<string>,
): Promise<Phase13GovernanceProposalCasIndex> {
  try {
    const parsed = JSON.parse(await readText(indexPath)) as Phase13GovernanceProposalCasIndex;
    if (parsed.schemaVersion === "phase13.governance_proposal_cas_index.v1" && Array.isArray(parsed.records)) {
      return parsed;
    }
  } catch {
    // Missing local index starts empty; malformed indexes are rebuilt only in temp/local rehearsal stores.
  }
  return {
    schemaVersion: "phase13.governance_proposal_cas_index.v1",
    authority: "LOCAL_PROPOSAL_CAS_INDEX_NOT_PRODUCTION_DUPLICATE_ENGINE",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    records: [],
  };
}

function localCasPath(casDir: string, packageHash: string): string {
  return join(casDir, "sha256", packageHash.replace("sha256:", ""), "proposal-package.json");
}

function hashStoredPackage(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return hashProposalPayload(value);
  const { package_hash: _packageHash, ...packageBody } = value as Record<string, unknown>;
  return hashProposalPayload(packageBody);
}

function fingerprintPublicKey(publicKeyPem: Buffer): string {
  return hashText(publicKeyPem.toString("utf8"));
}

function hashText(text: string): string {
  return `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`;
}

async function renderReport(
  report: Phase13GovernanceProposalCustodyReport,
  input: Phase13GovernanceProposalCustodyInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.outPath) await writeText(input.outPath, text);
  else stdout(text);
}

function parseArgs(argv: string[]): Phase13GovernanceProposalCustodyInput {
  const input: Phase13GovernanceProposalCustodyInput = {
    schemaPath: PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
    allowDuplicate: false,
    pretty: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--proposal") input.proposalPath = requireValue(argv, ++index, arg);
    else if (arg === "--schema") input.schemaPath = requireValue(argv, ++index, arg);
    else if (arg === "--signing-key") input.signingKeyPath = requireValue(argv, ++index, arg);
    else if (arg === "--public-key") input.publicKeyPath = requireValue(argv, ++index, arg);
    else if (arg === "--cas-dir") input.casDir = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--package-out") input.packageOutPath = requireValue(argv, ++index, arg);
    else if (arg === "--allow-duplicate") input.allowDuplicate = true;
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run governance:proposal-custody -- --proposal <proposal.json> --signing-key <ed25519.pem> --public-key <ed25519.pub.pem> --cas-dir <dir> [--schema schema.json] [--package-out package.json] [--out report.json] [--allow-duplicate] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase13GovernanceProposalCustodyCli().then((report) => {
    if (report.status !== "ready_for_governance_review") process.exitCode = report.status === "blocked" ? 2 : 1;
  });
}
