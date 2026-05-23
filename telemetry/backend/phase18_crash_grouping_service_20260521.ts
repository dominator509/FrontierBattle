import { createHash } from "crypto";

export function makeCrashGroupKey(input: {
  classification: string;
  appVersion?: string;
  canonManifestHash?: string;
  guiManifestHash?: string;
  normalizedStack?: string;
}): string {
  const material = [
    input.classification,
    input.appVersion ?? "unknown",
    input.canonManifestHash ?? "unknown",
    input.guiManifestHash ?? "unknown",
    (input.normalizedStack ?? "").slice(0, 512),
  ].join("|");
  return createHash("sha256").update(material).digest("hex");
}
