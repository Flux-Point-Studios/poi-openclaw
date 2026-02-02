import fs from "node:fs/promises";
import { defaultConfigDir, defaultConfigPath } from "../platform/paths.js";

export async function uninstall(opts: { keepData?: boolean }) {
  const cfgPath = defaultConfigPath();
  const cfgDir = defaultConfigDir();

  try {
    await fs.access(cfgPath);
    await fs.unlink(cfgPath);
    console.log(`Removed config: ${cfgPath}`);
  } catch {
    console.log(`Config not found: ${cfgPath}`);
  }

  if (!opts.keepData) {
    try {
      await fs.rm(cfgDir, { recursive: true });
      console.log(`Removed config directory: ${cfgDir}`);
    } catch {
      // Directory may not exist or have other files
    }
  }

  console.log("");
  console.log("PoI OpenClaw uninstalled.");
  console.log("Note: Bundle data in your OpenClaw directory was NOT removed.");
  console.log("To remove it, delete the 'poi' subdirectory in your OpenClaw root.");
}
