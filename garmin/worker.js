// Gainz – Garmin köztes kiszolgáló (Cloudflare Worker).
// Két titok kell hozzá: GARMIN_KEY (Garmin személyes API-kulcs) és GAINZ_PASS (az appban készített jelszó).
// A kulcs nem jut el a telefonra, és ebben a fájlban sincs benne. Csak olvas.
const ORIGIN = "https://pharajo.github.io";
const API = "https://personal.connectapi.garmin.com";
let token = "", tokenUntil = 0;

async function bearer(env, fresh) {
  if (!fresh && token && Date.now() < tokenUntil) return token;
  const r = await fetch(API + "/personalapitoken-service/personal-api/personal-api-key/token", {
    method: "POST", headers: { Accept: "*/*", Authorization: "ApiKey " + env.GARMIN_KEY.trim() } });
  if (!r.ok) throw new Error("token " + r.status);
  token = (await r.text()).trim();
  tokenUntil = Date.now() + 60 * 60 * 1000;
  return token;
}

async function read(env, path) {
  const get = async fresh => fetch(API + path, { headers: { Accept: "application/json", Authorization: "Bearer " + await bearer(env, fresh) } });
  let r = await get(false);
  if (r.status === 401) r = await get(true);
  if (!r.ok) throw new Error("data " + r.status);
  return r.status === 204 ? null : r.json();
}

export default {
  async fetch(request, env) {
    const headers = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Headers": "authorization", "Cache-Control": "no-store" };
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (!env.GARMIN_KEY || !env.GAINZ_PASS || env.GAINZ_PASS.trim().length < 20) return reply({ error: "setup" }, 500);
    if (request.headers.get("Authorization") !== "Bearer " + env.GAINZ_PASS.trim()) return reply({ error: "password" }, 401);
    const day = new URL(request.url).searchParams.get("date") || "";
    if (request.method !== "GET" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return reply({ error: "request" }, 400);
    try {
      const daily = await read(env, "/usersummary-service/v2/dailysummaries?startDate=" + day + "&endDate=" + day);
      // A napi alvásvégpontban benne van az alváspontszám is; ha nem megy, marad az összesítő.
      const sleep = await read(env, "/sleep-service/sleep/dailySleep?date=" + day)
        .catch(() => read(env, "/sleep-service/sleep/dailySleepSummariesByDate?startDate=" + day + "&endDate=" + day))
        .catch(() => null);
      return reply({ daily, sleep });
    } catch (e) {
      return reply({ error: e.message }, 502);
    }
  }
};
