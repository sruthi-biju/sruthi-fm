// Browser smoke test: screenshots, overflow, console errors and key flows.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/check.mjs [--shots]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome'
const SHOTS = process.argv.includes('--shots')
const ROUTES = ['/', '/work', '/tech', '/tech/humanoid-robot', '/tech/daetal', '/tech/career-atlas', '/tech/hintboxd', '/branding', '/branding/xed7', '/branding/arc-story-design', '/branding/siva-robotics', '/branding/bytenora', '/side-quests', '/side-quests/sonderfolk', '/side-quests/dead-air', '/side-quests/pixel-garden', '/about', '/about/walk', '/contact', '/nope', '/?ask=1']
const SIZES = [[1440, 900], [768, 1024], [390, 844], [320, 568], [844, 390]]
const results = []
const fail = (m) => { results.push('FAIL ' + m); console.log('FAIL', m) }
const pass = (m) => { results.push('ok   ' + m); console.log('ok  ', m) }

fs.mkdirSync('e2e/shots', { recursive: true })
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })

for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  for (const r of ROUTES) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    await page.waitForTimeout(r.includes('dead-air') ? 900 : 300)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (over > 0) fail(`${w}x${h} ${r} horizontal overflow ${over}px`)
    if (SHOTS) await page.screenshot({ path: `e2e/shots/${w}x${h}${r.replace(/[/?=]/g, '_') || '_home'}.png` })
  }
  if (errors.length) fail(`${w}x${h} console errors: ${[...new Set(errors)].join(' | ')}`)
  else pass(`${w}x${h} all routes load without console errors`)
  await ctx.close()
}

// Train mid-crossing
{
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const pg = await c.newPage()
  await pg.goto(BASE + '/', { waitUntil: 'networkidle' })
  await pg.waitForTimeout(5500)
  if (SHOTS) await pg.screenshot({ path: 'e2e/shots/train.png' })
  await c.close()
}
// Flows at desktop
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
// two clicks from home to a case
await page.getByRole('link', { name: '01 Tech' }).first().click()
await page.waitForURL('**/tech')
await page.getByRole('link', { name: 'Humanoid Robot', exact: true }).first().click()
await page.waitForURL('**/tech/humanoid-robot')
await page.waitForTimeout(400)
;(await page.title()).includes('Humanoid') ? pass('home → Tech → robot case in two clicks, distinct title') : fail('case title')
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.getByRole('link', { name: '02 Branding' }).first().click()
await page.waitForURL('**/branding')
await page.getByRole('link', { name: /^xed7 \+$/i }).click()
await page.waitForURL('**/branding/xed7')
pass('home → Branding → xed7 in two clicks')
// tuner keyboard
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.getByRole('slider').focus()
await page.keyboard.press('ArrowRight')
await page.keyboard.press('ArrowRight')
await page.keyboard.press('Enter')
await page.waitForURL('**/branding')
pass('tuner: arrows + Enter tune to Branding')
// work search in URL, back restores
await page.goto(BASE + '/work', { waitUntil: 'networkidle' })
await page.getByRole('searchbox').fill('pension')
await page.waitForFunction(() => location.search.includes('q=pension'))
await page.getByRole('radio', { name: 'Branding' }).check()
await page.waitForFunction(() => location.search.includes('category=branding'))
const zero = await page.getByText('Off frequency').count()
zero ? pass('zero results message shows') : fail('zero results message')
await page.getByRole('button', { name: 'Clear filters' }).first().click()
await page.waitForFunction(() => !location.search.includes('q='))
await page.getByRole('searchbox').fill('identity')
await page.waitForTimeout(100)
await page.getByRole('link', { name: 'Arc Story Design' }).click()
await page.waitForURL('**/branding/arc-story-design')
await page.goBack()
await page.waitForFunction(() => location.search.includes('q=identity'))
await page.waitForTimeout(300)
;(await page.getByRole('searchbox').inputValue()) === 'identity' ? pass('query survives Back') : fail('query lost on Back')
// ask drawer preserves params and returns focus
await page.goto(BASE + '/work?category=tech', { waitUntil: 'networkidle' })
await page.getByRole('banner').getByRole('button', { name: 'Ask Mini Sruthi' }).click()
await page.waitForFunction(() => location.search.includes('ask=1'))
await page.getByRole('dialog').waitFor()
await page.getByRole('button', { name: 'Which project features a fox tailor?' }).click()
await page.getByText('a fox tailor for larger streetwear graphics').waitFor()
pass('Mini Sruthi answers a suggested question locally')
await page.keyboard.press('Escape')
await page.waitForFunction(() => !location.search.includes('ask') && location.search.includes('category=tech'))
await page.waitForTimeout(200)
const focused = await page.evaluate(() => document.activeElement?.textContent ?? '')
focused.includes('Ask Mini Sruthi') ? pass('Close removes only ask param and returns focus') : fail('focus return: ' + focused)
// gacha machine
await page.goto(BASE + '/side-quests', { waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Drop the claw' }).focus()
await page.keyboard.press('Enter')
await page.waitForFunction(() => /You won|came up empty|slipped/.test(document.querySelector('[role=status]')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {})
const won = await page.locator('[role=status]').innerText()
;/You won|came up empty|slipped/.test(won) ? pass('Claw drops by keyboard and reports the result') : fail('claw: ' + won)
// pixel garden
await page.goto(BASE + '/side-quests/pixel-garden', { waitUntil: 'networkidle' })
await page.getByRole('radio', { name: 'Storm' }).check()
await page.waitForTimeout(4000)
const lbl = await page.locator('canvas').first().getAttribute('aria-label')
const m = lbl.match(/with (\d+) of (\d+) leaves/)
m && +m[1] < +m[2] ? pass('Storm strips leaves in the pixel garden') : fail('garden: ' + lbl)
// game
await page.goto(BASE + '/side-quests/dead-air', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.getByRole('button', { name: 'Scan' }).focus()
await page.keyboard.press('Space') // activates the button (a scan), must not double-scan
for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight')
await page.waitForTimeout(1200)
await page.locator('body').click({ position: { x: 5, y: 300 } })
await page.keyboard.press('s')
await page.getByText('1 / 3 signals').waitFor()
pass('game: arrows + S restore first signal')
for (let i = 0; i < 2; i++) { await page.getByRole('button', { name: 'Move to next signal' }).click(); await page.waitForTimeout(800); await page.getByRole('button', { name: 'Scan' }).click() }
await page.getByText('Sruthi FM is back ON AIR').waitFor()
pass('game: completion shows ON AIR with Back to studio and Replay')
await page.getByRole('button', { name: 'Replay' }).click()
await page.getByText('0 / 3 signals').waitFor()
pass('game: replay resets')
await page.keyboard.press('Escape')
await page.waitForURL('**/side-quests')
pass('game: Escape exits')
// game keys don't leak into forms
await page.goto(BASE + '/contact', { waitUntil: 'networkidle' })
await page.getByLabel('Name').fill('a s d')
;(await page.getByLabel('Name').inputValue()) === 'a s d' ? pass('typing in forms unaffected') : fail('form typing')
await browser.close()
fs.writeFileSync('e2e/last-run.txt', results.join('\n') + '\n')
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0)
