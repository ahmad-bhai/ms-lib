import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const publicDir = path.resolve("public");
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const srcCode = fs.readFileSync(path.resolve("src/index.js"), "utf8");
fs.copyFileSync(path.resolve("src/index.js"), path.join(distDir, "magic-heart.mjs"));

const globalWrapper = `/* Magic Scripts Heart Library — Single Bundle */
(function (global) {
${srcCode
  .replace(/export\s+function\s+createHeartEngine/g, "function createHeartEngine")
  .replace(/export\s+default\s+createHeartEngine;?/g, "")}

  const defaultInstance = createHeartEngine();
  global.MagicHeart = {
    createHeartEngine,
    load: (...args) => defaultInstance.load(...args),
    destroy: (...args) => defaultInstance.destroy(...args),
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
`;

fs.writeFileSync(path.join(distDir, "magic-heart.global.js"), globalWrapper, "utf8");
fs.writeFileSync(path.join(publicDir, "magic-heart.global.js"), globalWrapper, "utf8");
console.log("Built dist/magic-heart.mjs & public/magic-heart.global.js");
