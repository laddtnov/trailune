import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const svgPath = join(__dirname, '..', 'static', 'favicon.svg');
const svgBuffer = readFileSync(svgPath);

const sizes = [192, 512];

const generated = await Promise.all(
  sizes.map(async (size) => {
    const outPath = join(__dirname, '..', 'static', `icon-${size}.png`);
    await sharp(svgBuffer, { density: 384 }).resize(size, size).png().toFile(outPath);
    return outPath;
  })
);

// Logged after the fact so the output stays in `sizes` order.
for (const outPath of generated) {
  console.log(`Generated ${outPath}`);
}
