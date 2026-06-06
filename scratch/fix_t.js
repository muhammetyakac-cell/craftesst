const fs = require('fs');
const path = require('path');

const basePath = process.cwd();

const files = [
  'src/app/[locale]/(auth)/signup/page.tsx',
  'src/app/[locale]/(auth)/signup/professional/page.tsx',
  'src/components/feed/FeedFilterBar.tsx',
  'src/components/landing/AnimatedCategoryGrid.tsx',
  'src/components/landing/AnimatedHero.tsx'
];

for (const file of files) {
  const filePath = path.join(basePath, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace const t = useTranslation(...) with const { t } = useTranslation()
  content = content.replace(/const\s+t\s*=\s*useTranslation\([^)]*\)/g, 'const { t } = useTranslation()');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Fixed', file);
}
