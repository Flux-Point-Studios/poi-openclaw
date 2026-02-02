/**
 * D:/fluxPoint/PoI/poi-openclaw/packages/poi-openclaw/src/platform/services.ts
 *
 * Service management utilities for systemd, PM2, and Windows services.
 * Provides configuration templates for running poi-openclaw as a background service.
 */
import { spawn } from "node:child_process";

function spawnPromise(cmd: string, args: string[], shell = false): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: "inherit", shell });
    p.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`)));
    p.on("error", reject);
  });
}

// --- Service control functions ---

export async function startServiceNow(): Promise<void> {
  if (process.platform === "linux") return systemdUser("start");
  if (process.platform === "darwin") return launchdKickstart();
  if (process.platform === "win32") return windowsTask("run");
  throw new Error(`Unsupported platform: ${process.platform}`);
}

export async function stopServiceNow(): Promise<void> {
  if (process.platform === "linux") return systemdUser("stop");
  if (process.platform === "darwin") return launchdStop();
  if (process.platform === "win32") return windowsTask("end");
  throw new Error(`Unsupported platform: ${process.platform}`);
}

export async function restartServiceNow(): Promise<void> {
  if (process.platform === "linux") return systemdUser("restart");
  if (process.platform === "darwin") return launchdKickstart(); // kickstart -k acts like restart
  if (process.platform === "win32") {
    try { await windowsTask("end"); } catch { /* may not be running */ }
    return windowsTask("run");
  }
  throw new Error(`Unsupported platform: ${process.platform}`);
}

async function systemdUser(action: "start" | "stop" | "restart"): Promise<void> {
  await spawnPromise("systemctl", ["--user", action, "poi-openclaw.service"]);
  console.log(`systemd user service: ${action} poi-openclaw.service`);
}

async function launchdKickstart(): Promise<void> {
  const uid = process.getuid?.() ?? 0;
  const label = "com.fluxpointstudios.poi-openclaw";
  const target = `gui/${uid}/${label}`;

  try {
    await spawnPromise("launchctl", ["kickstart", "-k", target]);
  } catch {
    await spawnPromise("launchctl", ["start", target]);
  }
  console.log(`launchd: started/restarted ${target}`);
}

async function launchdStop(): Promise<void> {
  const uid = process.getuid?.() ?? 0;
  const label = "com.fluxpointstudios.poi-openclaw";
  const target = `gui/${uid}/${label}`;
  await spawnPromise("launchctl", ["stop", target]);
  console.log(`launchd: stopped ${target}`);
}

async function windowsTask(action: "run" | "end"): Promise<void> {
  const taskName = '"PoI OpenClaw Recorder"';
  if (action === "run") {
    await spawnPromise("schtasks", ["/Run", "/TN", taskName], true);
    console.log(`Scheduled task: started PoI OpenClaw Recorder`);
    return;
  }
  await spawnPromise("schtasks", ["/End", "/TN", taskName], true);
  console.log(`Scheduled task: stopped PoI OpenClaw Recorder`);
}

// --- Service configuration templates ---

export function getSystemdUnit(configPath: string, partnerKeyEnv: string): string {
  return `[Unit]
Description=PoI OpenClaw Recorder
After=network.target

[Service]
Environment=${partnerKeyEnv}=
ExecStart=/usr/bin/poi-openclaw start --config ${configPath}
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
`;
}

export function getPm2Config(configPath: string): object {
  return {
    apps: [{
      name: "poi-openclaw",
      script: "poi-openclaw",
      args: `start --config ${configPath}`,
      autorestart: true,
      watch: false
    }]
  };
}
