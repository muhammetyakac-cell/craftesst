const fs = require('fs');

const pathMap = {
  'approveProfessional': 'approvals',
  'rejectProfessional': 'approvals',
  'verifyProfessionalField': 'approvals',
  'updateProfessionalActiveState': 'approvals',
  'makeAdmin': 'users',
  'adjustProfessionalTokens': 'tokens',
  'getCampaignSettings': 'tokens',
  'updateCampaignSettings': 'tokens',
  'updateJobStatus': 'jobs',
  'deleteJobRequest': 'jobs',
  'deleteReview': 'reviews',
  'createCategory': 'categories',
  'updateCategory': 'categories',
  'getAdminStatsReport': 'stats',
  'calculateAndSaveStats': 'stats'
};

const updateFile = (file) => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  content = content.replace(/import\s+\{([^}]+)\}\s+from\s+['"]@\/app\/actions\/admin['"]/g, (match, importsStr) => {
    changed = true;
    const imports = importsStr.split(',').map(i => i.trim()).filter(Boolean);
    const importsByPath = {};
    imports.forEach(i => {
      const p = pathMap[i];
      if (p) {
        if (!importsByPath[p]) importsByPath[p] = [];
        importsByPath[p].push(i);
      } else {
        if (!importsByPath['unknown']) importsByPath['unknown'] = [];
        importsByPath['unknown'].push(i);
      }
    });

    return Object.entries(importsByPath).map(([p, fns]) => 
      `import { ${fns.join(', ')} } from '@/app/actions/admin/${p}'`
    ).join('\n');
  });

  if (file.endsWith('admin.test.ts')) {
    content = content.replace(/from\s+['"]\.?\/admin['"]/g, "from './admin/approvals'");
    changed = true;
  }

  if (file.endsWith('cron/route.ts')) {
    content = content.replace(/from\s+['"]@\/app\/actions\/admin['"]/g, "from '@/app/actions/admin/stats'");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
};

const filesToUpdate = [
  'src/app/[locale]/(admin)/admin/categories/page.tsx',
  'src/app/[locale]/(admin)/admin/jobs/page.tsx',
  'src/app/[locale]/(admin)/admin/layout.tsx',
  'src/app/[locale]/(admin)/admin/page.tsx',
  'src/app/[locale]/(admin)/admin/professionals/[id]/page.tsx',
  'src/app/[locale]/(admin)/admin/professionals/page.tsx',
  'src/app/[locale]/(admin)/admin/reviews/page.tsx',
  'src/app/[locale]/(admin)/admin/tokens/page.tsx',
  'src/app/actions/admin.test.ts',
  'src/app/api/cron/route.ts'
];

filesToUpdate.forEach(updateFile);

if (fs.existsSync('src/app/actions/admin.ts')) {
  fs.rmSync('src/app/actions/admin.ts');
  console.log('Deleted src/app/actions/admin.ts');
}
