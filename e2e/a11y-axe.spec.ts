import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const PAGES_TO_AUDIT = [
  { name: 'Landing (TR)', url: '/tr' },
  { name: 'Landing (NL)', url: '/nl' },
  { name: 'Landing (FR)', url: '/fr' },
  { name: 'Login', url: '/tr/login' },
  { name: 'Customer Signup', url: '/tr/signup' },
  { name: 'Pro Signup Step 1', url: '/tr/signup/professional' },
]

for (const page of PAGES_TO_AUDIT) {
  test(`[a11y] ${page.name} - WCAG 2.2 AA violations`, async ({ page: pw }) => {
    await pw.goto(page.url)

    // Wait for the page to be somewhat loaded
    await pw.waitForLoadState('networkidle')

    const accessibilityScanResults = await new AxeBuilder({ page: pw })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()

    if (accessibilityScanResults.violations.length > 0) {
      console.error(`A11y violations on ${page.name}:`)
      for (const v of accessibilityScanResults.violations) {
        console.error(`  [${v.impact}] ${v.id}: ${v.help}`)
        for (const node of v.nodes.slice(0, 3)) {
          console.error(`    -> ${node.target.join(' ')}`)
          console.error(`      ${node.failureSummary?.split('\n').join(' / ')}`)
        }
      }
    }

    expect(accessibilityScanResults.violations, `A11y violations on ${page.url}`).toEqual([])
  })
}
