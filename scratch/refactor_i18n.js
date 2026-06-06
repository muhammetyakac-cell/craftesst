const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('getTranslator')) {
        let isClient = content.includes("'use client'") || content.includes('"use client"');
        
        if (isClient) {
          // Replace import
          content = content.replace(/import\s+\{\s*getTranslator\s*\}\s+from\s+['"]@\/lib\/i18n['"]/, "import { useTranslation } from '@/components/providers/I18nProvider'");
          
          // Replace usage
          // Match: const t = getTranslator(locale)
          content = content.replace(/const\s+t\s*=\s*getTranslator\([^)]+\)/g, "const { t } = useTranslation()");
        } else {
          // It's a server component
          // Check if it's already awaited (we did this in layout.tsx)
          if (!content.includes('await getTranslator')) {
            content = content.replace(/const\s+t\s*=\s*getTranslator\(([^)]+)\)/g, "const t = await getTranslator($1)");
          }
        }
        
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath} (${isClient ? 'Client' : 'Server'})`);
      }
    }
  }
}

processDir('src/app');
processDir('src/components');
console.log('Done refactoring getTranslator usages');
