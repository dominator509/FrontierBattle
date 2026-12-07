import { spawn } from "node:child_process";

// Godot can log a parser or runtime error and still exit successfully.
export function godotExitCode(result: { exitCode: number; stdout: string; stderr: string }): number {
  if (result.exitCode !== 0) return result.exitCode;
  const diagnostics = /^\s*(?:(?:SCRIPT|PARSE|SHADER) )?ERROR:/im;
  return diagnostics.test(result.stdout) || diagnostics.test(result.stderr) ? 1 : 0;
}

export function runCheckedGodot(
  args: string[],
  options: { cwd?: string; successMarker?: string; timeoutMs?: number } = {},
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.env.GODOT_BIN || "godot", args, {
      cwd: options.cwd,
      windowsHide: true,
      timeout: options.timeoutMs ?? 180_000,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (text: string) => {
      stdout += text;
      process.stdout.write(text);
    });
    child.stderr.setEncoding("utf8").on("data", (text: string) => {
      stderr += text;
      process.stderr.write(text);
    });
    child.once("error", reject);
    child.once("close", (exitCode, signal) => {
      if (godotExitCode({ exitCode: exitCode ?? 1, stdout, stderr }) !== 0) {
        reject(new Error(`Godot check failed (exit ${exitCode ?? signal})`));
      } else if (options.successMarker && !stdout.includes(options.successMarker)) {
        reject(new Error(`Godot did not report completion: ${options.successMarker}`));
      } else {
        resolve();
      }
    });
  });
}
