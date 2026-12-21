const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const local = new URL(request.url).hostname === "127.0.0.1";
    if (origin !== "https://mileshuang.me" && !(local && origin === "http://127.0.0.1:4173"))
      return new Response(null, {status:403});
    const headers = {"Access-Control-Allow-Origin":origin, "Cache-Control":"no-store",
      "Access-Control-Allow-Headers":"Content-Type", "Access-Control-Allow-Methods":"GET,POST"};
    if (request.method === "OPTIONS") return new Response(null,{headers});
    const now = Date.now();
    const day = new Date(now + 8*3600000).toISOString().slice(0,10);
    const sql = s => env.DB.prepare(s);
    const batch = [];
    if (request.method === "POST") {
      if (request.headers.get("Content-Type") !== "application/json")
        return new Response(null,{status:415,headers});
      const body = await request.json().catch(()=>null);
      if (!uuid.test(body?.visitor) || !uuid.test(body?.id))
        return new Response(null,{status:400,headers});
      const network = await digest(day + request.headers.get("CF-Connecting-IP"));
      batch.push(sql("INSERT OR IGNORE INTO feed VALUES (?,?,?,?,?)")
        .bind(body.id, await digest(day + body.visitor), network, day, Math.floor(now/1000)));
    } else if (request.method !== "GET") return new Response(null,{status:405,headers});
    batch.push(sql("SELECT total,(SELECT count(*) FROM feed WHERE day=?) AS today FROM port").bind(day),
      sql("SELECT * FROM milestones ORDER BY level DESC"));
    const result = await env.DB.batch(batch);
    return Response.json({...result.at(-2).results[0], milestones:result.at(-1).results,
      accepted: result.length === 3 && result[0].meta.changes > 0}, {headers});
  }
};
