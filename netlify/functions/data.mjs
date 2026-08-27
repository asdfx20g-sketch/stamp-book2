import { getStore } from "@netlify/blobs";

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default async (req) => {
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(code)) return json({ error: "bad code" }, 400);

  const store = getStore("stampbook");

  if (req.method === "GET") {
    const v = await store.get(code);
    return json({ data: v ? JSON.parse(v) : null });
  }

  if (req.method === "POST") {
    const body = await req.text();
    if (body.length > 900000) return json({ error: "too big" }, 413);
    try { JSON.parse(body); } catch { return json({ error: "bad json" }, 400); }
    await store.set(code, body);
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/data" };
