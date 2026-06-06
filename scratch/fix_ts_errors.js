const fs = require('fs');
const path = require('path');

const basePath = process.cwd();

function fixImports(filePaths) {
  for (const filePath of filePaths) {
    let content = fs.readFileSync(path.join(basePath, filePath), 'utf8');
    // Replace import { useTranslation } from '@/lib/i18n' with from '@/components/providers/I18nProvider'
    content = content.replace(/import\s*\{\s*[^}]*useTranslation[^}]*\}\s*from\s*['"]@\/lib\/i18n['"]/g, "import { useTranslation } from '@/components/providers/I18nProvider'");
    fs.writeFileSync(path.join(basePath, filePath), content, 'utf8');
  }
}

fixImports([
  'src/app/[locale]/(auth)/signup/page.tsx',
  'src/app/[locale]/(auth)/signup/professional/page.tsx',
  'src/components/feed/FeedFilterBar.tsx',
  'src/components/landing/AnimatedCategoryGrid.tsx',
  'src/components/landing/AnimatedHero.tsx'
]);

function fixMissingT(filePath, componentName) {
  const fullPath = path.join(basePath, filePath);
  let content = fs.readFileSync(fullPath, 'utf8');
  
  if (!content.includes('import { useTranslation }')) {
    const lastImport = content.lastIndexOf('import ');
    const endLastImport = content.indexOf('\n', lastImport);
    content = content.slice(0, endLastImport + 1) + "import { useTranslation } from '@/components/providers/I18nProvider'\n" + content.slice(endLastImport + 1);
  }
  
  // Find the component signature and insert const { t } = useTranslation()
  const regex = new RegExp(`(export\\s+default\\s+function\\s+${componentName}\\s*\\([^)]*\\)\\s*\\{|export\\s+function\\s+${componentName}\\s*\\([^)]*\\)\\s*\\{)`);
  if (!content.includes('const { t } = useTranslation()')) {
    content = content.replace(regex, `$1\n  const { t } = useTranslation()`);
  }
  
  fs.writeFileSync(fullPath, content, 'utf8');
}

fixMissingT('src/app/[locale]/search/page.tsx', 'SearchRedirect');
fixMissingT('src/app/[locale]/(shared)/settings/page.tsx', 'SettingsPage');
// ChatBox already has const { t } = useTranslation() from previous script? Wait, maybe it missed it.
fixMissingT('src/components/chat/ChatBox.tsx', 'ChatBox');

function fixWithdrawButton() {
  const fullPath = path.join(basePath, 'src/components/shared/WithdrawProposalButton.tsx');
  let content = fs.readFileSync(fullPath, 'utf8');
  
  // Remove duplicate import
  const imports = content.match(/import { useTranslation } from '@\/components\/providers\/I18nProvider'/g);
  if (imports && imports.length > 1) {
    content = content.replace("import { useTranslation } from '@/components/providers/I18nProvider'\n", "");
  }
  
  // Ensure const { t }
  if (!content.includes('const { t } = useTranslation()')) {
    content = content.replace(/(export function WithdrawProposalButton\([^)]*\) \{)/, `$1\n  const { t } = useTranslation()`);
  }
  
  fs.writeFileSync(fullPath, content, 'utf8');
}
fixWithdrawButton();

console.log('Fixed typescript errors');
