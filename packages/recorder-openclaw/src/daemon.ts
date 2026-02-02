#!/usr/bin/env node
import { loadConfig } from "./config.js";
import { OpenClawRecorder } from "./recorder.js";

const cfgPath = process.argv.includes("--config")
  ? process.argv[process.argv.indexOf("--config") + 1]
  : process.env.POI_OPENCLAW_CONFIG || "";

if (!cfgPath) {
  console.error("Missing --config <path> (or set POI_OPENCLAW_CONFIG).");
  process.exit(2);
}

const cfg = await loadConfig(cfgPath);
const rec = new OpenClawRecorder(cfg);
console.log(`PoI OpenClaw Recorder started`);
console.log(`  OpenClaw root: ${cfg.openclawRoot}`);
console.log(`  Output dir: ${cfg.outDir}`);
console.log(`  Anchoring: ${cfg.anchor.enabled ? 'enabled' : 'disabled'}`);
await rec.runForever();
