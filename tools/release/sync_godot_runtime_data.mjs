import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const project = "apps/godot-client/project";
const packageSource = "content/canon-packages/dev/dev_seed_universe_package.json";
const manifestSource = "content/manifests/dev_seed_manifest_phase06.json";
const packageResource = "assets/canon/dev_seed_universe_package.json";
const runtimeData = [
  "content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json",
  "content/rpg-fixtures/phase11_class_archetype_readiness_manifest_20261113.json",
  "content/localization/phase21_repo_en_US_catalog_20260606.json",
  "content/localization/phase21_repo_es_ES_catalog_20260606.json",
  "content/localization/phase21_repo_fr_FR_catalog_20260606.json",
  "content/manifest-trust/phase21_manifest_trust_bundle_20260606.json",
  "content/network-fixtures/phase15_transport_simulation_matrix_20260606.json",
  "content/mod-fixtures/phase17_asset_import_fixture_20260608.json",
  "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
  "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
  "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json",
];

const args = process.argv.slice(2);
const write = args.length === 1 && args[0] === "--write";
if (args.length && !write) throw new Error("Usage: node tools/release/sync_godot_runtime_data.mjs [--write]");

const packageBytes = await readFile(resolve(root, packageSource));
const packageHash = createHash("sha256").update(packageBytes).digest("hex");
const manifestBytes = await readFile(resolve(root, manifestSource));
const manifest = JSON.parse(manifestBytes);
const canonPackage = JSON.parse(packageBytes);
if (packageBytes.includes(13)) {
  throw new Error(`${packageSource} must use LF line endings before hashing`);
}
if (
  manifest.canon_status !== "draft_local" ||
  manifest.package_path !== packageSource ||
  manifest.ruleset_version !== canonPackage.ruleset_version
) {
  throw new Error("Expected a local development manifest pinned to the package ruleset");
}
if (manifest.package_sha256 !== packageHash) {
  throw new Error("Review and version the development package before updating its pinned SHA-256");
}

const packagedManifest = {
  ...manifest,
  manifest_id: "dev_seed_manifest_phase06_packaged_godot",
  notes: "Packaged Godot dev fixture only. Not on-chain, not canonical, not production content.",
  package_path: packageResource,
};
const outputs = new Map([
  [`${project}/${packageResource}`, packageBytes],
  [
    `${project}/assets/canon/dev_seed_manifest_phase06.json`,
    Buffer.from(JSON.stringify(packagedManifest, null, 2) + "\n"),
  ],
]);
for (const path of runtimeData) {
  const bytes = await readFile(resolve(root, path));
  JSON.parse(bytes);
  outputs.set(`${project}/assets/runtime/${path}`, bytes);
}

const stale = [];
for (const [path, bytes] of outputs) {
  const destination = resolve(root, path);
  const existing = await readFile(destination).catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (existing?.equals(bytes)) continue;
  if (write) {
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
  } else {
    stale.push(path);
  }
}
if (stale.length) {
  throw new Error(`Stale Godot runtime data:\n${stale.join("\n")}\nRun npm run godot:sync-runtime-data -- --write`);
}
console.log(`Verified ${outputs.size} Godot runtime resources against their sources (canon SHA-256 ${packageHash}).`);
