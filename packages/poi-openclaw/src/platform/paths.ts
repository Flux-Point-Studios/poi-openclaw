/**
 * D:/fluxPoint/PoI/poi-openclaw/packages/poi-openclaw/src/platform/paths.ts
 *
 * Platform-specific path utilities for determining default configuration
 * and OpenClaw root directories across Windows, macOS, and Linux.
 *
 * Used by commands/install.ts, commands/doctor.ts, and other CLI commands
 * to locate and manage configuration files.
 */
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

export function defaultConfigDir(): string {
  if (process.platform === "win32") {
    const base = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    return path.join(base, "poi-openclaw");
  }
  const xdg = process.env.XDG_CONFIG_HOME;
  return path.join(xdg || path.join(os.homedir(), ".config"), "poi-openclaw");
}

export function defaultConfigPath(): string {
  return path.join(defaultConfigDir(), "openclaw.yaml");
}

export function guessOpenClawRoot(): string {
  const candidates = [
    process.env.OPENCLAW_ROOT,
    path.join(os.homedir(), ".openclaw"),
    path.join(os.homedir(), ".config", "openclaw"),
    path.join(os.homedir(), ".claude") // Claude Code default
  ].filter(Boolean) as string[];

  for (const c of candidates) {
    try {
      if (fs.existsSync(c)) return c;
    } catch {}
  }
  return candidates[0] || path.join(os.homedir(), ".openclaw");
}

// Aliases for status command compatibility
export function configPath(): string {
  return defaultConfigPath();
}

export function envPath(): string {
  return path.join(defaultConfigDir(), "env");
}

export function outLogPath(): string {
  if (process.platform === "win32") {
    return path.join(defaultConfigDir(), "logs", "poi-openclaw.out.log");
  }
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Logs", "poi-openclaw.out.log");
  }
  // Linux: XDG state or fallback
  const xdgState = process.env.XDG_STATE_HOME || path.join(os.homedir(), ".local", "state");
  return path.join(xdgState, "poi-openclaw", "poi-openclaw.out.log");
}

export function errLogPath(): string {
  if (process.platform === "win32") {
    return path.join(defaultConfigDir(), "logs", "poi-openclaw.err.log");
  }
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Logs", "poi-openclaw.err.log");
  }
  const xdgState = process.env.XDG_STATE_HOME || path.join(os.homedir(), ".local", "state");
  return path.join(xdgState, "poi-openclaw", "poi-openclaw.err.log");
}
