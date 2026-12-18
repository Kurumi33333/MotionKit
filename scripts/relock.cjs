#!/usr/bin/env node
// Recompute style-lock hashes after an approved preset/runtime change.
// Also keeps generated version fields in sync with package.json.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const json = rel => JSON.parse(read(rel));
const sha = rel => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, rel))).digest("hex");

const version = json("package.json").version;

// 1. Sync version fields (package.json is the single bump point).
const registry = json("component-registry.json");
if (registry.version !== version) {
  registry.version = version;
  fs.writeFileSync(path.join(root, "component-registry.json"), JSON.stringify(registry, null, 2) + "\n");
  console.log("version -> component-registry.json " + version);
}
const animationRegistry = json("animation-registry.json");
if (animationRegistry.version !== version) {
  animationRegistry.version = version;
  fs.writeFileSync(path.join(root, "animation-registry.json"), JSON.stringify(animationRegistry, null, 2) + "\n");
  console.log("version -> animation-registry.json " + version);
}
const tokens = json("runtime/tokens.json");
if (tokens.version !== version) {
  tokens.version = version;
  fs.writeFileSync(path.join(root, "runtime/tokens.json"), JSON.stringify(tokens, null, 2) + "\n");
  fs.writeFileSync(path.join(root, "runtime/tokens.js"), "window.TOKENS=" + JSON.stringify(tokens) + ";\n");
  console.log("version -> runtime/tokens.json + runtime/tokens.js " + version);
}

// 2. Recompute every locked file hash.
const lock = json("style-lock.json");
lock.version = version;
const changed = [];
for (const rel of Object.keys(lock.sha256)) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) throw new Error("Locked file missing: " + rel);
  const next = sha(rel);
  if (next !== lock.sha256[rel]) {
    lock.sha256[rel] = next;
    changed.push(rel);
  }
}
fs.writeFileSync(path.join(root, "style-lock.json"), JSON.stringify(lock, null, 2) + "\n");
console.log("relocked " + Object.keys(lock.sha256).length + " files at " + version + (changed.length ? "; changed: " + changed.join(", ") : "; no hash changes"));
