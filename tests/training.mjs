// This suite runs only against local Auth, Functions and Firestore emulators.
import { today, shiftDate } from '../src/dates.js'
import { mkdirSync } from 'node:fs'
mkdirSync('tmp', { recursive: true })
import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8288')
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9299')
assert.equal(process.env.FIREBASE_STORAGE_EMULATOR_HOST, '127.0.0.1:9399')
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
const admin = await register('logadmin@example.org'),
  guest = await register('logmember@example.org')
const seed = await fetch(endpoint + 'admins/' + admin.localId, {
  method: 'PATCH',
  headers: { authorization: 'Bearer owner', 'Content-Type': 'application/json' },
  body: JSON.stringify({ fields: {} }),
})
assert(seed.ok)
import { unzipSync, strFromU8 } from 'fflate'
import { readFileSync } from 'node:fs'
const url = 'http://127.0.0.1:5101/demo-ones-dive/asia-northeast3/trainingJournal'
async function invoke(data, status = 200, token = '') {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.authorization = 'Bearer ' + token
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ data }) })
  const json = await res.json()
  assert.equal(res.status, status, JSON.stringify(json.error))
  return json.result
}
for (const token of ['', guest.idToken]) {
  for (const action of ['list', 'reply', 'delete']) await invoke({ action }, 403, token)
}
for (const token of ['', guest.idToken, admin.idToken]) {
  const headers = token ? { authorization: 'Bearer ' + token } : {}
  for (const c of ['trainingLogs', 'trainingPrivate', 'trainingQuotas']) {
    assert.equal((await fetch(endpoint + c, { headers })).status, 403)
  }
}
console.log('Direct access and staff permissions verified')
const credentials = { name: '김시연', password: crypto.randomUUID() }
const title = '오리발 자세와 호흡 연습'
const write = {
  action: 'write',
  ...credentials,
  title,
  consent: true,
  nonce: crypto.randomUUID(),
  training: '',
  question: '',
}
await invoke(write, 400)
await invoke({ ...write, training: '연습', consent: false }, 400)
await invoke({ ...write, training: '연습', title: ' ' }, 400)
const other = { ...write, name: '이수영', title: '첫 수업 준비물 질문', question: '다른 학생의 기록' }
const saved = await invoke(other)
assert.equal((await invoke(other)).id, saved.id)
const yesterday = shiftDate(today(), -1)
// Legacy documents have no public title, and retain the original student/day password salt.
const owner = { authorization: 'Bearer owner', 'Content-Type': 'application/json' }
const secret = await (await fetch(endpoint + 'trainingPrivate/config', { headers: owner })).json()
const { createHash, scryptSync } = await import('node:crypto')
const salt = createHash('sha256')
  .update(JSON.stringify([secret.fields.salt.stringValue, 'v1', credentials.name, yesterday]))
  .digest('hex')
const access = scryptSync(credentials.password, salt, 32, {
  N: 32768,
  r: 8,
  p: 3,
  maxmem: 64 * 1024 * 1024,
}).toString('hex')
const legacy = 'e'.repeat(64)
const oldFields = {
  name: { stringValue: credentials.name },
  date: { stringValue: yesterday },
  training: { stringValue: '' },
  question: { stringValue: '=2+3' },
  reply: { stringValue: '' },
  version: { integerValue: '1' },
  created: { integerValue: String(Date.now() - 86400000) },
  replied: { nullValue: null },
  access: { stringValue: access },
}
assert(
  (
    await fetch(endpoint + 'trainingLogs/' + legacy, {
      method: 'PATCH',
      headers: owner,
      body: JSON.stringify({ fields: oldFields }),
    })
  ).ok,
)
const initial = await invoke({ action: 'board' })
assert.equal(initial.posts.length, 1)
assert.equal(initial.posts[0].author, '이**')
assert.deepEqual(Object.keys(initial.posts[0]).sort(), ['answered', 'author', 'date', 'id', 'title'])
assert(!(await invoke({ action: 'board', name: '김' })).posts.length)
const oldPosts = await invoke({ action: 'board', name: credentials.name })
assert.equal(oldPosts.posts[0].id, legacy)
assert(!JSON.stringify(oldPosts).includes('=2+3'))
assert.equal(
  (await invoke({ action: 'read', id: legacy, password: credentials.password })).record.question,
  '=2+3',
)
const server = await createServer({ server: { host: '127.0.0.1', port: 5197, strictPort: true } })
await server.listen()
const browser = await chromium.launch()
try {
  const base = 'http://127.0.0.1:5197'
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(18000)
  const issues = []
  page.on('pageerror', (e) => {
    console.error(e.message)
    issues.push(e.message)
  })
  await page.route('**/*', (r) =>
    r.request().url().startsWith('http://127.0.0.1:') ? r.continue() : r.abort(),
  )
  const click = (label) => page.getByRole('button', { name: label, exact: true }).first().click()
  const fill = (name, value) =>
    page
      .locator('[name="' + name + '"]')
      .first()
      .fill(value)
  const shot = async (name, fullPage = false) => {
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      name + ' has overflow',
    )
    await page.screenshot({ path: 'tmp/' + name + '.png', fullPage })
  }
  const boardRows = page.locator('.board-post')
  const unlock = async (wrong = false) => {
    await boardRows.filter({ hasText: title }).click()
    await page.locator('.journal-unlock').waitFor()
    assert.equal(await page.locator('dialog input').count(), 1)
    if (wrong) {
      await shot('journalPassword')
      await fill('password', 'wrong-password')
      await click('확인')
      await page
        .locator('.log-form .error')
        .getByText(/일치하지/)
        .waitFor()
      assert.equal(await page.locator('.log-record').count(), 0)
    }
    await fill('password', credentials.password)
    await click('확인')
    await page.locator('.coach-message').waitFor()
    assert.equal(await page.locator('.log-record').count(), 1)
  }
  await page.goto(base + '/training')
  await boardRows.first().waitFor()
  assert.equal(await page.locator('.journal-shortcut').innerText(), '훈련일지')
  assert.equal(await page.locator('.journal-mobile').textContent(), '훈련일지')
  assert(!(await page.locator('body').innerText()).includes(other.question))
  await click('글쓰기')
  await page.locator('dialog[open] .log-form').waitFor()
  assert.equal(await page.locator('dialog input[type=date]').count(), 0)
  await shot('journalWrite')
  await fill('title', title)
  for (const [k, v] of Object.entries(credentials)) await fill(k, v)
  await fill('repeat', credentials.password)
  await fill('training', '자세 연습 20분')
  await fill('question', '다음 수업 준비물은 무엇인가요?')
  await page.check('[name=consent]')
  await click('등록하기')
  await page.getByText('훈련일지를 등록했습니다.').waitFor()
  await boardRows.nth(1).waitFor()
  assert((await boardRows.first().innerText()).includes(title))
  assert(!(await page.locator('body').innerText()).includes(credentials.name))
  await shot('journalBoardMobile')
  await fill('authorSearch', credentials.name)
  await click('검색')
  await boardRows.filter({ hasText: yesterday.replaceAll('-', '.') }).waitFor()
  assert.equal(await boardRows.count(), 2)
  assert(!(await page.locator('body').innerText()).includes(other.title))
  await unlock(true)
  await page.locator('.log-record .reply-state').getByText('답변 대기').waitFor()
  await click('닫기')
  await click('전체 목록')
  await boardRows.filter({ hasText: other.title }).waitFor()
  const list = await invoke({ action: 'list' }, 200, admin.idToken)
  assert.equal(list.records.length, 3)
  assert(!JSON.stringify(list).includes('access'))
  const current = list.records.find((r) => r.training.includes('자세 연습'))
  assert.equal(current.title, title)
  assert.equal(current.date, today())
  const read = { action: 'read', id: current.id, password: credentials.password }
  const result = await invoke(read)
  assert(!('access' in result.record || 'id' in result.record))
  assert.equal(result.record.title, title)
  console.log('Public titles, old logs, writing, exact search and password check passed')
  await page.setViewportSize({ width: 1440, height: 930 })
  await shot('journalBoard')
  await click('글쓰기')
  await shot('journalWriteDesktop')
  await click('취소')
  await page.goto(base + '/admin')
  await fill('email', 'logadmin@example.org')
  await fill('password', password)
  await click('로그인')
  await page.locator('.nav-items').getByRole('button', { name: '훈련일지', exact: true }).click()
  const rows = page.locator('button.log-row')
  await rows.nth(2).waitFor()
  await shot('trainingDesk')
  await fill('studentSearch', credentials.name)
  assert.equal(await rows.count(), 2)
  await fill('from', today())
  assert.equal(await rows.count(), 1)
  await rows.first().click()
  await fill('reply', '수영복과 수건을 챙겨 주세요.')
  await shot('trainingReview')
  await click('답글 등록')
  await page.getByText('답글을 저장했습니다.').waitFor()
  await invoke({ action: 'delete', id: current.id, version: current.version }, 400, admin.idToken)
  const reply = '수영복, 수건과 세면도구를 챙겨 주세요.'
  await rows.first().click()
  await fill('reply', reply)
  await click('답글 수정')
  await page.getByText('답글을 저장했습니다.').waitFor()
  await fill('from', '')
  await page.selectOption('[name=status]', '답변 완료')
  assert.equal(await rows.count(), 1)
  await page.selectOption('[name=status]', '전체')
  await fill('to', yesterday)
  assert.equal(await rows.count(), 1)
  await fill('to', '')
  assert.equal(await rows.count(), 2)
  const download = page.waitForEvent('download')
  await click('엑셀 다운로드')
  const file = await download
  assert(file.suggestedFilename().endsWith('.xlsx'))
  await file.saveAs('tmp/training.xlsx')
  const extracted = unzipSync(readFileSync('tmp/training.xlsx'))
  const sheet = strFromU8(extracted['xl/worksheets/sheet1.xml'])
  const xml =
    sheet + (extracted['xl/sharedStrings.xml'] ? strFromU8(extracted['xl/sharedStrings.xml']) : '')
  assert(xml.includes('autoFilter') && !xml.includes('<f>'))
  for (const t of ['강사 답글', title, credentials.name, '=2+3', '자세 연습 20분', reply])
    assert(xml.includes(t), t)
  for (const t of ['이수영', '다른 학생의 기록', credentials.password, current.id, 'access'])
    assert(!xml.includes(t))
  assert(sheet.includes(String(Date.parse(today()) / 86400000 + 25569)))
  console.log('Filtering, reply edits, concurrent updates and Excel file verified')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobileDesk', true)
  await page.goto(base + '/training')
  await unlock()
  assert.equal(await page.locator('.coach-message p').textContent(), reply)
  await shot('trainingReply', true)
  await page.goto(base + '/admin')
  await page.setViewportSize({ width: 1440, height: 930 })
  await page.locator('.nav-items').getByRole('button', { name: '훈련일지', exact: true }).click()
  await rows.filter({ hasText: '자세 연습' }).click()
  page.once('dialog', (d) => d.accept())
  await click('답글 삭제')
  await page.getByText('답글을 삭제했습니다.').waitFor()
  assert.equal((await invoke(read)).record.reply, '')
  await rows.filter({ hasText: '자세 연습' }).click()
  page.once('dialog', (d) => d.accept())
  await click('일지 삭제')
  await page.getByText('일지를 삭제했습니다.').waitFor()
  await invoke(read, 404)
  await click('배너 사진 변경')
  const focusedBanner = page
    .frameLocator('iframe[title="사이트 미리보기"]')
    .first()
    .locator('.banner[data-preview-focus]')
  await focusedBanner.waitFor()
  assert((await focusedBanner.getAttribute('style')).includes('glide.webp'))
  await page.getByRole('button', { name: '보관함', exact: true }).last().click()
  await page.locator('.choices img[src="/media/whale.webp"]').click()
  await page
    .frameLocator('iframe[title="사이트 미리보기"]')
    .first()
    .locator('.banner[data-preview-focus][style*="whale.webp"]')
    .waitFor()
  await shot('trainingBanner')
  await click('저장')
  await page.getByText('저장했습니다.').waitFor()
  const publicData = await (await fetch(endpoint + 'site/public')).text()
  assert(publicData.includes('whale'))
  assert(
    !publicData.includes(credentials.name) &&
      !publicData.includes(credentials.password) &&
      !publicData.includes('trainingLogs'),
  )
  await page.locator('.log-desk').waitFor()
  // Seed a full extra page in the local emulator to verify the export isn't limited to visible rows.
  const again = {
    ...write,
    nonce: crypto.randomUUID(),
    training: '같은 이름, 별도 비밀번호',
    password: crypto.randomUUID(),
  }
  const next = await invoke(again)
  await invoke({ ...read, id: next.id }, 404)
  await invoke(read, 404)
  const name = '페이지검증'
  const writes = Array.from({ length: 101 }, (_, i) => ({
    update: {
      name:
        'projects/demo-ones-dive/databases/(default)/documents/trainingLogs/' +
        (i + 1).toString(16).padStart(64, '0'),
      fields: {
        name: { stringValue: name },
        date: { stringValue: shiftDate(today(), -i) },
        title: { stringValue: '수영 훈련일지 ' + i },
        listedAt: { integerValue: String(Date.now()) },
        training: { stringValue: '연습' + i },
        created: { integerValue: String(Date.now()) },
        question: { stringValue: '' },
        reply: { stringValue: '' },
        replied: { nullValue: null },
        version: { integerValue: '1' },
      },
    },
  }))
  const batch = await fetch(endpoint.slice(0, -1) + ':commit', {
    method: 'POST',
    headers: { authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes }),
  })
  assert(batch.ok)
  await page.locator('.log-desk button.main-tool:enabled').waitFor()
  await click('새로고침')
  await page.locator('.desk-head h2 small').getByText('104', { exact: true }).waitFor()
  await fill('studentSearch', name)
  assert.equal(await rows.count(), 20)
  const allDownload = page.waitForEvent('download')
  await click('엑셀 다운로드')
  const bytes = readFileSync(await (await allDownload).path())
  const allSheet = strFromU8(unzipSync(bytes)['xl/worksheets/sheet1.xml'])
  assert(allSheet.includes('autoFilter ref="A1:I102"'))
  assert.equal((allSheet.match(/<row /g) || []).length, 102)
  console.log('101 filtered records exported across multiple server pages')
  const all = new Set()
  let after
  do {
    const pageData = await invoke({ action: 'board', name, after })
    for (const item of pageData.posts) all.add(item.id)
    after = pageData.after
  } while (after)
  assert.equal(all.size, 101)
  await page.goto(base + '/training')
  await boardRows.nth(14).waitFor()
  await click('더 보기')
  await boardRows.nth(29).waitFor()
  for (const width of [1440, 941, 720, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await shot('board' + width)
  }
  assert.deepEqual(issues, [])
  console.log('Student reply, comment removal, log deletion and banner navigation passed')
} finally {
  await browser.close()
  await server.close()
}
