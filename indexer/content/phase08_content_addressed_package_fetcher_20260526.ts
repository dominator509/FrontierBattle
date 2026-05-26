import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export interface Phase08ContentAddressedFetchOptions {
  contentUri: string;
  expectedSha256?: string;
  mirrors?: string[];
  localCasDirectory?: string;
  ipfsGatewayBaseUrl?: string;
  arweaveGatewayBaseUrl?: string;
  s3HttpBaseUrl?: string;
  fetchBytes?: (url: string) => Promise<Uint8Array>;
}

export interface Phase08FetchedCanonPackage {
  contentUri: string;
  resolvedUri: string;
  sha256: string;
  bytes: Uint8Array;
}

export interface Phase08FetchedCanonJsonPackage<T = unknown> extends Phase08FetchedCanonPackage {
  json: T;
}

export async function fetchPhase08ContentAddressedPackage(
  options: Phase08ContentAddressedFetchOptions,
): Promise<Phase08FetchedCanonPackage> {
  const expectedSha256 = normalizeExpectedSha256(options.expectedSha256, options.contentUri);
  const candidates = [options.contentUri, ...(options.mirrors ?? [])];
  const failures: string[] = [];

  for (const candidate of candidates) {
    try {
      const bytes = await readCandidateBytes(candidate, options);
      const sha256 = hashBytes(bytes);
      if (expectedSha256 && sha256 !== expectedSha256) {
        failures.push(`${candidate}:sha256_mismatch`);
        continue;
      }
      return {
        contentUri: options.contentUri,
        resolvedUri: candidate,
        sha256,
        bytes,
      };
    } catch (error) {
      failures.push(`${candidate}:${error instanceof Error ? error.message : String(error)}`);
    }
  }

  throw new Error(`Phase 08 content-addressed package fetch failed: ${failures.join("; ")}`);
}

export async function fetchPhase08ContentAddressedJsonPackage<T = unknown>(
  options: Phase08ContentAddressedFetchOptions,
): Promise<Phase08FetchedCanonJsonPackage<T>> {
  const fetched = await fetchPhase08ContentAddressedPackage(options);
  try {
    return {
      ...fetched,
      json: JSON.parse(new TextDecoder().decode(fetched.bytes)) as T,
    };
  } catch {
    throw new Error("Phase 08 content-addressed package is not valid JSON");
  }
}

export function phase08Sha256(bytes: Uint8Array | string): string {
  return hashBytes(typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes);
}

async function readCandidateBytes(uri: string, options: Phase08ContentAddressedFetchOptions): Promise<Uint8Array> {
  const parsed = parseUri(uri);
  if (parsed.protocol === "local-cas:") return readLocalCas(uri, options);
  if (parsed.protocol === "file:") return readFile(fileURLToPath(uri));
  if (parsed.protocol === "ipfs:") return readHttpBytes(resolveIpfsUrl(uri, options), options);
  if (parsed.protocol === "ar:") return readHttpBytes(resolveArweaveUrl(uri, options), options);
  if (parsed.protocol === "s3:") return readHttpBytes(resolveS3HttpUrl(uri, options), options);
  if (parsed.protocol === "http:" || parsed.protocol === "https:") return readHttpBytes(uri, options);
  throw new Error("unsupported_content_uri_scheme");
}

async function readLocalCas(uri: string, options: Phase08ContentAddressedFetchOptions): Promise<Uint8Array> {
  if (!options.localCasDirectory) throw new Error("local_cas_directory_required");
  const prefix = "local-cas://sha256/";
  if (!uri.startsWith(prefix)) throw new Error("invalid_local_cas_uri");
  const hash = uri.slice(prefix.length);
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error("invalid_local_cas_hash");

  for (const path of [join(options.localCasDirectory, hash), join(options.localCasDirectory, `${hash}.json`)]) {
    try {
      return await readFile(path);
    } catch {
      // Try the alternate local CAS filename shape.
    }
  }
  throw new Error("local_cas_package_not_found");
}

async function readHttpBytes(uri: string, options: Phase08ContentAddressedFetchOptions): Promise<Uint8Array> {
  const fetchBytes = options.fetchBytes ?? defaultFetchBytes;
  return fetchBytes(uri);
}

async function defaultFetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url, { headers: { accept: "application/json, application/octet-stream" } });
  if (!response.ok) throw new Error(`http_${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

function resolveIpfsUrl(uri: string, options: Phase08ContentAddressedFetchOptions): string {
  const path = uri.slice("ipfs://".length);
  if (!path) throw new Error("invalid_ipfs_uri");
  const gateway = trimTrailingSlash(options.ipfsGatewayBaseUrl ?? "https://ipfs.io/ipfs");
  return `${gateway}/${path.replace(/^\/+/, "")}`;
}

function resolveArweaveUrl(uri: string, options: Phase08ContentAddressedFetchOptions): string {
  const path = uri.slice("ar://".length);
  if (!path) throw new Error("invalid_arweave_uri");
  const gateway = trimTrailingSlash(options.arweaveGatewayBaseUrl ?? "https://arweave.net");
  return `${gateway}/${path.replace(/^\/+/, "")}`;
}

function resolveS3HttpUrl(uri: string, options: Phase08ContentAddressedFetchOptions): string {
  if (!options.s3HttpBaseUrl) throw new Error("s3_http_base_url_required");
  const path = uri.slice("s3://".length);
  if (!path || !path.includes("/")) throw new Error("invalid_s3_uri");
  return `${trimTrailingSlash(options.s3HttpBaseUrl)}/${path.replace(/^\/+/, "")}`;
}

function normalizeExpectedSha256(expectedSha256: string | undefined, contentUri: string): string | undefined {
  if (expectedSha256 !== undefined) {
    if (!/^sha256:[a-f0-9]{64}$/.test(expectedSha256)) throw new Error("invalid_expected_sha256");
    return expectedSha256;
  }
  const localCasPrefix = "local-cas://sha256/";
  if (contentUri.startsWith(localCasPrefix)) {
    const hash = contentUri.slice(localCasPrefix.length);
    if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error("invalid_local_cas_hash");
    return `sha256:${hash}`;
  }
  return undefined;
}

function parseUri(uri: string): URL {
  try {
    return new URL(uri);
  } catch {
    throw new Error("invalid_content_uri");
  }
}

function hashBytes(bytes: Uint8Array): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}
