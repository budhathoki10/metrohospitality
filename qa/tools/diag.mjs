// Diagnostics: WebGL capability, 3D mode, reveal state while wheel-scrolling like a visitor.
// usage: node qa/tools/diag.mjs <url> <gpu|soft> <w>x<h>
import { chromium } from "@playwright/test";
const [url, gpu, size] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const args = gpu === "gpu" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : [];
const browser = await chromium.launch({ args });
const mobile = w < 1024;
const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [], reqs = [];
page.on("pageerror", (e) => errors.push("PAGEERR " + e.message));
page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.type() + ": " + m.text().slice(0, 200)));
page.on("requestfailed", (r) => errors.push("REQFAIL " + r.url()));
page.on("response", (r) => /models|draco|renders|durbar/.test(r.url()) && reqs.push(r.status() + " " + r.url().split("/").slice(-2).join("/")));
await page.goto(url, { waitUntil: "load" });
const gl = await page.evaluate(() => { const c = document.createElement("canvas"); const g = c.getContext("webgl2") || c.getContext("webgl"); if (!g) return null; const e = g.getExtension("WEBGL_debug_renderer_info"); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : "ok"; });
console.log("webgl:", gl);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const stuck = [];
let seqMismatch = [];
for (let y = 0; y < total; y += 300) {
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(160);
  const st = await page.evaluate(() => {
    const unveils = [...document.querySelectorAll("[data-unveil],[data-arch]")].map((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const img = el.querySelector("img");
      return { vis: r.top < innerHeight && r.bottom > 0, isIn: el.classList.contains("is-in"), loaded: img ? img.complete && img.naturalWidth > 0 : null };
    }).filter((u) => u.vis);
    const dis = document.getElementById("discover");
    const wrap = dis.querySelector(".discover-canvas");
    return { y: scrollY, blank: unveils.filter((u) => !u.isIn || !u.loaded).length, mode: wrap ? (wrap.hasAttribute("data-ready") ? "3d" : "loading") : "still" };
  });
  if (st.blank) stuck.push(st);
}
await page.waitForTimeout(1500);
const mode = await page.evaluate(() => { const w = document.querySelector(".discover-canvas"); return w ? (w.hasAttribute("data-ready") ? "3d" : "loading") : "still"; });
console.log("final discover mode:", mode, "| frames with unrevealed/unloaded images while wheel-scrolling:", stuck.length, "of", Math.ceil(total / 300));
console.log(JSON.stringify(stuck.slice(0, 6)));
console.log("3D requests:", reqs.join(" | "));
console.log("errors:", JSON.stringify(errors.slice(0, 10)));
await browser.close();
