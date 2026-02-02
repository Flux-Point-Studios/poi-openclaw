import { startServiceNow, stopServiceNow, restartServiceNow } from "../platform/services.js";

export async function startService(): Promise<void> {
  await startServiceNow();
}

export async function stopService(): Promise<void> {
  await stopServiceNow();
}

export async function restartService(): Promise<void> {
  await restartServiceNow();
}
