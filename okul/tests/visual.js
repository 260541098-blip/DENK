'use strict'
const { chromium } = require('playwright')
const fs = require('node:fs'),
  path = require('node:path')
const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'denk-visual-'))
process.env.DATA_DIR = temp
process.env.DENK_DB = path.join(temp, 'denk.sqlite')
const app = require('../server')
const http = require('node:http').createServer(app.handler)
const assert = require('node:assert/strict')
async function verify() {
  const browser = await chromium.launch()
  try {
    await new Promise((r, j) => http.once('error', j).listen(0, '127.0.0.1', r))
    const url = 'http://127.0.0.1:' + http.address().port
    for (const [role, id, pass] of [
      ['teacher', 'ogretmen', 'sinif2026'],
      ['student', '1041', '1111'],
      ['parent', 'veli1041', 'veli2026'],
    ]) {
      const p = await browser.newPage()
      const errors = []
      p.on('pageerror', (err) => errors.push(err.message))
      await p.goto(url)
      if (role === 'teacher') {
        for (const width of [390, 768, 1360]) {
          await p.setViewportSize({ width, height: 850 })
          await p.screenshot({ path: '.audit/giris-' + width + '.png', fullPage: true })
          assert.equal(await p.locator('.people button').count(), 3)
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        }
      }
      const door = '#door-' + role
      if (role === 'teacher') {
        const session = p.waitForResponse(
          (response) => response.url() === url + '/api/quick-login' && response.request().method() === 'POST',
          { timeout: 5000 },
        )
        await p.locator('#people [data-role="teacher"]').click()
        assert.equal((await session).status(), 200)
      } else {
        await p.locator('#people [data-role="' + role + '"]').click()
        await p.waitForSelector(door + ' [data-quick-id="' + id + '"]')
        await p.screenshot({ path: '.audit/form-' + role + '.png', fullPage: true })
        const session = p.waitForResponse(
          (response) => response.url() === url + '/api/quick-login' && response.request().method() === 'POST',
          { timeout: 5000 },
        )
        await p.locator(door + ' [data-quick-id="' + id + '"]').click()
        assert.equal((await session).status(), 200)
      }
      await p.waitForSelector('#logout')
      await p.waitForSelector(
        { teacher: '#sinif-box table', student: '#stage h2', parent: '#kids .kid' }[role],
        { state: 'attached' },
      )
      for (const [width, height] of [
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1360, 768],
      ]) {
        await p.setViewportSize({ width, height })
        await p.screenshot({ path: '.audit/' + role + '-' + width + '.png', fullPage: true })
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          role + ' ' + width,
        )
      }
      await p.goto(url + '/ders/')
      await p.waitForSelector('body[data-role="' + role + '"]')
      await p.click('[data-do=panel]')
      await p.waitForSelector('#logout')
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await browser.close()
  }
}
verify()
  .catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
  .finally(() => {
    http.close()
    app.close()
    fs.rmSync(temp, { recursive: true, force: true })
  })
