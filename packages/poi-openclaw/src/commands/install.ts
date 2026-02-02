import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { defaultConfigDir, defaultConfigPath, guessOpenClawRoot } from "../platform/paths.js";

export async function install(opts: { openclawRoot?: string; outDir?: string }) {
  const openclawRoot = path.resolve(opts.openclawRoot || guessOpenClawRoot());
  const cfgDir = defaultConfigDir();
  const cfgPath = defaultConfigPath();
  const outDir = path.resolve(opts.outDir || path.join(openclawRoot, "poi"));

  await fs.mkdir(cfgDir, { recursive: true });
  await fs.mkdir(outDir, { recursive: true });

  const config = {
    openclawRoot,
    sessionDirs: ["sessions", "history"],
    outDir,
    redaction: { mode: "hash_only" },
    anchor: {
      enabled: true,
      baseUrl: "https://api-v3.fluxpointstudios.com",
      mode: "partner_key",
      partnerKeyEnv: "POI_PARTNER_KEY",
      budget: { maxPerRequestLovelace: "5000000", maxPerDayLovelace: "50000000" }
    },
    schedule: { anchorEveryMinutes: 1440, jitterSeconds: 180, scanEverySeconds: 10 }
  };

  await fs.writeFile(cfgPath, YAML.stringify(config), "utf-8");

  console.log("Installed PoI OpenClaw recorder config:");
  console.log(`   Config: ${cfgPath}`);
  console.log(`   OpenClaw root: ${openclawRoot}`);
  console.log(`   Output: ${outDir}`);
  console.log("");
  console.log("Next:");
  console.log("  1) Set POI_PARTNER_KEY in your environment (or disable anchoring in config).");
  console.log("  2) Run: poi-openclaw start");
}
