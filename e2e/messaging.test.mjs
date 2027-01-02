import assert from 'node:assert/strict'
import test from 'node:test'
import http from 'node:http'
import path from 'node:path'
import puppeteer from 'puppeteer'

for (const browserName of ['chrome', 'firefox']) {
  test(`messaging in ${browserName}`, { timeout: 60000 }, async (t) => {
    const server = http.createServer((_, res) => res.end('<html></html>'))
    await new Promise((r) => server.listen(0, r))
    t.after(() => server.close())

    const browser = await puppeteer.launch({
      browser: browserName,
      enableExtensions: true,
      pipe: browserName === 'chrome',
      // optional local override, e.g. for an older macOS
      executablePath: browserName === 'chrome' ? process.env.CHROME_PATH : undefined,
    })
    t.after(() => browser.close())
    await browser.installExtension(path.resolve('test-extension'))

    const page = await browser.newPage()
    await page.goto(`http://localhost:${server.address().port}`)
    await page.waitForSelector('html[data-e2e]', { timeout: 15000 })
    assert.equal(await page.$eval('html', (el) => el.dataset.e2e), 'passed')
  })
}
