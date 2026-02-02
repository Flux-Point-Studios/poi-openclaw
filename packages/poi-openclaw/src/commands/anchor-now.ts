import fs from "node:fs";
import { defaultConfigPath } from "../platform/paths.js";
import { loadConfig, OpenClawRecorder } from "@fluxpointstudios/poi-sdk-recorder-openclaw";

export async function anchorNow(opts: { config?: string }) {
  const cfgPath = opts.config || defaultConfigPath();

  if (!fs.existsSync(cfgPath)) {
    console.error(`Config not found: ${cfgPath}`);
    console.error("Run: npx @fluxpointstudios/poi-openclaw@latest install");
    process.exit(2);
  }

  console.log("Scanning for new events...");
  const cfg = await loadConfig(cfgPath);
  const recorder = new OpenClawRecorder(cfg);

  await recorder.scanOnce();
  console.log("Scan complete. Anchoring bundles...");

  await recorder.anchorLatestBundles();
  console.log("Anchoring complete. Check receipts directory for results.");
}
