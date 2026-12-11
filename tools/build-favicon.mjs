import sharp from 'sharp';

const mark = 'public/assets/icons/lotus.svg';
const outputs = [48, 96, 192, 512, 180];

async function createIcon(size) {
  const inset = Math.round(size * 0.15);
  const markWidth = size - inset * 2;
  const markHeight = Math.round(markWidth * 0.63);
  const markTop = Math.round((size - markHeight) / 2);
  const lotus = await sharp(mark)
    .resize({ width: markWidth, height: markHeight, fit: 'contain' })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: '#F3E8D2',
    },
  })
    .composite([
      {
        input: Buffer.from(`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${Math.round(size * 0.22)}" fill="#F3E8D2" stroke="#713D2C" stroke-width="${Math.max(1, Math.round(size * 0.028))}"/></svg>`),
      },
      { input: lotus, top: markTop, left: inset },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

for (const size of outputs) {
  const name = size === 180 ? 'apple-touch-icon.png' : `favicon-${size}.png`;
  await sharp(await createIcon(size)).toFile(`public/${name}`);
}

console.log('Created square PNG favicons: ' + outputs.join(', '));
