// Đọc số liệu của Gumayusi từ gol.gg và ghi ra data/stats.json.
// Chạy: node scripts/update-stats.mjs   (cần Node 18 trở lên, không cần cài thêm gói nào)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLAYER = 3247;
const BASE = `https://gol.gg/players`;
const STATS_URL = `${BASE}/player-stats/${PLAYER}/season-ALL/split-ALL/tournament-ALL/champion-ALL/`;
const listUrl = s => `${BASE}/player-matchlist/${PLAYER}/season-S${s}/split-ALL/tournament-ALL/`;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "stats.json");

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  const r = await fetch(url, { headers: { "User-Agent": "GumayusiFanHub/1.0 (fan site, once a day)" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} ở ${url}`);
  return r.text();
}
const text = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#0?39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

function parseCareer(html) {
  const field = label => {
    const i = html.indexOf(`>${label}:`);
    if (i < 0) throw new Error(`Không thấy mục "${label}"`);
    const m = text(html.slice(i + label.length + 2, i + 1600)).match(/-?\d+(?:\.\d+)?/);
    return Number(m[0]);
  };
  const rec = text(html).match(/Record: (\d+)W - (\d+)L/);
  if (!rec) throw new Error("Không thấy thành tích thắng thua");
  const wins = +rec[1], losses = +rec[2];
  const head = html.indexOf("Nb games"), table = html.slice(html.indexOf("</tr>", head));
  const champs = text(table).matchAll(/([A-Z][A-Za-z.'& ]*?) (\d+) (\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)(?= [A-Z]|$)/g);
  return {
    games: wins + losses, wins, losses, winRate: +(wins / (wins + losses) * 100).toFixed(1),
    kda: field("KDA"), dpm: field("Damage Per Minute"), dmgPct: field("Damage%"),
    kp: field("Kill Participation"), csm: field("CS per Minute"), gpm: field("Gold Per Minute"), vspm: field("Vision score Per Minute"),
    champs: [...champs].slice(0, 10).map(m => ({ name: m[1], games: +m[2], winRate: +m[3], kda: +m[4] })),
  };
}
function parseGames(html) {
  const out = [];
  for (const m of html.matchAll(/<tr>\s*<td><a class='white_link'[\s\S]*?(?=<tr>\s*<td><a class='white_link'|$)/g)) {
    const c = m[0].split(/<td[^>]*>/).slice(1).map(text);
    const date = c.find(x => /^\d{4}-\d\d-\d\d$/.test(x)), i = c.indexOf(date), k = c.findIndex(x => /^\d+\/\d+\/\d+$/.test(x));
    if (i < 0 || k < 0) continue;
    out.push({ date, champion: c[0], win: c.includes("Victory"), kda: c[k], dpm: Number(c[k + 2]) || null, match: c[i + 1], tournament: c[i + 2] });
  }
  return out;
}

const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
const career = parseCareer(await get(STATS_URL));

// mùa mới nhất: S16 = 2026. Lùi một mùa nếu mùa mới chưa đủ 6 ván.
let recent = [];
for (let s = new Date().getUTCFullYear() - 2010 + 1, tries = 0; recent.length < 6 && tries < 3; s--, tries++) {
  await sleep(2000);
  recent = recent.concat(parseGames(await get(listUrl(s))));
}
recent = recent.slice(0, 6);

const bad = [];
if (career.champs.length !== 10) bad.push(`chỉ đọc được ${career.champs.length}/10 tướng`);
if (recent.length !== 6) bad.push(`chỉ đọc được ${recent.length}/6 ván gần nhất`);
if (Object.values(career).some(v => typeof v === "number" && !(v > 0))) bad.push("có chỉ số không hợp lệ");
if (old && career.games < old.career.games) bad.push(`số ván giảm từ ${old.career.games} xuống ${career.games}`);
if (bad.length) { console.error("Không ghi file: " + bad.join("; ")); process.exit(1); }

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ source: STATS_URL, updatedAt: new Date().toISOString(), career, recent }, null, 2) + "\n");
console.log(`Đã ghi ${career.games} ván, ván gần nhất ${recent[0].date} (${recent[0].match}).`);
