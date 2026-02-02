import { z } from "zod";
import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

export const OpenClawRecorderConfigSchema = z.object({
  openclawRoot: z.string().min(1),
  sessionDirs: z.array(z.string().min(1)).default(["sessions", "history"]),
  outDir: z.string().min(1),

  redaction: z.object({
    mode: z.enum(["hash_only", "store_text"]).default("hash_only"),
    secretRegexes: z.array(z.string()).default([
      "AKIA[0-9A-Z]{16}",
      "-----BEGIN(.*?)PRIVATE KEY-----",
      "sk-[A-Za-z0-9]{20,}"
    ])
  }).default({}),

  anchor: z.object({
    enabled: z.boolean().default(true),
    baseUrl: z.string().default("https://api-v3.fluxpointstudios.com"),
    mode: z.enum(["partner_key", "x402"]).default("partner_key"),
    partnerKeyEnv: z.string().default("POI_PARTNER_KEY"),
    budget: z.object({
      maxPerRequestLovelace: z.string().default("5000000"),
      maxPerDayLovelace: z.string().default("50000000")
    }).default({})
  }).default({}),

  schedule: z.object({
    anchorEveryMinutes: z.number().int().min(5).default(1440),
    jitterSeconds: z.number().int().min(0).default(180),
    scanEverySeconds: z.number().int().min(2).default(10)
  }).default({})
});

export type OpenClawRecorderConfig = z.infer<typeof OpenClawRecorderConfigSchema>;

export async function loadConfig(filePath: string): Promise<OpenClawRecorderConfig> {
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = OpenClawRecorderConfigSchema.parse(YAML.parse(raw));
  return {
    ...parsed,
    openclawRoot: path.resolve(parsed.openclawRoot),
    outDir: path.resolve(parsed.outDir)
  };
}
