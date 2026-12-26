// Đọc video mới từ các kênh YouTube chính thức và lịch đấu của HLE trên lolesports.com, ghi ra data/official.json.
// Chạy: npm run update-official   (cần Node 20 trở lên, không cần cài thêm gói nào)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "official.json");
/* only: kênh chung thì chỉ lấy video có nhắc tới Guma hoặc HLE */
const ABOUT = /gumayusi|구마유시|이민형|\bHLE\b|hanwha|한화생명/i;
const CHANNELS = [
  { name: "Gumayusi", id: "UCWR9bScKbu_47e0uRSJV9cA" },
  { name: "Hanwha Life Esports", id: "UCrfB1-zWijAYkgfZW7Ehc8Q" },
  { name: "LCK", id: "UCw1DsweY9b2AKGjV4kGJP1A", only: ABOUT },
  { name: "LoL Esports", id: "UCSF_aFGIIIoWY30GVV19TKA", only: ABOUT },
];
const SCHEDULE = "https://lolesports.com/schedule?leagues=lck";
const MAX = 12, MAX_SHORTS = 4, PER_CHANNEL = 7;

const sleep = ms => new Promise(r => setTimeout(r, ms));
/* hai nguồn này thỉnh thoảng báo 502, 503 rồi tự hết, nên thử lại vài lần */
async function get(url) {
  let err;
  for (let i = 0; i < 4; i++) {
    if (i) await sleep(3000 * i);
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; GumayusiFanHub/1.0; fan site)" }, signal: AbortSignal.timeout(30000) });
      if (r.ok) return await r.text();
      err = new Error(`HTTP ${r.status}`);
    } catch (e) { err = e; }
  }
  throw err;
}
const plain = s => s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

async function videos(ch) {
  const xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`);
  const out = [];
  for (const [e] of xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)) {
    const id = /<yt:videoId>([\w-]{11})</.exec(e)?.[1], title = /<title>([^<]+)</.exec(e)?.[1], at = /<published>([^<]+)</.exec(e)?.[1];
    if (!id || !title || !at || Number.isNaN(Date.parse(at))) continue;
    const v = { id, title: plain(title).slice(0, 160), at: new Date(at).toISOString(), channel: ch.name, short: e.includes("/shorts/") };
    if (!ch.only || ch.only.test(v.title)) out.push(v);
  }
  return out.slice(0, PER_CHANNEL);
}
/* lolesports.com nhúng danh sách trận ngay trong trang dưới dạng JSON */
function matches(html) {
  const out = new Map(), KEY = '{"__typename":"EventMatch"';
  for (let i = html.indexOf(KEY); i >= 0; i = html.indexOf(KEY, i + 1)) {
    let depth = 0, str = false, j = i;
    for (; j < html.length; j++) {
      const c = html[j];
      if (str) { if (c === "\\") j++; else if (c === '"') str = false; }
      else if (c === '"') str = true;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) break;
    }
    try { const o = JSON.parse(html.slice(i, j + 1)); if (o.id && o.startTime) out.set(o.id, o); } catch { /* mẩu không đọc được thì bỏ qua */ }
  }
  return [...out.values()];
}

const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : { videos: [], next: [] };
const log = [];

const got = await Promise.all(CHANNELS.map(async ch => {
  try { const v = await videos(ch); log.push(`${ch.name}: ${v.length} video`); return v; }
  catch (e) { log.push(`${ch.name}: lỗi ${e.message}, giữ dữ liệu cũ`); return old.videos.filter(v => v.channel === ch.name); }
}));
let shorts = 0;
const list = got.flat().sort((a, b) => b.at.localeCompare(a.at)).filter(v => !v.short || ++shorts <= MAX_SHORTS).slice(0, MAX);

let next = old.next.filter(m => Date.parse(m.at) > Date.now() - 6 * 3600e3);
try {
  const all = matches(await get(SCHEDULE));
  if (!all.length) throw new Error("không đọc được trận nào");
  next = all.filter(m => m.state !== "completed" && m.matchTeams?.some(t => t.code === "HLE"))
    .sort((a, b) => a.startTime.localeCompare(b.startTime)).slice(0, 3)
    .map(m => ({ at: m.startTime, league: m.league?.name || "", vs: m.matchTeams.find(t => t.code !== "HLE")?.name || "Chưa rõ đối thủ", bo: m.match?.strategy?.count || null }));
  log.push(`lolesports.com: ${all.length} trận, ${next.length} trận sắp tới của HLE`);
} catch (e) { log.push(`lolesports.com: lỗi ${e.message}, giữ lịch cũ`); }

console.log(log.join("\n"));
if (!list.length) { console.error("Không ghi file: không có video nào"); process.exit(1); }
const same = JSON.stringify([old.videos, old.next]) === JSON.stringify([list, next]);
if (same) console.log("Không có gì mới.");
else { fs.writeFileSync(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), videos: list, next }, null, 2) + "\n"); console.log(`Đã ghi ${list.length} video, ${next.length} trận.`); }
