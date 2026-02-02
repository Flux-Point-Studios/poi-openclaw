import crypto from "node:crypto";

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function redactText(input: string, mode: "hash_only" | "store_text", secretRegexes: RegExp[]): { stored: string | null; hash: string } {
  const hashedSecrets = secretRegexes.some((r) => r.test(input));
  if (mode === "hash_only" || hashedSecrets) {
    return { stored: null, hash: `sha256:${sha256Hex(input)}` };
  }
  return { stored: input, hash: `sha256:${sha256Hex(input)}` };
}
