import { access } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const standaloneDirectory = path.resolve(".next/standalone");
const standaloneServer = path.join(standaloneDirectory, "server.js");

await access(standaloneServer);

const requireFromStandalone = createRequire(standaloneServer);
const sharp = requireFromStandalone("sharp");

const output = await sharp({
  create: {
    width: 1,
    height: 1,
    channels: 4,
    background: "#000000",
  },
})
  .webp()
  .toBuffer();

if (output.length === 0) {
  throw new Error("Sharp produced an empty image buffer");
}

console.log("Standalone image optimizer verified successfully.");
