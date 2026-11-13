#!/usr/bin/env node
/**
 * Windows-only OpenNext build workaround.
 *
 * Next's standalone output can contain junctions/symlinks. OpenNext recreates
 * them in .open-next, and Windows returns EPERM unless Developer Mode or the
 * SeCreateSymbolicLinkPrivilege is enabled. This script replaces every
 * symlink under .next/standalone with a real copy of its target so OpenNext
 * takes its normal file-copy path.
 *
 * Linux CI does not need this and the script exits immediately there.
 */

import fs from "node:fs";
import path from "node:path";

if (process.platform !== "win32") {
  process.exit(0);
}

const standalone = path.resolve(".next", "standalone");
if (!fs.existsSync(standalone)) {
  console.log("[prepare-opennext-windows] no .next/standalone; nothing to do");
  process.exit(0);
}

const links = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    const stats = fs.lstatSync(fullPath);
    if (stats.isSymbolicLink()) {
      links.push(fullPath);
      continue;
    }
    if (entry.isDirectory()) walk(fullPath);
  }
}

walk(standalone);

if (links.length === 0) {
  console.log("[prepare-opennext-windows] no symlinks found");
  process.exit(0);
}

for (const link of links) {
  const target = fs.readlinkSync(link);
  const absoluteTarget = path.resolve(path.dirname(link), target);
  if (!fs.existsSync(absoluteTarget)) {
    console.warn(`[prepare-opennext-windows] skipping broken link ${path.relative(process.cwd(), link)}`);
    continue;
  }

  const temp = `${link}.deref-${process.pid}`;
  fs.cpSync(absoluteTarget, temp, { recursive: true, dereference: true, force: true });
  const targetIsDirectory = fs.statSync(absoluteTarget).isDirectory();
  if (targetIsDirectory) fs.rmdirSync(link);
  else fs.unlinkSync(link);
  fs.renameSync(temp, link);
  console.log(`[prepare-opennext-windows] dereferenced ${path.relative(process.cwd(), link)}`);
}
