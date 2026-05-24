import type {
  Phase08PostgresTransactionClient,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";

const DEFAULT_RETRYABLE_POSTGRES_CODES = new Set([
  "40001", // serialization_failure
  "40P01", // deadlock_detected
  "08000", // connection_exception
  "08003", // connection_does_not_exist
  "08006", // connection_failure
  "53300", // too_many_connections
  "57P01", // admin_shutdown
]);

export interface Phase08RetryingTransactionRunnerOptions {
  maxAttempts?: number;
  retryDelayMs?: number;
  retryablePostgresCodes?: ReadonlySet<string>;
}

export interface Phase08RetryAttemptRecord {
  attempt: number;
  retryable: boolean;
  errorCode?: string;
  message: string;
}

export class Phase08RetryingTransactionRunner implements Phase08PostgresTransactionRunner {
  private readonly maxAttempts: number;
  private readonly retryDelayMs: number;
  private readonly retryablePostgresCodes: ReadonlySet<string>;
  private readonly attemptRecords: Phase08RetryAttemptRecord[] = [];

  constructor(
    private readonly delegate: Phase08PostgresTransactionRunner,
    options: Phase08RetryingTransactionRunnerOptions = {},
  ) {
    this.maxAttempts = options.maxAttempts ?? 3;
    this.retryDelayMs = options.retryDelayMs ?? 0;
    this.retryablePostgresCodes = options.retryablePostgresCodes ?? DEFAULT_RETRYABLE_POSTGRES_CODES;

    if (!Number.isInteger(this.maxAttempts) || this.maxAttempts < 1) {
      throw new Error("Phase 08 retrying transaction runner maxAttempts must be a positive integer");
    }
    if (!Number.isInteger(this.retryDelayMs) || this.retryDelayMs < 0) {
      throw new Error("Phase 08 retrying transaction runner retryDelayMs must be a non-negative integer");
    }
  }

  async transaction<T>(work: (client: Phase08PostgresTransactionClient) => Promise<T>): Promise<T> {
    this.attemptRecords.length = 0;

    for (let attempt = 1; attempt <= this.maxAttempts; attempt += 1) {
      try {
        return await this.delegate.transaction(work);
      } catch (error) {
        const normalized = normalizeRetryError(error);
        const retryable = this.retryablePostgresCodes.has(normalized.code ?? "");
        this.attemptRecords.push({
          attempt,
          retryable,
          errorCode: normalized.code,
          message: normalized.message,
        });

        if (!retryable || attempt >= this.maxAttempts) {
          throw error;
        }
        await wait(this.retryDelayMs);
      }
    }

    throw new Error("Phase 08 retrying transaction runner exhausted attempts unexpectedly");
  }

  getAttemptRecords(): readonly Phase08RetryAttemptRecord[] {
    return this.attemptRecords;
  }
}

export function isPhase08RetryablePostgresError(error: unknown): boolean {
  const normalized = normalizeRetryError(error);
  return DEFAULT_RETRYABLE_POSTGRES_CODES.has(normalized.code ?? "");
}

function normalizeRetryError(error: unknown): { code?: string; message: string } {
  if (isObject(error)) {
    const code = typeof error.code === "string" ? error.code : undefined;
    const message = typeof error.message === "string" ? error.message : String(error);
    return { code, message };
  }
  return { message: String(error) };
}

function isObject(value: unknown): value is { code?: unknown; message?: unknown } {
  return typeof value === "object" && value !== null;
}

async function wait(milliseconds: number): Promise<void> {
  if (milliseconds === 0) return;
  await new Promise((resolve) => setTimeout(resolve, milliseconds));
}
