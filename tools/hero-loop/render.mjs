// Renders the hero loop frame by frame in headless Chromium and encodes it.
//
//   node tools/hero-loop/render.mjs                 full loop to public/media/hero-loop.mp4
//   node tools/hero-loop/render.mjs --stills 0,150  PNG stills only, for checking the look
//
// Options: --w --h --fps --q (grass density) --crf --out --stills --dir

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = Object.fromEntries(
  process.argv.slice(2).reduce((list, arg, i, all) => (arg.startsWith("--") ? [...list, [arg.slice(2), all[i + 1] ?? "1"]] : list), []),
);
const W = Number(args.w ?? 1920);
const H = Number(args.h ?? 1080);
const FPS = Number(args.fps ?? 30);
const Q = Number(args.q ?? 1);
const CRF = Number(args.crf ?? 23);
const out = resolve(root, args.out ?? "public/media/hero-loop.mp4");
const stills = args.stills ? String(args.stills).split(",").map(Number) : null;
const stillDir = resolve(root, args.dir ?? "tools/hero-loop/stills");

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
const server = createServer(async (req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    const file = join(root, path);
    if (!file.startsWith(root)) throw new Error("outside root");
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const port = server.address().port;

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const problems = [];
page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && problems.push(m.text()));
page.on("pageerror", (e) => problems.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/tools/hero-loop/index.html?w=${W}&h=${H}&q=${Q}`);
try {
  await page.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
} catch (error) {
  console.error(problems.join("\n"));
  throw error;
}

const seconds = await page.evaluate(() => window.LOOP_SECONDS);
const total = Math.round(seconds * FPS);
const shot = async (frame) => {
  await page.evaluate(([i, n]) => window.renderFrame(i, n), [frame, total]);
  return page.screenshot({ type: "png" });
};

if (stills) {
  await mkdir(stillDir, { recursive: true });
  for (const frame of stills) {
    const started = Date.now();
    await writeFile(join(stillDir, `frame-${String(frame).padStart(4, "0")}.png`), await shot(frame));
    console.log(`frame ${frame}: ${((Date.now() - started) / 1000).toFixed(1)}s`);
  }
} else {
  await mkdir(dirname(out), { recursive: true });
  const ffmpeg = spawn(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
      "-c:v", "libx264", "-preset", "slow", "-crf", String(CRF), "-pix_fmt", "yuv420p",
      "-movflags", "+faststart", "-an", out],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const started = Date.now();
  for (let frame = 0; frame < total; frame++) {
    const png = await shot(frame);
    if (!ffmpeg.stdin.write(png)) await new Promise((done) => ffmpeg.stdin.once("drain", done));
    if (frame % 20 === 0) console.log(`frame ${frame}/${total} (${Math.round((Date.now() - started) / 1000)}s)`);
  }
  ffmpeg.stdin.end();
  await new Promise((done) => ffmpeg.on("close", done));
  console.log(`wrote ${out}`);
}

if (problems.length) console.error([...new Set(problems)].slice(0, 20).join("\n"));
await browser.close();
server.close();
