#!/usr/bin/env node
/**
 * D:/fluxPoint/PoI/poi-openclaw/packages/poi-openclaw/src/main.ts
 *
 * Main entry point for the poi-openclaw CLI tool.
 * This CLI provides commands for installing, starting, diagnosing,
 * and managing the PoI OpenClaw recorder for session anchoring.
 *
 * Used as the binary entry point defined in package.json.
 */
import { Command } from "commander";
import { install } from "./commands/install.js";
import { start } from "./commands/start.js";
import { doctor } from "./commands/doctor.js";
import { anchorNow } from "./commands/anchor-now.js";
import { uninstall } from "./commands/uninstall.js";
import { status } from "./commands/status.js";
import { startService, stopService, restartService } from "./commands/service-controls.js";

const program = new Command();

program
  .name("poi-openclaw")
  .description("PoI recorder + anchoring for OpenClaw (agnostic, zero-friction)")
  .version("0.3.0");

program.command("install")
  .description("Set up PoI OpenClaw recorder configuration")
  .option("--openclaw-root <path>", "Path to OpenClaw root directory")
  .option("--out-dir <path>", "Output directory for bundles and receipts")
  .action(async (opts) => install({ openclawRoot: opts.openclawRoot, outDir: opts.outDir }));

program.command("start")
  .description("Start the recorder daemon")
  .option("--config <path>", "Path to config file")
  .action(async (opts) => start({ config: opts.config }));

program.command("doctor")
  .description("Check configuration and paths")
  .option("--config <path>", "Path to config file")
  .action(async (opts) => doctor({ config: opts.config }));

program.command("anchor-now")
  .description("Immediately anchor all pending bundles")
  .option("--config <path>", "Path to config file")
  .action(async (opts) => anchorNow({ config: opts.config }));

program.command("status")
  .description("Show daemon status (systemd/launchd/Task Scheduler)")
  .action(async () => status());

program.command("start-service")
  .description("Start the background daemon immediately")
  .action(async () => startService());

program.command("stop-service")
  .description("Stop the background daemon immediately")
  .action(async () => stopService());

program.command("restart-service")
  .description("Restart the background daemon immediately")
  .action(async () => restartService());

program.command("uninstall")
  .description("Remove PoI OpenClaw configuration")
  .option("--keep-data", "Keep bundle data, only remove config")
  .action(async (opts) => uninstall({ keepData: opts.keepData }));

program.parse(process.argv);
