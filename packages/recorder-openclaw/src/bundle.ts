import fs from "node:fs/promises";
import path from "node:path";
import { sha256Hex } from "./redact.js";

export type TraceEvent = {
  ts: string;
  kind: "user" | "assistant" | "tool_call" | "tool_result";
  agentId?: string;
  sessionId?: string;
  contentHash: string;
  content?: string | null;
  meta?: Record<string, unknown>;
};

export async function writeBundle(outDir: string, bundleId: string, events: TraceEvent[]) {
  await fs.mkdir(outDir, { recursive: true });
  const bundlePath = path.join(outDir, `${bundleId}.bundle.json`);
  const raw = JSON.stringify({ bundleId, events }, null, 2);
  await fs.writeFile(bundlePath, raw, "utf-8");

  const rootHash = `sha256:${sha256Hex(raw)}`;
  const manifest = {
    formatVersion: "1.0",
    agentId: events[0]?.agentId ?? "unknown",
    rootHash,
    manifestHash: `sha256:${sha256Hex(JSON.stringify({ bundleId, rootHash }))}`,
    merkleRoot: rootHash,
    totalEvents: events.length,
    totalSpans: 0,
    createdAt: new Date().toISOString(),
    metadata: { bundlePath }
  };

  const manifestPath = path.join(outDir, `${bundleId}.manifest.json`);
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");

  return { bundlePath, manifestPath, manifest };
}
