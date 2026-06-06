const fs = require('fs');
const path = require('path');

function findTurkish(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!fullPath.includes('admin') && !fullPath.includes('node_modules')) {
        findTurkish(fullPath);
      }
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      
      // Split into lines
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        // Skip comments and console.logs and t('...')
        if (line.trim().startsWith('//') || line.includes('console.')) return;
        
        // Find Turkish characters that are inside JSX text or quotes (not inside t('...'))
        // A simple check: if line has Turkish chars and doesn't match t('...')
        // We look for 'ş', 'ğ', 'ı', 'ö', 'ç', 'ü', 'Ş', 'Ğ', 'İ', 'Ö', 'Ç', 'Ü'
        if (/[şğöçüŞĞİÖÇÜ]/.test(line)) {
            // filter out lines that are just importing or variable names (rare for turkish chars)
            if (!line.includes("t('") && !line.includes('t("')) {
                console.log(`${fullPath}:${i+1}: ${line.trim()}`);
            }
        }
      });
    }
  }
}

findTurkish(path.join(process.cwd(), 'src', 'app'));
findTurkish(path.join(process.cwd(), 'src', 'components'));
