import { spawn } from "node:child_process";
import fs from "node:fs";
import { configPath, envPath, outLogPath, errLogPath } from "../platform/paths.js";

function run(cmd: string, args: string[]): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
    p.on("exit", (code) => resolve(code ?? 0));
    p.on("error", reject);
  });
}

function exists(p: string): boolean {
  try { return fs.existsSync(p); } catch { return false; }
}

export async function status() {
  const cfg = configPath();
  const env = envPath();
  const out = outLogPath();
  const err = errLogPath();

  // Linux: systemd user service
  if (process.platform === "linux") {
    try {
      const code = await run("systemctl", ["--user", "status", "poi-openclaw.service", "--no-pager"]);
      if (code === 0) return;
    } catch {
      // fallthrough
    }
  }

  // macOS: launchd user agent
  if (process.platform === "darwin") {
    const uid = process.getuid?.() ?? 0;
    const target = `gui/${uid}/com.fluxpointstudios.poi-openclaw`;
    try {
      const code = await run("launchctl", ["print", target]);
      if (code === 0) return;
    } catch {
      // fallthrough
    }
  }

  // Windows: scheduled task
  if (process.platform === "win32") {
    const taskName = '"PoI OpenClaw Recorder"';
    try {
      const code = await run("schtasks", ["/Query", "/TN", taskName, "/V", "/FO", "LIST"]);
      if (code === 0) return;
    } catch {
      // fallthrough
    }
  }

  // Fallback: show where stuff should be + whether it exists
  console.log("Could not query service manager on this system (or the service isn't installed).");
  console.log("");
  console.log("Expected files:");
  console.log(`- Config:      ${cfg}   (${exists(cfg) ? "exists" : "missing"})`);
  console.log(`- Service env: ${env}   (${exists(env) ? "exists" : "missing"})`);
  console.log(`- Out log:     ${out}   (${exists(out) ? "exists" : "missing"})`);
  console.log(`- Err log:     ${err}   (${exists(err) ? "exists" : "missing"})`);
  console.log("");
  console.log("Tips:");
  console.log("- Install daemon: poi-openclaw install --service");
  console.log("- Run doctor:     poi-openclaw doctor");
}
