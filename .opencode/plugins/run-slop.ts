import { Plugin } from "@opencode/plugin";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

const TIMEOUT_MS = 10_000;
const MAX_OUTPUT_CHARS = 20_000;

type RunResult = {
  stdout: string;
  stderr: string;
  code: number | null;
  timedOut: boolean;
  aborted: boolean;
  failedToStart: boolean;
};

type ToolOutput = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
};

// `uv run` starts Python as a child process. Killing only `uv` leaves the
// interpreter running and keeps the stdout/stderr pipes open, so stop the whole
// process group instead.
function killTree(child: ChildProcess) {
  if (child.pid === undefined) return;
  if (process.platform === "win32") {
    child.kill("SIGKILL");
    return;
  }
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    try {
      child.kill("SIGKILL");
    } catch {
      // The process already exited.
    }
  }
}

function runSlop(directory: string, file: string, signal: AbortSignal): Promise<RunResult> {
  return new Promise((resolvePromise) => {
    // `--no-active` ignores a virtual environment activated in the OpenCode
    // server's process, which can point at the wrong interpreter or path.
    const child = spawn("uv", ["run", "--no-active", "sloperator.py", file], {
      cwd: directory,
      stdio: ["ignore", "pipe", "pipe"],
      detached: process.platform !== "win32",
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let aborted = false;
    let failedToStart = false;
    let settled = false;
    let safety: ReturnType<typeof setTimeout> | undefined;

    const finish = (code: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (safety) clearTimeout(safety);
      signal.removeEventListener("abort", onAbort);
      resolvePromise({ stdout, stderr, code, timedOut, aborted, failedToStart });
    };

    // Never await a pipe that an escaped child could hold open.
    const stop = (reason: "timeout" | "abort") => {
      if (reason === "timeout") timedOut = true;
      else aborted = true;
      killTree(child);
      safety ??= setTimeout(() => finish(null), 2_000);
    };

    const onAbort = () => stop("abort");

    const timer = setTimeout(() => stop("timeout"), TIMEOUT_MS);

    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });

    child.stdout?.setEncoding("utf8");
    child.stdout?.on("data", (chunk: string) => {
      if (stdout.length < MAX_OUTPUT_CHARS) stdout += chunk;
    });

    child.stderr?.setEncoding("utf8");
    child.stderr?.on("data", (chunk: string) => {
      if (stderr.length < MAX_OUTPUT_CHARS) stderr += chunk;
    });

    child.on("error", (error: Error) => {
      failedToStart = true;
      stderr += `${error.message}\n`;
      finish(null);
    });

    child.on("close", (code) => finish(code));
  });
}

function clip(text: string): string {
  if (text.length <= MAX_OUTPUT_CHARS) return text;
  return `${text.slice(0, MAX_OUTPUT_CHARS)}\n[... output truncated at ${MAX_OUTPUT_CHARS} characters]`;
}

// The tool result is JSON so callers can read the three fields directly.
function respond(output: ToolOutput) {
  return {
    content: JSON.stringify({
      stdout: clip(output.stdout),
      stderr: clip(output.stderr),
      exitCode: output.exitCode,
    }),
  };
}

export default Plugin.define({
  id: "sloperator.run-slop",
  setup: async (ctx) => {
    await ctx.tool.transform((tools) => {
      tools.add({
        name: "run_slop",
        description:
          "Run a SlopLang program (.slop) with the project's interpreter (`uv run --no-active sloperator.py <file>`). " +
          "Returns JSON with the program's `stdout`, `stderr`, and `exitCode`.",
        input: {
          type: "object",
          properties: {
            file: {
              type: "string",
              description:
                "Path to the .slop file, relative to the project root. For example: examples/fib.slop",
            },
          },
          required: ["file"],
          additionalProperties: false,
        },
        options: { codemode: false },
        execute: async (input, context) => {
          const { file } = input as { file: string };
          const directory = ctx.location.directory;
          const path = isAbsolute(file) ? file : resolve(directory, file);

          if (!existsSync(path)) {
            return respond({ stdout: "", stderr: `No such file: ${path}\n`, exitCode: 2 });
          }

          const result = await runSlop(directory, path, context.signal);

          if (result.failedToStart) {
            return respond({
              stdout: "",
              stderr: `Could not run the interpreter: ${result.stderr}`,
              exitCode: null,
            });
          }

          if (result.timedOut) {
            return respond({
              stdout: result.stdout,
              stderr: `Timed out after ${TIMEOUT_MS / 1000}s and was killed.\n`,
              exitCode: null,
            });
          }

          if (result.aborted) {
            return respond({
              stdout: result.stdout,
              stderr: `${result.stderr}Interrupted before the program finished.\n`,
              exitCode: result.code,
            });
          }

          return respond({ stdout: result.stdout, stderr: result.stderr, exitCode: result.code });
        },
      });
    });
  },
});
