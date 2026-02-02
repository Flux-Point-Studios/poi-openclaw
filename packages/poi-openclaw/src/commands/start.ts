import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defaultConfigPath } from "../platform/paths.js";

export async function start(opts: { config?: string }) {
  const cfg = opts.config || defaultConfigPath();

  // Find the recorder binary in node_modules
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const recorderPath = path.resolve(__dirname, "../../node_modules/.bin/poi-openclaw-recorder");

  const child = spawn(recorderPath, ["--config", cfg], {
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  child.on("error", (err) => {
    console.error("Failed to start recorder:", err.message);
    console.error("Try running: npx poi-openclaw-recorder --config", cfg);
    process.exit(1);
  });

  child.on("exit", (code) => process.exit(code ?? 0));
}
