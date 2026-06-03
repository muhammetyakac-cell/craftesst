const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '..', 'public', 'images');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const sourceFiles = {
  'hero_background.png': 'C:\\Users\\Deniz\\.gemini\\antigravity\\brain\\954a78c7-b664-4658-83dc-09b73cc5ff30\\hero_background_1780419865566.png',
  'join_pro.png': 'C:\\Users\\Deniz\\.gemini\\antigravity\\brain\\954a78c7-b664-4658-83dc-09b73cc5ff30\\join_pro_1780419882846.png',
  'simplify_life.png': 'C:\\Users\\Deniz\\.gemini\\antigravity\\brain\\954a78c7-b664-4658-83dc-09b73cc5ff30\\simplify_life_1780419898972.png'
};

for (const [targetName, sourcePath] of Object.entries(sourceFiles)) {
  const targetPath = path.join(targetDir, targetName);
  try {
    fs.copyFileSync(sourcePath, targetPath);
    console.log(`Successfully copied ${sourcePath} -> ${targetPath}`);
  } catch (err) {
    console.error(`Failed to copy ${sourcePath}:`, err);
  }
}
