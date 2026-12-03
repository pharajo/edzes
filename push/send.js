// Egy véletlen motivációs üzenetet küld. A kódot a GAINZ_PUSH titok tartalmazza.
// A napló nyilvános, ezért a kódból semmit sem írunk ki.
const webpush = require("web-push");
const messages = require("./messages.json");

async function main() {
  if (!process.env.GAINZ_PUSH) {
    console.log("Nincs GAINZ_PUSH titok, nem küldök semmit.");
    return;
  }
  let code;
  try {
    code = JSON.parse(process.env.GAINZ_PUSH);
    webpush.setVapidDetails("https://pharajo.github.io/edzes/", code.publicKey, code.privateKey);
  } catch {
    throw new Error("A GAINZ_PUSH titok hibás. Másold be újra a teljes kódot az appból.");
  }
  const list = messages[code.lang === "en" ? "en" : "hu"];
  const body = list[Math.floor(Math.random() * list.length)];
  try {
    await webpush.sendNotification(code.subscription, JSON.stringify({ title: code.lang === "en" ? "Quick boost ⚡" : "Egy kis löket ⚡", body }), { TTL: 3600 });
    console.log("Elküldve.");
  } catch (e) {
    throw new Error("A küldés nem sikerült, kód: " + (e.statusCode || "ismeretlen") +
      (e.statusCode === 404 || e.statusCode === 410 ? ". Kapcsold be újra az értesítéseket az appban." : ""));
  }
}
main().catch(e => { console.error(e.message); process.exit(1); });
