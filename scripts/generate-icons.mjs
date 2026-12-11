import { copyFileSync, existsSync } from 'node:fs';

const sizes = [72, 96, 128, 144, 384];
const src = 'public/icons/icon-192.png';

for (const size of sizes) {
  const dst = `public/icons/icon-${size}.png`;
  if (!existsSync(dst)) {
    copyFileSync(src, dst);
    console.log(`Copied ${dst}`);
  }
}
console.log('Icon generation complete');