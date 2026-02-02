import fs from "node:fs";
import path from "node:path";
import { defaultConfigPath } from "../platform/paths.js";
import { loadConfig } from "@fluxpointstudios/poi-sdk-recorder-openclaw";

export async function doctor(opts: { config?: string }) {
  const cfgPath = opts.config || defaultConfigPath();

  if (!fs.existsSync(cfgPath)) {
    console.error(`Config not found: ${cfgPath}`);
    console.error("Run: npx @fluxpointstudios/poi-openclaw@latest install");
    process.exit(2);
  }

  const cfg = await loadConfig(cfgPath);
  console.log(`Config: ${cfgPath}`);
  console.log(`OpenClaw root: ${cfg.openclawRoot} (${fs.existsSync(cfg.openclawRoot) ? "exists" : "MISSING"})`);
  console.log(`Out dir: ${cfg.outDir} (${fs.existsSync(cfg.outDir) ? "exists" : "MISSING"})`);

  for (const d of cfg.sessionDirs) {
    const p = path.join(cfg.openclawRoot, d);
    console.log(`  Session dir: ${p} (${fs.existsSync(p) ? "exists" : "MISSING"})`);
  }

  if (cfg.anchor.enabled && cfg.anchor.mode === "partner_key") {
    const key = process.env[cfg.anchor.partnerKeyEnv];
    console.log(`Partner key env (${cfg.anchor.partnerKeyEnv}): ${key ? "SET" : "NOT SET"}`);
  }

  console.log("");
  console.log("If session dirs are missing, OpenClaw may store logs elsewhere.");
  console.log("Update openclawRoot/sessionDirs in config as needed.");
}
