#!/usr/bin/env node
/**
 * Scans gallery/<project>/ subfolders for images and writes gallery/gallery.json.
 * Run this after adding or removing screenshots:
 *
 *     node build-gallery.js
 *
 * Accepted formats: .jpg .jpeg .png .webp .gif — files are sorted by name,
 * so prefix them (01-login.png, 02-dashboard.png…) to control the order.
 */

const fs = require("fs");
const path = require("path");

const GALLERY_DIR = path.join(__dirname, "gallery");
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

const manifest = {};

for (const entry of fs.readdirSync(GALLERY_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const images = fs
    .readdirSync(path.join(GALLERY_DIR, entry.name))
    .filter(f => IMAGE_EXT.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  manifest[entry.name] = images;
}

const outFile = path.join(GALLERY_DIR, "gallery.json");
fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2) + "\n");

const total = Object.values(manifest).reduce((n, arr) => n + arr.length, 0);
console.log(`gallery.json written — ${Object.keys(manifest).length} projects, ${total} screenshots`);
for (const [slug, images] of Object.entries(manifest)) {
  console.log(`  ${slug.padEnd(20)} ${images.length} image(s)`);
}
