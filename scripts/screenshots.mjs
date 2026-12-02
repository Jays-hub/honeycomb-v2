// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// Captures the screenshot history for the UX Report with the installed Chrome.
//
//   node scripts/screenshots.mjs v1 https://jays-hub.github.io/honeycomb-v1/
//   node scripts/screenshots.mjs v2 http://localhost:4173/
//
// Each run writes PNGs and an index.md to docs/screenshots/<version>-<before|after>/.
// Shot names match between versions where the screen is the same, so before and after pair up.
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const [version, base] = process.argv.slice(2)
if (!['v1', 'v2'].includes(version) || !base) {
  console.error('Usage: node scripts/screenshots.mjs <v1|v2> <base url>')
  process.exit(1)
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const folder = `${version}-${version === 'v1' ? 'before' : 'after'}`
const out = join(root, 'docs', 'screenshots', folder)
const { steps } = await import(`./shots-${version}.mjs`)

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const index = []

async function session({ phone = false } = {}) {
  const context = await browser.newContext(
    phone
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 },
  )
  const page = await context.newPage()
  const url = base.endsWith('/') ? base : `${base}/`
  const go = async (hash) => {
    await page.goto(`${url}#${hash}`)
    await page.waitForLoadState('networkidle')
  }
  const shot = async (name, caption, { full = true } = {}) => {
    // Park the pointer so no button shows its hover color in the picture.
    await page.mouse.move(1, 1)
    await page.waitForTimeout(150)
    await page.screenshot({ path: join(out, `${name}.png`), fullPage: full })
    index.push({ name, caption, phone })
    console.log(`  ${name}`)
  }
  return { page, go, shot, close: () => context.close() }
}

try {
  for (const [title, run, options] of steps) {
    console.log(title)
    const s = await session(options)
    await run(s)
    await s.close()
  }
} finally {
  await browser.close()
}

const lines = [
  `# ${version.toUpperCase()} ${version === 'v1' ? 'before' : 'after'} screenshots`,
  '',
  `Captured ${new Date().toLocaleDateString('en-CA')} from ${base} by \`scripts/screenshots.mjs\`.`,
  'Laptop shots are 1280 px wide and phone shots 390 px, both at 2x. All data is fictional.',
  '',
  '| File | Shows |',
  '|---|---|',
  ...index.map(({ name, caption, phone }) => `| [${name}.png](${name}.png) | ${phone ? '(Phone) ' : ''}${caption} |`),
  '',
]
await writeFile(join(out, 'index.md'), lines.join('\n'))
console.log(`Wrote ${index.length} screenshots to docs/screenshots/${folder}/`)
