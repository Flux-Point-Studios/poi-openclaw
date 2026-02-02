import fs from "node:fs/promises";
import path from "node:path";
import { OpenClawRecorderConfig } from "./config.js";
import { loadTailState, saveTailState, readNewJsonlLines } from "./tailer.js";
import { redactText } from "./redact.js";
import { writeBundle, TraceEvent } from "./bundle.js";
import { anchorManifest } from "./anchor.js";

function jitter(ms: number, jitterSeconds: number) {
  const j = Math.floor(Math.random() * jitterSeconds * 1000);
  return ms + j;
}

export class OpenClawRecorder {
  constructor(private cfg: OpenClawRecorderConfig) {}

  private statePath() {
    return path.join(this.cfg.outDir, "state", "tail-state.json");
  }

  private secretRegexes() {
    return (this.cfg.redaction.secretRegexes ?? []).map((s) => new RegExp(s, "g"));
  }

  async runForever() {
    await fs.mkdir(this.cfg.outDir, { recursive: true });

    let nextAnchorAt = Date.now() + jitter(this.cfg.schedule.anchorEveryMinutes * 60_000, this.cfg.schedule.jitterSeconds);

    while (true) {
      await this.scanOnce();

      if (this.cfg.anchor.enabled && Date.now() >= nextAnchorAt) {
        await this.anchorLatestBundles();
        nextAnchorAt = Date.now() + jitter(this.cfg.schedule.anchorEveryMinutes * 60_000, this.cfg.schedule.jitterSeconds);
      }

      await new Promise((r) => setTimeout(r, this.cfg.schedule.scanEverySeconds * 1000));
    }
  }

  async scanOnce() {
    const stateFile = this.statePath();
    const state = await loadTailState(stateFile);

    const sessionPaths: string[] = [];
    for (const dir of this.cfg.sessionDirs) {
      const abs = path.join(this.cfg.openclawRoot, dir);
      sessionPaths.push(...(await this.findJsonl(abs)));
    }

    const eventsByBundle: Record<string, TraceEvent[]> = {};

    for (const filePath of sessionPaths) {
      const lastOffset = state[filePath] ?? 0;
      const { lines, newOffset } = await readNewJsonlLines(filePath, lastOffset);
      state[filePath] = newOffset;

      for (const line of lines) {
        const ev = this.parseOpenClawLine(line);
        if (!ev) continue;
        const bundleId = this.bundleIdFor(ev);
        eventsByBundle[bundleId] ??= [];
        eventsByBundle[bundleId].push(ev);
      }
    }

    for (const [bundleId, events] of Object.entries(eventsByBundle)) {
      const bundleDir = path.join(this.cfg.outDir, "bundles");
      await writeBundle(bundleDir, bundleId, events);
    }

    await saveTailState(stateFile, state);
  }

  private async findJsonl(dir: string): Promise<string[]> {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      const out: string[] = [];
      for (const e of entries) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) out.push(...(await this.findJsonl(p)));
        else if (e.isFile() && e.name.endsWith(".jsonl")) out.push(p);
      }
      return out;
    } catch {
      return [];
    }
  }

  private parseOpenClawLine(line: string): TraceEvent | null {
    let obj: any;
    try { obj = JSON.parse(line); } catch { return null; }

    const ts = obj.ts || obj.timestamp || new Date().toISOString();
    const agentId = obj.agentId || obj.agent || obj?.meta?.agentId;
    const sessionId = obj.sessionId || obj.session || obj?.meta?.sessionId;

    const kindRaw = obj.kind || obj.type;
    const kind = (kindRaw === "tool" || kindRaw === "tool_call") ? "tool_call"
      : (kindRaw === "tool_result") ? "tool_result"
      : (kindRaw === "user") ? "user"
      : (kindRaw === "assistant") ? "assistant"
      : null;

    if (!kind) return null;

    const payload = typeof obj.content === "string" ? obj.content : JSON.stringify(obj.content ?? obj, null, 0);
    const red = redactText(payload, this.cfg.redaction.mode, this.secretRegexes());

    return {
      ts,
      kind,
      agentId,
      sessionId,
      contentHash: red.hash,
      content: red.stored,
      meta: { source: "openclaw-jsonl" }
    };
  }

  private bundleIdFor(ev: TraceEvent) {
    const day = (ev.ts || new Date().toISOString()).slice(0, 10);
    const a = ev.agentId || "unknown";
    return `${day}__${a}`;
  }

  async anchorLatestBundles() {
    const bundleDir = path.join(this.cfg.outDir, "bundles");
    const files = await fs.readdir(bundleDir).catch(() => []);
    const manifests = files.filter((f) => f.endsWith(".manifest.json")).sort();

    const partnerKey = process.env[this.cfg.anchor.partnerKeyEnv];

    for (const mf of manifests.slice(-20)) {
      const manifest = JSON.parse(await fs.readFile(path.join(bundleDir, mf), "utf-8"));

      const { status, ok, json } = await anchorManifest({
        baseUrl: this.cfg.anchor.baseUrl,
        partnerKey: this.cfg.anchor.mode === "partner_key" ? partnerKey : undefined,
        manifest
      });

      if (!ok) {
        await fs.mkdir(path.join(this.cfg.outDir, "receipts"), { recursive: true });
        await fs.writeFile(
          path.join(this.cfg.outDir, "receipts", `${mf}.error.json`),
          JSON.stringify({ status, json }, null, 2),
          "utf-8"
        );
        continue;
      }

      await fs.mkdir(path.join(this.cfg.outDir, "receipts"), { recursive: true });
      await fs.writeFile(
        path.join(this.cfg.outDir, "receipts", `${mf}.receipt.json`),
        JSON.stringify(json, null, 2),
        "utf-8"
      );
    }
  }
}
