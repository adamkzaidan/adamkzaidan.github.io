import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { initialK, orbits } from '../assets/orbits.mjs';

const width = 930;
const height = 600;
const stride = 1 + 3 * width;
const layers = new Uint8Array(width * height);
orbits(initialK, (x, y, layer) => {
  const i = Math.min(width - 1, Math.floor(x * width));
  const j = Math.min(height - 1, Math.floor(y * height));
  layers[j * width + i] |= 1 << layer;
});

function chunk(type, data) {
  const name = Buffer.from(type);
  let crc = 0xffffffff;
  for (const byte of Buffer.concat([name, data])) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  const bytes = Buffer.alloc(data.length + 12);
  bytes.writeUInt32BE(data.length);
  name.copy(bytes, 4);
  data.copy(bytes, 8);
  bytes.writeUInt32BE((crc ^ 0xffffffff) >>> 0, data.length + 8);
  return bytes;
}

const header = Buffer.alloc(13);
header.writeUInt32BE(width);
header.writeUInt32BE(height, 4);
header[8] = 8;
header[9] = 2;
const palettes = {
  dark: { bg: [18, 27, 36], dots: [[118, 198, 191], [116, 156, 191], [173, 201, 165]] },
  light: { bg: [231, 238, 235], dots: [[19, 99, 90], [31, 82, 115], [50, 105, 82]] }
};

for (const [theme, {bg, dots}] of Object.entries(palettes)) {
  const pixels = Buffer.alloc(stride * height);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const mask = layers[row * width + col];
      let color = bg;
      dots.forEach((dot, i) => {
        if (mask & (1 << i)) color = color.map((channel, j) => (channel + dot[j]) / 2);
      });
      pixels.set(color, row * stride + 1 + 3 * col);
    }
  }
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(new URL('../assets/standard-' + theme + '.png', import.meta.url), png);
}
