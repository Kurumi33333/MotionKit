const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const picker = require("./preset-picker.cjs");
const audit = require("./color-audit.cjs");

const catalog = picker.loadCatalog();
assert.deepEqual(catalog.backgrounds.map(p => p.id), ["ascii-deconstruct", "ocean"], "catalog must match live background states");
assert.equal(catalog.default, "ascii-deconstruct");
for (const preset of catalog.backgrounds) {
  assert(preset.bestFor.length > 0 && preset.avoid.length > 0, preset.id + " needs selection guidance");
  assert(fs.existsSync(path.join(root, preset.engine)), preset.id + " engine missing");
}

const data = picker.buildData();
const ascii = data.presets.find(p => p.id === "ascii-deconstruct");
assert.equal(ascii.gate.status, "PASS", "ASCII preset must pass the gate before being offered");
assert(ascii.gate.coverage >= 0.16 && ascii.gate.uniqueGlyphs >= 3, "picker gate metrics must reflect the live runtime");

const staticPath = path.join(root, "preview/preset-picker.html");
assert(fs.existsSync(staticPath), "preview/preset-picker.html must be built (npm run picker)");
const saved = fs.readFileSync(staticPath, "utf8");
const fresh = picker.buildHtml({ serve: false });
assert.equal(saved, fresh, "preset picker snapshot is stale: run npm run picker");
for (const marker of ["PRESET PICKER", "preset-selection.json", "/api/revision", "brandBackground", "ASCII_ART"]) assert(saved.includes(marker), "picker page missing " + marker);
for (const preset of catalog.backgrounds) assert(saved.includes(preset.id), "picker page missing preset " + preset.id);
assert(saved.includes("const SERVE = false;"), "static build must not claim live mode");
const live = picker.buildHtml({ serve: true });
assert(live.includes("const SERVE = true;"), "serve build must enable live reload");
assert(live.includes("/api/revision"), "serve build must poll revision endpoint");

// The chooser is selection-only and must consume the brand stylesheet, never a parallel palette.
const template = fs.readFileSync(path.join(root, "scripts/preset-picker.template.html"), "utf8");
assert(!/border-radius/.test(template), "picker must stay quadrangular: brand geometry has no rounded corners");
assert(!/<textarea|id="note"/.test(template), "picker is selection-only: no free-text preference input");
assert(!/#[0-9a-fA-F]{3,6}\b/.test(template), "picker must not hardcode colors; consume brand tokens");
for (const token of ["var(--canvas)", "var(--on-canvas)", "var(--on-canvas-quiet)", "var(--accent)", "var(--plate-face)", "var(--type)", "var(--text-", "var(--motion-feedback)", "var(--ease-feedback)", "var(--shape-tab)"]) {
  assert(template.includes(token), "picker must consume brand token " + token);
}
assert(template.includes("background:var(--canvas)"), "picker base must be the deep canvas, not a light blue");
assert.deepEqual(audit.auditTemplate(template), [], "picker template violates the color semantics coverage rules");
assert(saved.includes("--canvas:var(--depth)") && saved.includes("--accent:var(--brand-cyan)"), "picker must inline the semantic aliases from brand/theoryu.css");
assert(saved.includes("data:font/woff2;base64,"), "picker must embed the editorial woff2 faces");
const staticCjk = ['url("../brand/fallback-fonts/noto-serif-cjk-sc-regular.otf")', 'url("../brand/fallback-fonts/noto-serif-cjk-sc-bold.otf")'];
for (const face of staticCjk) assert(saved.includes(face), "static picker must keep the vendored CJK fallback face " + face);
const liveCjk = ['url("/brand/fallback-fonts/noto-serif-cjk-sc-regular.otf")', 'url("/brand/fallback-fonts/noto-serif-cjk-sc-bold.otf")'];
for (const face of liveCjk) assert(live.includes(face), "live picker must keep the vendored CJK fallback face " + face);
assert.equal((saved.match(/@font-face\{font-family:"Noto Serif CJK SC"/g) || []).length, 2, "picker must declare both full CJK fallback faces");
assert.equal((saved.match(/@font-face\{font-family:"Theoryu Editorial"/g) || []).length, 2, "picker must declare both editorial faces");

// The chooser is one screen, one decision: no duplicated detail copy, no meta paragraphs.
for (const preset of catalog.backgrounds) assert(typeof preset.short === "string" && preset.short.length <= 24, preset.id + " needs a one-line short description (<=24 chars)");
assert.equal((template.match(/p\.(tagline|bestFor|avoid|density|engine|scene)\b/g) || []).length, 0, "chooser must not render the long catalog copy");
assert(!/class="(lede|eyebrow|info|hint|chips|tagline|avoid|meta|gate)"/.test(template), "chooser markup must stay minimal");
assert(!template.includes("id=\"hint\"") && !template.includes("id=\"pAvoid\""), "no extra copy blocks on the chooser");
assert(saved.includes("card-short"), "cards must render the one-line short description");
assert(saved.includes("--brand-ultramarine:"), "picker must inline brand/theoryu.css");
assert(saved.includes('id="livePill"') && !saved.includes('id="note"'), "static snapshot must be the selection-only build");
assert(template.includes('href="index.html"') && saved.includes('href="index.html"'), "picker must link back to the repository route as a single route of the site");

console.log("PASS preset catalog, live gate data, hot-reload snapshot and selection handoff");
