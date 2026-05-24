import type {
  Phase08PostgresStatement,
  Phase08PostgresTransactionClient,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";

export interface Phase08PgLikeClient {
  query(text: string, values?: readonly unknown[]): Promise<unknown>;
  release(error?: Error): void;
}

export interface Phase08PgLikePool {
  connect(): Promise<Phase08PgLikeClient>;
}

export class Phase08NodePostgresTransactionRunner implements Phase08PostgresTransactionRunner {
  constructor(private readonly pool: Phase08PgLikePool) {}

  async transaction<T>(work: (client: Phase08PostgresTransactionClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    let transactionError: Error | undefined;

    try {
      await client.query("BEGIN");
      const result = await work({
        query: async (statement: Phase08PostgresStatement) => {
          await client.query(statement.text, statement.values);
        },
      });
      await client.query("COMMIT");
      return result;
    } catch (error) {
      transactionError = toError(error);
      await rollbackBestEffort(client);
      throw transactionError;
    } finally {
      client.release(transactionError);
    }
  }
}

async function rollbackBestEffort(client: Phase08PgLikeClient): Promise<void> {
  try {
    await client.query("ROLLBACK");
  } catch {
    // Preserve the original transaction error for callers.
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
