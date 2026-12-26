// Chạy thử trang trên máy: npm run dev. Lưu file là trình duyệt tự tải lại.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 5173;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp4": "video/mp4" };
const RELOAD = `<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>`;
const clients = new Set();

const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { res.writeHead(400).end(); return; }
  if (url === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    res.write("retry: 500\n\n");
    clients.add(res); req.on("close", () => clients.delete(res));
    return;
  }
  const file = path.join(ROOT, url.endsWith("/") ? url + "index.html" : url);
  const inside = path.relative(ROOT, file);
  if (inside.startsWith("..") || path.isAbsolute(inside) || inside.startsWith(".git") || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Không có file này"); return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-store" });
  if (ext === ".html") res.end(fs.readFileSync(file, "utf8").replace("</body>", RELOAD + "</body>"));
  else fs.createReadStream(file).pipe(res);
});
server.on("error", e => {
  console.error(e.code === "EADDRINUSE" ? `Cổng ${PORT} đang bận. Đóng cửa sổ đang chạy npm run dev, hoặc đặt biến PORT sang số khác.` : e.message);
  process.exit(1);
});
server.listen(PORT, "127.0.0.1", () => console.log(`Trang đang chạy: http://localhost:${PORT}\nNhấn Ctrl+C để dừng.`));

let timer;
fs.watch(ROOT, { recursive: true }, (_, name) => {
  if (!name || /^(\.git|node_modules)([\\/]|$)/.test(name)) return;
  /* Windows báo cả khi file chỉ được đọc (cuộn tới ảnh mới), nên xem giờ sửa: chỉ tải lại nếu vừa lưu */
  try { const s = fs.statSync(path.join(ROOT, name)); if (s.isDirectory() || Date.now() - s.mtimeMs > 3000) return; } catch { /* file vừa bị xoá: vẫn tải lại */ }
  clearTimeout(timer);
  timer = setTimeout(() => clients.forEach(c => c.write("data: 1\n\n")), 120);
});
