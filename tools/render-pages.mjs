import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const runtimeModules =
  "C:/Users/LENOVO/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const { createCanvas } = require(`${runtimeModules}/@napi-rs/canvas/index.js`);
const sharp = require(`${runtimeModules}/sharp/lib/index.js`);

const sourcePdf =
  "C:/Users/LENOVO/OneDrive/Desktop/ID Elevate/عملاء/auqood/مجلد جديد (3)/نسخة 8 بعد التعديل للطباعة.pdf";
const outDir = path.resolve("assets/pages");
const pdfJsPath =
  `${runtimeModules}/pdfjs-dist/legacy/build/pdf.mjs`;

fs.mkdirSync(outDir, { recursive: true });

const pdfjs = await import(pathToFileURL(pdfJsPath).href);
const data = new Uint8Array(fs.readFileSync(sourcePdf));
const pdf = await pdfjs.getDocument({
  data,
  disableWorker: true,
  useSystemFonts: true,
}).promise;

const pageMeta = [];

for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1.05 });
  const canvas = createCanvas(Math.floor(viewport.width), Math.floor(viewport.height));
  const context = canvas.getContext("2d");

  await page.render({ canvasContext: context, viewport }).promise;

  const fileName = `page-${String(pageNumber).padStart(2, "0")}.jpg`;
  const output = path.join(outDir, fileName);
  const pngBuffer = canvas.toBuffer("image/png");

  const info = await sharp(pngBuffer)
    .resize({ width: 1900, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output);

  pageMeta.push({
    page: pageNumber,
    src: `assets/pages/${fileName}`,
    width: info.width,
    height: info.height,
  });

  console.log(`rendered ${fileName}`);
}

fs.writeFileSync(
  path.resolve("assets/pages.json"),
  JSON.stringify({ pages: pageMeta }, null, 2),
);

console.log(`done: ${pdf.numPages} pages`);
