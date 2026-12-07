import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { spawn } from "node:child_process";
import { godotExitCode } from "./godot_command";
import { pathToFileURL } from "node:url";
import {
  collectPhase21GodotProjectFiles,
  evaluatePhase21GodotExportReadiness,
  type Phase21GodotExportProfile,
} from "./phase21_godot_export_readiness_20260525";
import {
  evaluatePhase21PlatformExportExecutionReadiness,
  type Phase21PlatformExportArtifact,
  type Phase21PlatformExportTarget,
} from "./phase21_platform_export_execution_gate_20260526";

export interface Phase21GodotExportExecutionCliReport {
  schemaVersion: "phase21.godot_export_execution_cli.v1";
  authority: "non_canonical_godot_export_executor";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  projectPath: string;
  selectedTargets: Phase21PlatformExportTarget[];
  iosCredentialBoundary?: Phase21IosExportCredentialBoundary;
  productionSceneEvidence?: Phase21GodotProductionSceneExportEvidence;
  preExportSmoke?: Phase21GodotPreExportSmokeReport;
  exportCommands: Phase21GodotExportCommandPlan[];
  artifacts: Phase21PlatformExportArtifact[];
  supportingArtifacts: Phase21GodotSupportingExportArtifact[];
  webBundleStaticSmoke: Phase21GodotWebBundleStaticSmokeEvidence[];
  platformReview: ReturnType<typeof evaluatePhase21PlatformExportExecutionReadiness>;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21GodotExportCommandPlan {
  target: Phase21PlatformExportTarget;
  presetName: string;
  artifactPath: string;
  command: string[];
  exitCode?: number;
}

export interface Phase21GodotSupportingExportArtifact {
  target: Phase21PlatformExportTarget;
  artifactPath: string;
  role:
    | "web_runtime_js"
    | "web_runtime_wasm"
    | "web_resource_pack"
    | "web_audio_worklet"
    | "web_audio_position_worklet"
    | "web_icon"
    | "web_apple_touch_icon"
    | "web_splash_image";
  sha256: string;
  sizeBytes: number;
}

export interface Phase21GodotWebBundleStaticSmokeEvidence {
  schemaVersion: "phase21.godot_web_bundle_static_smoke.v1";
  authority: "non_canonical_godot_web_bundle_static_smoke";
  canonicalAuthority: false;
  target: "web";
  indexHtmlPath: string;
  indexHtmlSha256: string;
  executableStem: string;
  requiredHtmlReferences: Array<{
    role: "web_runtime_js" | "web_runtime_wasm" | "web_resource_pack" | "web_icon" | "web_apple_touch_icon" | "web_splash_image";
    fileName: string;
    present: boolean;
  }>;
  unsafeMarkerMatches: string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotPreExportSmokeReport {
  phaseScaffoldCommand: string[];
  phaseScaffoldExitCode: number;
  headlessBootstrapCommand: string[];
  headlessBootstrapExitCode: number;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21IosExportCredentialBoundary {
  requiredForSelectedExport: boolean;
  appleTeamIdConfigured: boolean;
  appleTeamIdRedacted?: string;
  provisioningProfileUuidConfigured: boolean;
  provisioningProfileUuidRedacted?: string;
  codeSignIdentityConfigured: boolean;
  codeSignIdentityRedacted?: string;
  exportPresetPatchedForExecution: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotProductionSceneExportEvidence {
  schemaVersion: "phase21.godot_production_scene_export_evidence.v1";
  authority: "non_canonical_godot_production_scene_export_evidence";
  canonicalAuthority: false;
  settlementAuthority: false;
  mainScene: string;
  mainSceneExpected: "res://scenes/bootstrap.tscn";
  mainSceneWired: boolean;
  integratedFlowResource: "res://src/runtime/phase21_gameplay_flow_view_20260605.gd";
  integratedFlowResourcePresent: boolean;
  integratedFlowResourceSha256?: string;
  contentManifestPath: "res://assets/phase21_gameplay_scene_manifest_20260605.json";
  contentManifestPresent: boolean;
  contentManifestSha256?: string;
  contentManifestSchema?: string;
  contentManifestId?: string;
  contentManifestCanonicalAuthority?: boolean;
  contentManifestSettlementAuthority?: boolean;
  contentAssetPath?: string;
  contentAssetPresent: boolean;
  contentAssetSha256?: string;
  originCanonPackagePath: "content/canon-packages/dev/dev_seed_universe_package.json";
  originCanonPackagePresent: boolean;
  originCanonPackageSha256?: string;
  packagedCanonManifestPath: "res://assets/canon/dev_seed_manifest_phase06.json";
  packagedCanonManifestPresent: boolean;
  packagedCanonManifestSha256?: string;
  packagedCanonPackagePath: "res://assets/canon/dev_seed_universe_package.json";
  packagedCanonPackagePresent: boolean;
  packagedCanonPackageSha256?: string;
  packagedCanonManifestPackageSha256?: string;
  originResolverHash?: string;
  startingAreaContentHash?: string;
  actIQuestHash?: string;
  originStartTutorialHash?: string;
  originStartPresentationHash?: string;
  npcFactionLawHash?: string;
  convergenceEquationHash?: string;
  originNativeAssetHash?: string;
  runtimeDependencies: Phase21GodotRuntimeDependencyEvidence[];
  exportedRuntimeDependencies: Phase21GodotExportedRuntimeDependencyEvidence[];
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotRuntimeDependencyEvidence {
  resourcePath: string;
  present: boolean;
  sha256?: string;
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase21GodotExportedRuntimeDependencyEvidence {
  resourcePath: string;
  sourcePath: string;
  present: boolean;
  sha256?: string;
  sourceSha256?: string;
  exportedComparableSha256?: string;
  sourceComparableSha256?: string;
  sourceLogicMatchesExported: boolean;
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase21GodotExportedRuntimeDriftReport {
  schemaVersion: "phase21.godot_exported_runtime_drift.v1";
  authority: "non_canonical_godot_exported_runtime_drift";
  canonicalAuthority: false;
  settlementAuthority: false;
  projectPath: string;
  dependencies: Phase21GodotExportedRuntimeDependencyEvidence[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  status: "passed" | "blocked";
  reportHash: string;
}

export interface Phase21GodotExportExecutionIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  mkdir(path: string): Promise<void>;
  readBinary(path: string): Promise<Buffer>;
  fileSize(path: string): Promise<number>;
  runCommand(command: string, args: readonly string[], cwd: string): Promise<{ exitCode: number; stdout: string; stderr: string }>;
  collectProjectFiles(projectPath: string): ReturnType<typeof collectPhase21GodotProjectFiles>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  projectPath: string;
  godotBin: string;
  targets?: Phase21PlatformExportTarget[];
  iosTeamId?: string;
  iosProvisioningProfileUuid?: string;
  iosCodeSignIdentity?: string;
  outputPath?: string;
  pretty: boolean;
}

const DEFAULT_PROJECT_PATH = "apps/godot-client/project";
const DEFAULT_GODOT_BIN = "godot";
const ALL_EXPORT_TARGETS: Phase21PlatformExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE21_GODOT_RUNTIME_DEPENDENCY_PATHS = [
  "res://src/adapters/Phase21IndexerApiAdapter.gd",
  "res://src/adapters/Phase21IndexerHttpClient.gd",
  "res://src/runtime/Phase21CanonPackageMirrorLoader.gd",
  "res://src/runtime/phase21_origin_production_view_20260606.gd",
] as const;
export const PHASE21_GODOT_EXPORTED_RUNTIME_DEPENDENCY_PATHS = [
  {
    resourcePath: "res://src/exported_runtime/phase11_progression_review_handoff_20260521.gd",
    sourcePath: "engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd",
  },
  {
    resourcePath: "res://src/exported_runtime/phase15_network_risk_gate_20260521.gd",
    sourcePath: "engine/network-runtime/phase15_network_risk_gate_20260521.gd",
  },
  {
    resourcePath: "res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd",
    sourcePath: "engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd",
  },
  {
    resourcePath: "res://src/exported_runtime/phase15_websocket_transport_adapter_20260608.gd",
    sourcePath: "engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd",
  },
] as const;

export function evaluatePhase21GodotRuntimeDependencyEvidence(
  dependencies: readonly Phase21GodotRuntimeDependencyEvidence[] | undefined,
): { checks: string[]; blockers: string[] } {
  const checks: string[] = [];
  const blockers: string[] = [];
  if (!Array.isArray(dependencies)) {
    return { checks, blockers: ["godot_production_runtime_dependencies_missing"] };
  }
  const byResourcePath = new Map(dependencies.map((dependency) => [dependency.resourcePath, dependency]));
  for (const resourcePath of PHASE21_GODOT_RUNTIME_DEPENDENCY_PATHS) {
    const dependency = byResourcePath.get(resourcePath);
    if (!dependency) {
      blockers.push(`godot_production_runtime_dependency_required_missing:${resourcePath}`);
      continue;
    }
    if (dependency.present !== true) blockers.push(`godot_production_runtime_dependency_not_present:${resourcePath}`);
    if (!dependency.sha256 || !SHA256_PATTERN.test(dependency.sha256)) {
      blockers.push(`godot_production_runtime_dependency_hash_invalid:${resourcePath}`);
    }
    if (dependency.canonicalAuthority !== false) {
      blockers.push(`godot_production_runtime_dependency_claims_canonical_authority:${resourcePath}`);
    }
    if (dependency.settlementAuthority !== false) {
      blockers.push(`godot_production_runtime_dependency_claims_settlement_authority:${resourcePath}`);
    }
    if (
      dependency.present === true &&
      typeof dependency.sha256 === "string" &&
      SHA256_PATTERN.test(dependency.sha256) &&
      dependency.canonicalAuthority === false &&
      dependency.settlementAuthority === false
    ) {
      checks.push(`godot_production_runtime_dependency_required_bound:${resourcePath}`);
    }
  }
  for (const dependency of dependencies) {
    if (!PHASE21_GODOT_RUNTIME_DEPENDENCY_PATHS.includes(dependency.resourcePath as typeof PHASE21_GODOT_RUNTIME_DEPENDENCY_PATHS[number])) {
      blockers.push(`godot_production_runtime_dependency_unexpected:${dependency.resourcePath}`);
    }
  }
  if (blockers.length === 0) checks.push("godot_production_runtime_dependencies_required_set_bound");
  return { checks, blockers };
}

export function computePhase21GodotExportExecutionReportHash(
  report: Phase21GodotExportExecutionCliReport | Omit<Phase21GodotExportExecutionCliReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export function computePhase21GodotExportedRuntimeDriftReportHash(
  report: Phase21GodotExportedRuntimeDriftReport | Omit<Phase21GodotExportedRuntimeDriftReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

const USAGE = [
  "Usage: npm run release:godot-export -- [--project-path <path>] [--godot-bin <path>] [--target <target>] [--ios-team-id <team>] [--ios-provisioning-profile-uuid <uuid>] [--ios-codesign-identity <identity>] [--out <report.json>] [--pretty]",
  "",
  "Targets: android, ios, windows, macos, linux, web. Omit --target to run all committed dev/unsigned presets.",
  "Environment fallback: APPLE_DEVELOPER_TEAM_ID, GODOT_IOS_PROVISIONING_PROFILE_UUID, GODOT_IOS_CODESIGN_IDENTITY.",
].join("\n");

export async function runPhase21GodotExportExecutionCli(
  args: readonly string[],
  io: Phase21GodotExportExecutionIo = nodeIo,
): Promise<Phase21GodotExportExecutionCliReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotExportExecutionReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot export execution ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotExportExecutionReport(
  input: {
    projectPath: string;
    godotBin: string;
    targets?: readonly Phase21PlatformExportTarget[];
    iosTeamId?: string;
    iosProvisioningProfileUuid?: string;
    iosCodeSignIdentity?: string;
  },
  io: Pick<Phase21GodotExportExecutionIo, "readText" | "mkdir" | "readBinary" | "fileSize" | "runCommand" | "collectProjectFiles"> &
    Partial<Pick<Phase21GodotExportExecutionIo, "writeText">>,
): Promise<Phase21GodotExportExecutionCliReport> {
  const projectPath = normalizePath(input.projectPath);
  const exportPresetsPath = resolve(projectPath, "export_presets.cfg");
  const projectFilePath = resolve(projectPath, "project.godot");
  const exportPresetsText = await io.readText(exportPresetsPath);
  const projectFileText = await io.readText(projectFilePath);
  const productionSceneEvidence = await collectProductionSceneExportEvidence({ projectPath, projectFileText, io });
  const readiness = evaluatePhase21GodotExportReadiness({
    exportPresetsText,
    projectFileText,
    projectFiles: io.collectProjectFiles(projectPath),
  });
  const checks = [
    "godot_export_presets_loaded",
    ...productionSceneEvidence.checks,
    ...readiness.checks.map((check) => `readiness:${check}`),
  ];
  const blockers = [
    ...productionSceneEvidence.blockers,
    ...readiness.blockers.map((blocker) => `readiness:${blocker}`),
  ];
  const warnings = [
    "godot_exports_are_dev_unsigned_until_signing_notarization_and_platform_review_exist",
    ...productionSceneEvidence.warnings,
    ...readiness.warnings.map((warning) => `readiness:${warning}`),
  ];
  const selectedTargetSet = new Set<Phase21PlatformExportTarget>(input.targets ?? ALL_EXPORT_TARGETS);
  const profiles = readiness.profiles.filter((profile) => selectedTargetSet.has(targetFromProfile(profile)));
  const missingTargets = [...selectedTargetSet].filter(
    (target) => !readiness.profiles.some((profile) => targetFromProfile(profile) === target),
  );
  blockers.push(...missingTargets.map((target) => `export_profile_missing:${target}`));
  const iosCredentialBoundary = buildIosCredentialBoundary({
    selectedTargets: selectedTargetSet,
    iosTeamId: input.iosTeamId,
    iosProvisioningProfileUuid: input.iosProvisioningProfileUuid,
    iosCodeSignIdentity: input.iosCodeSignIdentity,
    canPatchExportPresets: typeof io.writeText === "function",
  });
  checks.push(...iosCredentialBoundary.checks);
  blockers.push(...iosCredentialBoundary.blockers);
  warnings.push(...iosCredentialBoundary.warnings);

  if (blockers.length > 0) {
    const platformReview = evaluatePhase21PlatformExportExecutionReadiness({
      artifacts: [],
      exportTemplatesInstalled: false,
      releaseManifestUpdated: false,
      artifactHashesRecorded: false,
      deterministicReplaySmokePassed: false,
      telemetryRedactionSmokePassed: false,
    });
    return finalizePhase21GodotExportExecutionReport({
      schemaVersion: "phase21.godot_export_execution_cli.v1",
      authority: "non_canonical_godot_export_executor",
      canonicalAuthority: false,
      status: "blocked",
      projectPath,
      selectedTargets: [...selectedTargetSet],
      iosCredentialBoundary,
      productionSceneEvidence,
      preExportSmoke: undefined,
      exportCommands: [],
      artifacts: [],
      supportingArtifacts: [],
      webBundleStaticSmoke: [],
      platformReview,
      checks,
      blockers,
      warnings,
    });
  }

  const exportCommands: Phase21GodotExportCommandPlan[] = [];
  const artifacts: Phase21PlatformExportArtifact[] = [];
  const supportingArtifacts: Phase21GodotSupportingExportArtifact[] = [];
  const webBundleStaticSmoke: Phase21GodotWebBundleStaticSmokeEvidence[] = [];
  const preExportSmoke = await runPreExportGodotSmoke({ projectPath, godotBin: input.godotBin }, io);
  checks.push(...preExportSmoke.checks);
  blockers.push(...preExportSmoke.blockers);
  warnings.push(...preExportSmoke.warnings);
  if (preExportSmoke.blockers.length > 0) {
    const platformReview = evaluatePhase21PlatformExportExecutionReadiness({
      artifacts: [],
      exportTemplatesInstalled: false,
      releaseManifestUpdated: false,
      artifactHashesRecorded: false,
      deterministicReplaySmokePassed: false,
      telemetryRedactionSmokePassed: false,
    });
    return finalizePhase21GodotExportExecutionReport({
      schemaVersion: "phase21.godot_export_execution_cli.v1",
      authority: "non_canonical_godot_export_executor",
      canonicalAuthority: false,
      status: "failed",
      projectPath,
      selectedTargets: [...selectedTargetSet],
      iosCredentialBoundary,
      productionSceneEvidence,
      preExportSmoke,
      exportCommands: [],
      artifacts: [],
      supportingArtifacts: [],
      webBundleStaticSmoke: [],
      platformReview,
      checks,
      blockers,
      warnings,
    });
  }
  const originalExportPresetsText = exportPresetsText;
  let exportPresetsPatched = false;
  try {
    if (selectedTargetSet.has("ios")) {
      const patchedExportPresetsText = patchIosExportPresetCredentials(originalExportPresetsText, {
        iosTeamId: input.iosTeamId,
        iosProvisioningProfileUuid: input.iosProvisioningProfileUuid,
        iosCodeSignIdentity: input.iosCodeSignIdentity,
      });
      await io.writeText?.(exportPresetsPath, patchedExportPresetsText);
      exportPresetsPatched = true;
    }
    for (const profile of profiles) {
      const target = targetFromProfile(profile);
      const absoluteArtifactPath = resolve(projectPath, profile.exportPath);
      const artifactPath = normalizePath(relative(process.cwd(), absoluteArtifactPath));
      await io.mkdir(dirname(absoluteArtifactPath));
      const command = [input.godotBin, "--headless", "--path", projectPath, "--export-release", profile.name, absoluteArtifactPath];
      const result = await io.runCommand(input.godotBin, command.slice(1), process.cwd());
      const exitCode = godotExitCode(result);
      const plan: Phase21GodotExportCommandPlan = {
        target,
        presetName: profile.name,
        artifactPath,
        command,
        exitCode,
      };
      exportCommands.push(plan);
      if (exitCode !== 0) {
        blockers.push(`godot_export_command_failed:${target}`);
        warnings.push(`godot_export_stderr:${target}:${redactCommandOutput(result.stderr)}`);
        continue;
      }
      try {
        const bytes = await io.readBinary(absoluteArtifactPath);
        const size = await io.fileSize(absoluteArtifactPath);
        if (size <= 0) blockers.push(`godot_export_artifact_empty:${target}`);
        const supporting = await collectSupportingExportArtifacts({
          target,
          absoluteArtifactPath,
          io,
        });
        supportingArtifacts.push(...supporting.artifacts);
        if (supporting.webBundleStaticSmoke) webBundleStaticSmoke.push(supporting.webBundleStaticSmoke);
        checks.push(...supporting.checks);
        blockers.push(...supporting.blockers);
        artifacts.push({
          target,
          artifactPath,
          sha256: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
          sizeBytes: size,
          unsignedDevProfile: true,
          executedExport: true,
          smokeTestPassed: size > 0 && supporting.blockers.length === 0,
          signingEvidencePresent: false,
          notarizationEvidencePresent: false,
          platformPolicyReviewPresent: false,
          secretsBundled: false,
        });
        checks.push(`godot_export_executed:${target}`, `godot_export_artifact_hashed:${target}`);
      } catch (error) {
        blockers.push(`godot_export_artifact_missing:${target}:${messageFromError(error)}`);
      }
    }
  } finally {
    if (exportPresetsPatched) await io.writeText?.(exportPresetsPath, originalExportPresetsText);
  }

  const platformReview = evaluatePhase21PlatformExportExecutionReadiness({
    artifacts,
    exportTemplatesInstalled: exportCommands.length > 0,
    releaseManifestUpdated: false,
    artifactHashesRecorded: artifacts.length === profiles.length,
    deterministicReplaySmokePassed: preExportSmoke.blockers.length === 0 && artifacts.length === profiles.length,
    telemetryRedactionSmokePassed: preExportSmoke.blockers.length === 0 && artifacts.length === profiles.length,
  });
  warnings.push(...platformReview.warnings.map((warning) => `platform_review:${warning}`));

  return finalizePhase21GodotExportExecutionReport({
    schemaVersion: "phase21.godot_export_execution_cli.v1",
    authority: "non_canonical_godot_export_executor",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "passed" : "failed",
    projectPath,
    selectedTargets: [...selectedTargetSet],
    iosCredentialBoundary: { ...iosCredentialBoundary, exportPresetPatchedForExecution: exportPresetsPatched },
    productionSceneEvidence,
    preExportSmoke,
    exportCommands,
    artifacts,
    supportingArtifacts,
    webBundleStaticSmoke,
    platformReview,
    checks,
    blockers,
    warnings,
  });
}

function finalizePhase21GodotExportExecutionReport(
  report: Omit<Phase21GodotExportExecutionCliReport, "reportHash">,
): Phase21GodotExportExecutionCliReport {
  return {
    ...report,
    reportHash: computePhase21GodotExportExecutionReportHash(report),
  };
}

async function collectSupportingExportArtifacts(input: {
  target: Phase21PlatformExportTarget;
  absoluteArtifactPath: string;
  io: Pick<Phase21GodotExportExecutionIo, "readText" | "readBinary" | "fileSize">;
}): Promise<{
  artifacts: Phase21GodotSupportingExportArtifact[];
  webBundleStaticSmoke?: Phase21GodotWebBundleStaticSmokeEvidence;
  checks: string[];
  blockers: string[];
}> {
  if (input.target !== "web") return { artifacts: [], checks: [], blockers: [] };
  const dir = dirname(input.absoluteArtifactPath);
  const stem = basename(input.absoluteArtifactPath, extname(input.absoluteArtifactPath));
  const required = [
    { role: "web_runtime_js" as const, path: join(dir, `${stem}.js`) },
    { role: "web_runtime_wasm" as const, path: join(dir, `${stem}.wasm`) },
    { role: "web_resource_pack" as const, path: join(dir, `${stem}.pck`) },
    { role: "web_audio_worklet" as const, path: join(dir, `${stem}.audio.worklet.js`) },
    { role: "web_audio_position_worklet" as const, path: join(dir, `${stem}.audio.position.worklet.js`) },
    { role: "web_icon" as const, path: join(dir, `${stem}.icon.png`) },
    { role: "web_apple_touch_icon" as const, path: join(dir, `${stem}.apple-touch-icon.png`) },
    { role: "web_splash_image" as const, path: join(dir, `${stem}.png`) },
  ];
  const artifacts: Phase21GodotSupportingExportArtifact[] = [];
  const checks: string[] = [];
  const blockers: string[] = [];
  for (const sidecar of required) {
    const artifactPath = normalizePath(relative(process.cwd(), sidecar.path));
    try {
      const bytes = await input.io.readBinary(sidecar.path);
      const size = await input.io.fileSize(sidecar.path);
      if (size <= 0) {
        blockers.push(`godot_export_supporting_artifact_empty:web:${sidecar.role}`);
        continue;
      }
      artifacts.push({
        target: "web",
        artifactPath,
        role: sidecar.role,
        sha256: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
        sizeBytes: size,
      });
      checks.push(`godot_export_supporting_artifact_hashed:web:${sidecar.role}`);
    } catch (error) {
      blockers.push(`godot_export_supporting_artifact_missing:web:${sidecar.role}:${messageFromError(error)}`);
    }
  }
  const webBundleStaticSmoke = await collectWebBundleStaticSmoke({
    indexHtmlPath: input.absoluteArtifactPath,
    executableStem: stem,
    io: input.io,
  });
  checks.push(...webBundleStaticSmoke.checks);
  blockers.push(...webBundleStaticSmoke.blockers);
  return { artifacts, webBundleStaticSmoke, checks, blockers };
}

async function collectWebBundleStaticSmoke(input: {
  indexHtmlPath: string;
  executableStem: string;
  io: Pick<Phase21GodotExportExecutionIo, "readText">;
}): Promise<Phase21GodotWebBundleStaticSmokeEvidence> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["web_bundle_static_smoke_is_not_browser_or_device_approval"];
  let indexHtml = "";
  let indexHtmlSha256 = "sha256:";
  try {
    indexHtml = await input.io.readText(input.indexHtmlPath);
    indexHtmlSha256 = `sha256:${createHash("sha256").update(indexHtml).digest("hex")}`;
    if (indexHtml.length > 0) checks.push("godot_web_bundle_index_html_hashed");
    else blockers.push("godot_web_bundle_index_html_empty");
  } catch (error) {
    blockers.push(`godot_web_bundle_index_html_missing:${messageFromError(error)}`);
  }

  const requiredHtmlReferences: Phase21GodotWebBundleStaticSmokeEvidence["requiredHtmlReferences"] = [
    { role: "web_runtime_js" as const, fileName: `${input.executableStem}.js`, present: false },
    { role: "web_runtime_wasm" as const, fileName: `${input.executableStem}.wasm`, present: false },
    { role: "web_resource_pack" as const, fileName: `${input.executableStem}.pck`, present: false },
    { role: "web_icon" as const, fileName: `${input.executableStem}.icon.png`, present: false },
    { role: "web_apple_touch_icon" as const, fileName: `${input.executableStem}.apple-touch-icon.png`, present: false },
    { role: "web_splash_image" as const, fileName: `${input.executableStem}.png`, present: false },
  ].map((reference) => ({ ...reference, present: indexHtml.includes(reference.fileName) }));

  for (const reference of requiredHtmlReferences) {
    if (reference.present) checks.push(`godot_web_bundle_html_reference_present:${reference.role}`);
    else blockers.push(`godot_web_bundle_html_reference_missing:${reference.role}:${reference.fileName}`);
  }

  const unsafeMarkerMatches = collectWebBundleUnsafeMarkers(indexHtml);
  if (unsafeMarkerMatches.length === 0) checks.push("godot_web_bundle_no_dev_endpoint_or_secret_markers");
  else blockers.push(...unsafeMarkerMatches.map((marker) => `godot_web_bundle_unsafe_marker:${marker}`));

  return {
    schemaVersion: "phase21.godot_web_bundle_static_smoke.v1",
    authority: "non_canonical_godot_web_bundle_static_smoke",
    canonicalAuthority: false,
    target: "web",
    indexHtmlPath: normalizePath(relative(process.cwd(), input.indexHtmlPath)),
    indexHtmlSha256,
    executableStem: input.executableStem,
    requiredHtmlReferences,
    unsafeMarkerMatches,
    checks,
    blockers,
    warnings,
  };
}

function collectWebBundleUnsafeMarkers(indexHtml: string): string[] {
  const unsafePatterns: Array<{ label: string; pattern: RegExp }> = [
    { label: "localhost_endpoint", pattern: /https?:\/\/localhost\b/i },
    { label: "loopback_endpoint", pattern: /https?:\/\/127\.0\.0\.1\b/i },
    { label: "wildcard_endpoint", pattern: /https?:\/\/0\.0\.0\.0\b/i },
    { label: "private_key_marker", pattern: /\b(?:DEPLOYER_PRIVATE_KEY|PRIVATE_KEY|BEGIN PRIVATE KEY)\b/i },
    { label: "rpc_secret_env_marker", pattern: /\b(?:BASE_SEPOLIA_RPC_URL|BASESCAN_API_KEY|DATABASE_URL)\b/i },
    { label: "api_key_marker", pattern: /\bapi[_-]?key\b/i },
    { label: "password_marker", pattern: /\bpassword\b/i },
  ];
  return unsafePatterns.filter(({ pattern }) => pattern.test(indexHtml)).map(({ label }) => label);
}

async function collectProductionSceneExportEvidence(input: {
  projectPath: string;
  projectFileText: string;
  io: Pick<Phase21GodotExportExecutionIo, "readText" | "readBinary" | "fileSize">;
}): Promise<Phase21GodotProductionSceneExportEvidence> {
  const mainSceneExpected = "res://scenes/bootstrap.tscn" as const;
  const integratedFlowResource = "res://src/runtime/phase21_gameplay_flow_view_20260605.gd" as const;
  const contentManifestPath = "res://assets/phase21_gameplay_scene_manifest_20260605.json" as const;
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["production_scene_evidence_is_local_export_binding_not_platform_approval"];
  const mainScene = parseGodotProjectString(input.projectFileText, "run/main_scene") ?? "";
  const mainSceneWired = mainScene === mainSceneExpected;
  if (mainSceneWired) checks.push("godot_production_main_scene_bootstrap_bound");
  else blockers.push(`godot_production_main_scene_not_bootstrap:${mainScene || "<missing>"}`);

  let integratedFlowResourcePresent = false;
  let integratedFlowResourceSha256: string | undefined;
  try {
    const bytes = await input.io.readBinary(resourcePathToFsPath(input.projectPath, integratedFlowResource));
    if (bytes.length > 0) {
      integratedFlowResourcePresent = true;
      integratedFlowResourceSha256 = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
      checks.push("godot_production_integrated_flow_resource_hashed");
    } else blockers.push("godot_production_integrated_flow_resource_empty");
  } catch (error) {
    blockers.push(`godot_production_integrated_flow_resource_missing:${messageFromError(error)}`);
  }

  let contentManifestPresent = false;
  let contentManifestSha256: string | undefined;
  let contentManifestSchema: string | undefined;
  let contentManifestId: string | undefined;
  let contentManifestCanonicalAuthority: boolean | undefined;
  let contentManifestSettlementAuthority: boolean | undefined;
  let contentAssetPath: string | undefined;
  let contentAssetPresent = false;
  let contentAssetSha256: string | undefined;
  const originCanonPackagePath = "content/canon-packages/dev/dev_seed_universe_package.json" as const;
  let originCanonPackagePresent = false;
  let originCanonPackageSha256: string | undefined;
  const packagedCanonManifestPath = "res://assets/canon/dev_seed_manifest_phase06.json" as const;
  const packagedCanonPackagePath = "res://assets/canon/dev_seed_universe_package.json" as const;
  let packagedCanonManifestPresent = false;
  let packagedCanonManifestSha256: string | undefined;
  let packagedCanonPackagePresent = false;
  let packagedCanonPackageSha256: string | undefined;
  let packagedCanonManifestPackageSha256: string | undefined;
  let originResolverHash: string | undefined;
  let startingAreaContentHash: string | undefined;
  let actIQuestHash: string | undefined;
  let originStartTutorialHash: string | undefined;
  let originStartPresentationHash: string | undefined;
  let npcFactionLawHash: string | undefined;
  let convergenceEquationHash: string | undefined;
  let originNativeAssetHash: string | undefined;
  try {
    const manifestFsPath = resourcePathToFsPath(input.projectPath, contentManifestPath);
    const manifestText = await input.io.readText(manifestFsPath);
    const manifestBytes = Buffer.from(manifestText, "utf8");
    if (manifestBytes.length > 0) {
      contentManifestPresent = true;
      contentManifestSha256 = `sha256:${createHash("sha256").update(manifestBytes).digest("hex")}`;
      checks.push("godot_production_content_manifest_hashed");
    } else blockers.push("godot_production_content_manifest_empty");
    const manifest = JSON.parse(manifestText) as Record<string, unknown>;
    contentManifestSchema = stringField(manifest, "schema_version");
    contentManifestId = stringField(manifest, "manifest_id");
    contentManifestCanonicalAuthority = booleanField(manifest, "canonical_authority");
    contentManifestSettlementAuthority = booleanField(manifest, "settlement_authority");
    contentAssetPath = stringField(recordField(manifest, "scene_asset"), "path");
    if (contentManifestSchema === "phase21.gameplay_scene_content.v1") checks.push("godot_production_content_manifest_schema_bound");
    else blockers.push(`godot_production_content_manifest_schema_invalid:${contentManifestSchema ?? "<missing>"}`);
    if (contentManifestId === "phase21_integrated_gameplay_scene_content_20260605") checks.push("godot_production_content_manifest_id_bound");
    else blockers.push(`godot_production_content_manifest_id_invalid:${contentManifestId ?? "<missing>"}`);
    if (contentManifestCanonicalAuthority === false) checks.push("godot_production_content_manifest_non_canonical");
    else blockers.push("godot_production_content_manifest_claims_canonical_authority");
    if (contentManifestSettlementAuthority === false) checks.push("godot_production_content_manifest_non_settlement");
    else blockers.push("godot_production_content_manifest_claims_settlement_authority");
  } catch (error) {
    blockers.push(`godot_production_content_manifest_missing_or_invalid:${messageFromError(error)}`);
  }

  if (contentAssetPath) {
    try {
      const assetBytes = await input.io.readBinary(resourcePathToFsPath(input.projectPath, contentAssetPath));
      const assetSize = await input.io.fileSize(resourcePathToFsPath(input.projectPath, contentAssetPath));
      if (assetSize > 0) {
        contentAssetPresent = true;
        contentAssetSha256 = `sha256:${createHash("sha256").update(assetBytes).digest("hex")}`;
        checks.push("godot_production_content_asset_hashed");
      } else blockers.push(`godot_production_content_asset_empty:${contentAssetPath}`);
    } catch (error) {
      blockers.push(`godot_production_content_asset_missing:${contentAssetPath}:${messageFromError(error)}`);
    }
  } else blockers.push("godot_production_content_asset_path_missing");

  try {
    const repoRoot = resolve(input.projectPath, "../../..");
    const canonPackageText = await input.io.readText(join(repoRoot, originCanonPackagePath));
    const canonPackageBytes = Buffer.from(canonPackageText, "utf8");
    if (canonPackageBytes.length > 0) {
      originCanonPackagePresent = true;
      originCanonPackageSha256 = `sha256:${createHash("sha256").update(canonPackageBytes).digest("hex")}`;
      checks.push("godot_origin_canon_package_hashed");
    } else blockers.push("godot_origin_canon_package_empty");
    const canonPackage = JSON.parse(canonPackageText) as Record<string, unknown>;
    originResolverHash = hashJsonRecord(recordField(canonPackage, "origin_character_creation"));
    startingAreaContentHash = hashJsonRecord({
      starting_areas: arrayField(canonPackage, "starting_areas"),
      starting_area_maps: arrayField(canonPackage, "starting_area_maps"),
    });
    actIQuestHash = hashJsonRecord({ act_i_origin_quests: arrayField(canonPackage, "act_i_origin_quests") });
    originStartTutorialHash = hashJsonRecord({ origin_start_tutorial_scripts: arrayField(canonPackage, "origin_start_tutorial_scripts") });
    originStartPresentationHash = hashJsonRecord({ origin_start_presentation_profiles: arrayField(canonPackage, "origin_start_presentation_profiles") });
    npcFactionLawHash = hashJsonRecord({
      origin_npcs: arrayField(canonPackage, "origin_npcs"),
      origin_factions: arrayField(canonPackage, "origin_factions"),
      origin_local_laws: arrayField(canonPackage, "origin_local_laws"),
    });
    convergenceEquationHash = hashJsonRecord(recordField(canonPackage, "convergence_equation"));
    originNativeAssetHash = hashJsonRecord(
      arrayField(canonPackage, "starting_area_maps").map((entry) =>
        stringField(recordField(entry, "visual_theme_tokens"), "native_asset_id") ?? "",
      ),
    );
    if (arrayField(canonPackage, "starting_area_maps").length >= 17) checks.push("godot_origin_starting_area_maps_bound");
    else blockers.push("godot_origin_starting_area_maps_incomplete");
    if (arrayField(canonPackage, "act_i_origin_quests").length >= 16) checks.push("godot_origin_act_i_quests_bound");
    else blockers.push("godot_origin_act_i_quests_incomplete");
    if (arrayField(canonPackage, "origin_start_tutorial_scripts").length >= 16) checks.push("godot_origin_start_tutorial_scripts_bound");
    else blockers.push("godot_origin_start_tutorial_scripts_incomplete");
    if (arrayField(canonPackage, "origin_start_presentation_profiles").length >= 16) checks.push("godot_origin_start_presentation_profiles_bound");
    else blockers.push("godot_origin_start_presentation_profiles_incomplete");
    if (arrayField(canonPackage, "origin_npcs").length >= 48) checks.push("godot_origin_npc_records_bound");
    else blockers.push("godot_origin_npc_records_incomplete");
    if (arrayField(canonPackage, "origin_factions").length >= 32) checks.push("godot_origin_faction_records_bound");
    else blockers.push("godot_origin_faction_records_incomplete");
    if (arrayField(canonPackage, "origin_local_laws").length >= 16) checks.push("godot_origin_local_law_records_bound");
    else blockers.push("godot_origin_local_law_records_incomplete");
    if (Object.keys(recordField(recordField(canonPackage, "convergence_equation"), "origin_discovery_variants")).length >= 16) {
      checks.push("godot_origin_convergence_variants_bound");
    } else blockers.push("godot_origin_convergence_variants_incomplete");
  } catch (error) {
    blockers.push(`godot_origin_canon_package_missing_or_invalid:${messageFromError(error)}`);
  }

  try {
    const packagedManifestText = await input.io.readText(resourcePathToFsPath(input.projectPath, packagedCanonManifestPath));
    const packagedManifestBytes = Buffer.from(packagedManifestText, "utf8");
    if (packagedManifestBytes.length > 0) {
      packagedCanonManifestPresent = true;
      packagedCanonManifestSha256 = `sha256:${createHash("sha256").update(packagedManifestBytes).digest("hex")}`;
      checks.push("godot_packaged_canon_manifest_hashed");
    } else blockers.push("godot_packaged_canon_manifest_empty");
    const packagedManifest = JSON.parse(packagedManifestText) as Record<string, unknown>;
    packagedCanonManifestPackageSha256 = stringField(packagedManifest, "package_sha256");
    if (stringField(packagedManifest, "package_path") === "assets/canon/dev_seed_universe_package.json") {
      checks.push("godot_packaged_canon_manifest_package_path_bound");
    } else blockers.push("godot_packaged_canon_manifest_package_path_invalid");
  } catch (error) {
    blockers.push(`godot_packaged_canon_manifest_missing_or_invalid:${messageFromError(error)}`);
  }

  try {
    const packagedPackageBytes = await input.io.readBinary(resourcePathToFsPath(input.projectPath, packagedCanonPackagePath));
    if (packagedPackageBytes.length > 0) {
      packagedCanonPackagePresent = true;
      packagedCanonPackageSha256 = `sha256:${createHash("sha256").update(packagedPackageBytes).digest("hex")}`;
      checks.push("godot_packaged_canon_package_hashed");
      if (packagedCanonManifestPackageSha256 && packagedCanonPackageSha256 === `sha256:${packagedCanonManifestPackageSha256}`) {
        checks.push("godot_packaged_canon_package_hash_matches_manifest");
      } else blockers.push("godot_packaged_canon_package_hash_mismatch");
      if (originCanonPackageSha256 && packagedCanonPackageSha256 === originCanonPackageSha256) {
        checks.push("godot_packaged_canon_package_matches_repo_source");
      } else blockers.push("godot_packaged_canon_package_repo_source_mismatch");
    } else blockers.push("godot_packaged_canon_package_empty");
  } catch (error) {
    blockers.push(`godot_packaged_canon_package_missing:${messageFromError(error)}`);
  }

  const runtimeDependencies = await Promise.all(
    PHASE21_GODOT_RUNTIME_DEPENDENCY_PATHS.map(async (resourcePath): Promise<Phase21GodotRuntimeDependencyEvidence> => {
      const baseEvidence = {
        resourcePath,
        canonicalAuthority: false as const,
        settlementAuthority: false as const,
      };
      try {
        const bytes = await input.io.readBinary(resourcePathToFsPath(input.projectPath, resourcePath));
        if (bytes.length <= 0) {
          blockers.push(`godot_production_runtime_dependency_empty:${resourcePath}`);
          return { ...baseEvidence, present: false };
        }
        const sha256 = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
        checks.push(`godot_production_runtime_dependency_hashed:${resourcePath}`);
        return { ...baseEvidence, present: true, sha256 };
      } catch (error) {
        blockers.push(`godot_production_runtime_dependency_missing:${resourcePath}:${messageFromError(error)}`);
        return { ...baseEvidence, present: false };
      }
    }),
  );
  const runtimeDependencyEvaluation = evaluatePhase21GodotRuntimeDependencyEvidence(runtimeDependencies);
  checks.push(...runtimeDependencyEvaluation.checks);
  blockers.push(...runtimeDependencyEvaluation.blockers);

  const driftReport = await buildPhase21GodotExportedRuntimeDriftReport({ projectPath: input.projectPath }, input.io);
  const exportedRuntimeDependencies = driftReport.dependencies;
  checks.push(...driftReport.checks);
  blockers.push(...driftReport.blockers);

  return {
    schemaVersion: "phase21.godot_production_scene_export_evidence.v1",
    authority: "non_canonical_godot_production_scene_export_evidence",
    canonicalAuthority: false,
    settlementAuthority: false,
    mainScene,
    mainSceneExpected,
    mainSceneWired,
    integratedFlowResource,
    integratedFlowResourcePresent,
    integratedFlowResourceSha256,
    contentManifestPath,
    contentManifestPresent,
    contentManifestSha256,
    contentManifestSchema,
    contentManifestId,
    contentManifestCanonicalAuthority,
    contentManifestSettlementAuthority,
    contentAssetPath,
    contentAssetPresent,
    contentAssetSha256,
    originCanonPackagePath,
    originCanonPackagePresent,
    originCanonPackageSha256,
    packagedCanonManifestPath,
    packagedCanonManifestPresent,
    packagedCanonManifestSha256,
    packagedCanonPackagePath,
    packagedCanonPackagePresent,
    packagedCanonPackageSha256,
    packagedCanonManifestPackageSha256,
    originResolverHash,
    startingAreaContentHash,
    actIQuestHash,
    originStartTutorialHash,
    originStartPresentationHash,
    npcFactionLawHash,
    convergenceEquationHash,
    originNativeAssetHash,
    runtimeDependencies,
    exportedRuntimeDependencies,
    checks,
    blockers,
    warnings,
  };
}

export async function buildPhase21GodotExportedRuntimeDriftReport(
  input: { projectPath: string },
  io: Pick<Phase21GodotExportExecutionIo, "readBinary">,
): Promise<Phase21GodotExportedRuntimeDriftReport> {
  const projectPath = normalizePath(input.projectPath);
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["exported_runtime_drift_is_local_package_integrity_evidence_not_platform_approval"];
  const dependencies = await Promise.all(
    PHASE21_GODOT_EXPORTED_RUNTIME_DEPENDENCY_PATHS.map(async (dependency): Promise<Phase21GodotExportedRuntimeDependencyEvidence> => {
      const { resourcePath, sourcePath } = dependency;
      const baseEvidence = {
        resourcePath,
        sourcePath,
        canonicalAuthority: false as const,
        settlementAuthority: false as const,
      };
      try {
        const bytes = await io.readBinary(resourcePathToFsPath(projectPath, resourcePath));
        if (bytes.length <= 0) {
          blockers.push(`godot_production_exported_runtime_dependency_empty:${resourcePath}`);
          return { ...baseEvidence, present: false, sourceLogicMatchesExported: false };
        }
        const sha256 = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
        const exportedComparableSha256 = comparableGdScriptHash(bytes.toString("utf8"));
        checks.push(`godot_production_exported_runtime_dependency_hashed:${resourcePath}`);
        let sourceSha256: string | undefined;
        let sourceComparableSha256: string | undefined;
        let sourceLogicMatchesExported = false;
        try {
          const sourceBytes = await io.readBinary(resolve(projectPath, "../../..", sourcePath));
          sourceSha256 = `sha256:${createHash("sha256").update(sourceBytes).digest("hex")}`;
          sourceComparableSha256 = comparableGdScriptHash(sourceBytes.toString("utf8"));
          sourceLogicMatchesExported = sourceComparableSha256 === exportedComparableSha256;
          if (sourceLogicMatchesExported) checks.push(`godot_production_exported_runtime_dependency_source_logic_match:${resourcePath}`);
          else blockers.push(`godot_production_exported_runtime_dependency_source_logic_drift:${resourcePath}:${sourcePath}`);
        } catch (error) {
          blockers.push(`godot_production_exported_runtime_dependency_source_missing:${sourcePath}:${messageFromError(error)}`);
        }
        return {
          ...baseEvidence,
          present: true,
          sha256,
          sourceSha256,
          exportedComparableSha256,
          sourceComparableSha256,
          sourceLogicMatchesExported,
        };
      } catch (error) {
        blockers.push(`godot_production_exported_runtime_dependency_missing:${resourcePath}:${messageFromError(error)}`);
        return { ...baseEvidence, present: false, sourceLogicMatchesExported: false };
      }
    }),
  );
  if (blockers.length === 0) checks.push("godot_exported_runtime_dependencies_source_logic_clean");
  return finalizePhase21GodotExportedRuntimeDriftReport({
    schemaVersion: "phase21.godot_exported_runtime_drift.v1",
    authority: "non_canonical_godot_exported_runtime_drift",
    canonicalAuthority: false,
    settlementAuthority: false,
    projectPath,
    dependencies,
    checks,
    blockers,
    warnings,
    status: blockers.length === 0 ? "passed" : "blocked",
  });
}

function finalizePhase21GodotExportedRuntimeDriftReport(
  report: Omit<Phase21GodotExportedRuntimeDriftReport, "reportHash">,
): Phase21GodotExportedRuntimeDriftReport {
  return {
    ...report,
    reportHash: computePhase21GodotExportedRuntimeDriftReportHash(report),
  };
}

function comparableGdScriptHash(text: string): string {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("class_name "))
    .join("\n")
    .trim();
  return `sha256:${createHash("sha256").update(normalized).digest("hex")}`;
}

async function runPreExportGodotSmoke(
  input: { projectPath: string; godotBin: string },
  io: Pick<Phase21GodotExportExecutionIo, "runCommand">,
): Promise<Phase21GodotPreExportSmokeReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const phaseScaffoldCommand = [
    input.godotBin,
    "--headless",
    "--path",
    input.projectPath,
    "--script",
    "res://tests/PhaseScaffoldTestRunner.gd",
  ];
  const phaseScaffold = await io.runCommand(input.godotBin, phaseScaffoldCommand.slice(1), process.cwd());
  const phaseScaffoldExitCode = godotExitCode(phaseScaffold);
  if (phaseScaffoldExitCode === 0) checks.push("godot_phase_scaffold_pre_export_smoke_passed");
  else {
    blockers.push("godot_phase_scaffold_pre_export_smoke_failed");
    warnings.push(`godot_phase_scaffold_pre_export_stderr:${redactCommandOutput(phaseScaffold.stderr)}`);
  }

  const headlessBootstrapCommand = [input.godotBin, "--headless", "--path", input.projectPath, "--quit"];
  const headlessBootstrap = await io.runCommand(input.godotBin, headlessBootstrapCommand.slice(1), process.cwd());
  const headlessBootstrapExitCode = godotExitCode(headlessBootstrap);
  if (headlessBootstrapExitCode === 0) checks.push("godot_headless_bootstrap_pre_export_smoke_passed");
  else {
    blockers.push("godot_headless_bootstrap_pre_export_smoke_failed");
    warnings.push(`godot_headless_bootstrap_pre_export_stderr:${redactCommandOutput(headlessBootstrap.stderr)}`);
  }

  return {
    phaseScaffoldCommand,
    phaseScaffoldExitCode,
    headlessBootstrapCommand,
    headlessBootstrapExitCode,
    checks,
    blockers,
    warnings,
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    projectPath: env.GODOT_PROJECT_PATH ?? DEFAULT_PROJECT_PATH,
    godotBin: env.GODOT_BIN ?? DEFAULT_GODOT_BIN,
    iosTeamId: env.APPLE_DEVELOPER_TEAM_ID,
    iosProvisioningProfileUuid: env.GODOT_IOS_PROVISIONING_PROFILE_UUID,
    iosCodeSignIdentity: env.GODOT_IOS_CODESIGN_IDENTITY,
    pretty: false,
  };
  const targets: Phase21PlatformExportTarget[] = [];
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--project-path") parsed.projectPath = value;
    else if (arg === "--godot-bin") parsed.godotBin = value;
    else if (arg === "--target") targets.push(parseTarget(value));
    else if (arg === "--ios-team-id") parsed.iosTeamId = value;
    else if (arg === "--ios-provisioning-profile-uuid") parsed.iosProvisioningProfileUuid = value;
    else if (arg === "--ios-codesign-identity") parsed.iosCodeSignIdentity = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (targets.length > 0) parsed.targets = targets;
  return parsed;
}

function targetFromProfile(profile: Phase21GodotExportProfile): Phase21PlatformExportTarget {
  if (profile.platform === "Android") return "android";
  if (profile.platform === "iOS") return "ios";
  if (profile.platform === "Windows Desktop") return "windows";
  if (profile.platform === "macOS") return "macos";
  if (profile.platform === "Linux") return "linux";
  if (profile.platform === "Web") return "web";
  throw new Error(`Unsupported Godot export platform: ${profile.platform}`);
}

function parseTarget(value: string): Phase21PlatformExportTarget {
  if (["android", "ios", "windows", "macos", "linux", "web"].includes(value)) {
    return value as Phase21PlatformExportTarget;
  }
  throw new CliUsageError(`Unknown export target: ${value}`);
}

function buildIosCredentialBoundary(input: {
  selectedTargets: ReadonlySet<Phase21PlatformExportTarget>;
  iosTeamId?: string;
  iosProvisioningProfileUuid?: string;
  iosCodeSignIdentity?: string;
  canPatchExportPresets: boolean;
}): Phase21IosExportCredentialBoundary {
  const requiredForSelectedExport = input.selectedTargets.has("ios");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["ios_export_still_requires_apple_signing_assets_and_platform_review"];

  if (!requiredForSelectedExport) checks.push("ios_export_credentials_not_required_for_selected_targets");
  else {
    checks.push("ios_export_credentials_required_for_selected_targets");
    if (!input.iosTeamId) blockers.push("ios_export_apple_team_id_missing");
    else checks.push("ios_export_apple_team_id_configured");
    if (!input.canPatchExportPresets) blockers.push("ios_export_preset_patch_writer_unavailable");
    else checks.push("ios_export_preset_patch_writer_available");
    if (input.iosProvisioningProfileUuid) checks.push("ios_export_provisioning_profile_uuid_configured");
    else warnings.push("ios_export_provisioning_profile_uuid_not_configured");
    if (input.iosCodeSignIdentity) checks.push("ios_export_codesign_identity_configured");
    else warnings.push("ios_export_codesign_identity_not_configured");
  }

  return {
    requiredForSelectedExport,
    appleTeamIdConfigured: Boolean(input.iosTeamId),
    appleTeamIdRedacted: input.iosTeamId ? redactCredential(input.iosTeamId) : undefined,
    provisioningProfileUuidConfigured: Boolean(input.iosProvisioningProfileUuid),
    provisioningProfileUuidRedacted: input.iosProvisioningProfileUuid
      ? redactCredential(input.iosProvisioningProfileUuid)
      : undefined,
    codeSignIdentityConfigured: Boolean(input.iosCodeSignIdentity),
    codeSignIdentityRedacted: input.iosCodeSignIdentity ? redactCredential(input.iosCodeSignIdentity) : undefined,
    exportPresetPatchedForExecution: false,
    checks,
    blockers,
    warnings,
  };
}

function patchIosExportPresetCredentials(
  exportPresetsText: string,
  credentials: {
    iosTeamId?: string;
    iosProvisioningProfileUuid?: string;
    iosCodeSignIdentity?: string;
  },
): string {
  return exportPresetsText
    .replace(/(codesign\/team_id=)"[^"]*"/, `$1"${escapeGodotString(credentials.iosTeamId ?? "")}"`)
    .replace(
      /(codesign\/provisioning_profile_uuid_release=)"[^"]*"/,
      `$1"${escapeGodotString(credentials.iosProvisioningProfileUuid ?? "")}"`,
    )
    .replace(/(codesign\/identity=)"[^"]*"/, `$1"${escapeGodotString(credentials.iosCodeSignIdentity ?? "")}"`);
}

function escapeGodotString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function parseGodotProjectString(text: string, key: string): string | undefined {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?:^|\\n)${escapedKey}="([^"]*)"`, "m").exec(text);
  return match?.[1];
}

function resourcePathToFsPath(projectPath: string, resourcePath: string): string {
  if (!resourcePath.startsWith("res://")) throw new Error(`unsupported_resource_path:${resourcePath}`);
  return resolve(projectPath, resourcePath.slice("res://".length));
}

function hashJsonRecord(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalizeJson(value))).digest("hex")}`;
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalizeJson(entry)]),
    );
  }
  return value;
}

function recordField(value: Record<string, unknown>, key: string): Record<string, unknown> {
  const field = value[key];
  return field && typeof field === "object" && !Array.isArray(field) ? (field as Record<string, unknown>) : {};
}

function arrayField(value: Record<string, unknown>, key: string): Record<string, unknown>[] {
  const field = value[key];
  return Array.isArray(field) ? field.filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === "object" && !Array.isArray(entry)) : [];
}

function stringField(value: Record<string, unknown>, key: string): string | undefined {
  const field = value[key];
  return typeof field === "string" ? field : undefined;
}

function booleanField(value: Record<string, unknown>, key: string): boolean | undefined {
  const field = value[key];
  return typeof field === "boolean" ? field : undefined;
}

function redactCredential(value: string): string {
  return value.length <= 4 ? "<redacted>" : `${value.slice(0, 2)}...${value.slice(-2)}`;
}

function redactCommandOutput(value: string): string {
  return value.replace(/(password|secret|token|key)=\S+/gi, "$1=<redacted>");
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotExportExecutionIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
  readBinary: (path) => readFile(path),
  fileSize: async (path) => (await stat(path)).size,
  runCommand: (command, args, cwd) =>
    new Promise((resolvePromise) => {
      const child = spawn(command, args, { cwd, shell: false });
      const stdout: Buffer[] = [];
      const stderr: Buffer[] = [];
      child.stdout.on("data", (chunk: Buffer) => stdout.push(chunk));
      child.stderr.on("data", (chunk: Buffer) => stderr.push(chunk));
      child.on("close", (exitCode) =>
        resolvePromise({
          exitCode: exitCode ?? 1,
          stdout: Buffer.concat(stdout).toString("utf8"),
          stderr: Buffer.concat(stderr).toString("utf8"),
        }),
      );
      child.on("error", (error) =>
        resolvePromise({
          exitCode: 1,
          stdout: "",
          stderr: messageFromError(error),
        }),
      );
    }),
  collectProjectFiles: (projectPath) => collectPhase21GodotProjectFiles(projectPath),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotExportExecutionCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
