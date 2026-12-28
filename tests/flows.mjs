// This suite runs only against local Auth and Firestore emulators.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8288')
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9299')
process.env.VITE_USE_EMULATOR = 'yes'
const endpoint = 'http://127.0.0.1:8288/v1/projects/demo-ones-dive/databases/(default)/documents/'
const password = crypto.randomUUID()
async function register(email) {
  const response = await fetch(
    'http://127.0.0.1:9299/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  )
  assert(response.ok)
  return response.json()
}
const admin = await register('admin@example.org'),
  guest = await register('member@example.org')
const seed = await fetch(endpoint + 'admins/' + admin.localId, {
  method: 'PATCH',
  headers: { authorization: 'Bearer owner', 'Content-Type': 'application/json' },
  body: JSON.stringify({ fields: {} }),
})
assert(seed.ok)
for (const token of ['', guest.idToken]) {
  const headers = token ? { authorization: 'Bearer ' + token } : {}
  assert.equal((await fetch(endpoint + 'inquiries', { headers })).status, 403)
  assert.equal(
    (await fetch(endpoint + 'site/public', { method: 'PATCH', headers, body: '{"fields":{}}' })).status,
    403,
  )
  assert.equal(
    (
      await fetch(endpoint + 'admins/' + guest.localId, {
        method: 'PATCH',
        headers,
        body: '{"fields":{}}',
      })
    ).status,
    403,
  )
}
console.log('Access checks passed')
const server = await createServer({ server: { host: '127.0.0.1', port: 5196, strictPort: true } })
await server.listen()
const browser = await chromium.launch()
try {
  const base = 'http://127.0.0.1:5196'
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(14000)
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) console.log(e.text().slice(0, 150))
  })
  await page.route('**/*', (r) =>
    r.request().url().startsWith('http://127.0.0.1:') ? r.continue() : r.abort(),
  )
  await page.goto(base)
  const click = (label) => page.getByRole('button', { name: label, exact: true }).first().click()
  const fill = (key, value) =>
    page
      .locator('[name="' + key + '"]')
      .first()
      .fill(value)
  await click('다음 슬라이드')
  await page.getByText('투어 둘러보기').waitFor()
  await click('이전 슬라이드')
  await click('카카오톡 문의')
  await page.getByText('문의 양식 작성하기').click()
  await fill('name', '테스트')
  await fill('phone', '010-0000-0000')
  await page.selectOption('[name=interest]', '체험 다이빙')
  await page.selectOption('[name=swim]', '가능')
  await page.check('[name=consent]')
  await click('문의 보내기')
  await page.getByText('문의가 접수되었습니다.').waitFor()
  console.log('Inquiry passed')
  await page.goto(base + '/admin')
  const login = async (email) => {
    await fill('email', email)
    await fill('password', password)
    await click('로그인')
  }
  await login('member@example.org')
  await page.getByText('등록된 관리자만 접근할 수 있습니다.').waitFor()
  await click('로그아웃')
  await login('admin@example.org')
  await page.locator('summary').first().click()
  await click('처리 완료')
  await page.locator('summary').filter({ hasText: '처리 완료' }).waitFor()
  await click('과정·가격')
  await page.locator('.adminrow').first().click()
  await fill('price', '97000')
  await click('저장')
  await page.getByText('저장했습니다.').waitFor()
  await click('투어')
  await page.locator('.adminrow').first().click()
  await page.selectOption('[name=status]', '모집 중')
  await fill('capacity', '12')
  await fill('booked', '4')
  await click('저장')
  await page.getByText('저장했습니다.').waitFor()
  await click('캘린더')
  await click('+ 추가')
  await fill('title', '공개 수업')
  await click('저장')
  await page.getByText('저장했습니다.').waitFor()
  await click('로그아웃')
  console.log('Admin edit passed')
  await page.goto(base + '/calendar')
  await page.locator('.agenda').getByText('공개 수업').waitFor()
  await page.goto(base + '/tours/similan')
  await page.getByText('투어 신청하기').click()
  await page.locator('[name=tourConsent]').waitFor()
  await page.goto(base + '/courses')
  await page.getByText('97,000원', { exact: true }).waitFor()
  await click('스쿠버다이빙')
  await page.locator('a[href="/courses/rescue"]').click()
  await page.locator('a[href="/courses/efr"]').click()
  await page.getByRole('heading', { name: 'EFR 과정' }).waitFor()
  console.log('Calendar, tour, course and login tests passed')
} finally {
  await browser.close()
  await server.close()
}
