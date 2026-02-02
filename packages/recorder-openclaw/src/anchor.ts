export async function anchorManifest(params: {
  baseUrl: string;
  partnerKey?: string;
  manifest: any;
}): Promise<{ status: number; ok: boolean; json: any }> {
  const { baseUrl, partnerKey, manifest } = params;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (partnerKey) headers["X-Partner"] = partnerKey;

  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/anchors/process-trace`, {
    method: "POST",
    headers,
    body: JSON.stringify({ manifest })
  });

  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }

  return { status: res.status, ok: res.ok, json };
}
