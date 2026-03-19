const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir);
}

async function createAssets() {
  // Create a solid color PNG (indigo)
  const createPNG = async (size, filename) => {
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 79, g: 70, b: 229, alpha: 1 }
      }
    })
    .png()
    .toFile(path.join(assetsDir, filename));
    console.log(`Created ${filename} (${size}x${size})`);
  };

  await createPNG(1024, 'icon.png');
  await createPNG(1024, 'adaptive-icon.png');
  await createPNG(1024, 'splash.png');
  await createPNG(512, 'splash-icon.png');
  await createPNG(48, 'favicon.png');
  
  console.log('All assets created successfully!');
}

createAssets().catch(console.error);
