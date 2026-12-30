const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { onDocumentCreated } = require('firebase-functions/v2/firestore')
const { defineSecret, defineString } = require('firebase-functions/params')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore, FieldPath } = require('firebase-admin/firestore')
const { randomBytes, scrypt, createHash, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')

initializeApp()
const db = getFirestore()
const logs = db.collection('trainingLogs')
const derive = promisify(scrypt)
const digest = (...values) => createHash('sha256').update(JSON.stringify(values)).digest('hex')
const bad = () => {
  throw new HttpsError('invalid-argument', '입력한 내용을 확인해 주세요.')
}
const clean = (value, max) => {
  if (
    typeof value !== 'string' ||
    value.length > max ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)
  )
    bad()
  return value.trim()
}
const validId = (id) => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id)

// Only the server can access these collections. No password, hash or quota data is returned.
let secret
async function siteSecret() {
  if (secret) return secret
  const ref = db.doc('trainingPrivate/config')
  secret = await db.runTransaction(async (tx) => {
    const doc = await tx.get(ref)
    if (doc.exists) return doc.get('salt')
    const salt = randomBytes(32).toString('hex')
    tx.create(ref, { salt })
    return salt
  })
  return secret
}

async function checkRate(salt, action, ip, name, date) {
  // Fixed-size buckets keep a distributed guessing limit without persisting an address or a name.
  const window = Math.floor(Date.now() / 600000)
  const quotas = [
    ['source', digest(salt, 'ip', ip), action === 'board' ? 240 : action === 'write' ? 18 : 45],
    ...(action === 'board'
      ? []
      : [['entry', digest(salt, 'student', name, date), action === 'write' ? 12 : 15]]),
  ]
  const refs = quotas.map(([scope, key]) =>
    db.collection('trainingQuotas').doc(action + '-' + scope + '-' + key.slice(0, 5)),
  )
  await db.runTransaction(async (tx) => {
    const current = await tx.getAll(...refs)
    const counts = current.map((doc) => (doc.get('window') === window ? doc.get('count') : 0))
    if (counts.some((count, i) => count >= quotas[i][2]))
      throw new HttpsError('resource-exhausted', '요청이 많습니다. 잠시 후 다시 시도해 주세요.')
    refs.forEach((ref, i) => tx.set(ref, { window, count: counts[i] + 1 }))
  })
}

function visible(doc, admin = false) {
  const { name, date, training, question, created, reply, replied } = doc.data()
  return {
    title: titleFor(doc),
    name,
    date,
    training,
    question,
    created,
    reply,
    replied,
    ...(admin ? { id: doc.id, version: doc.get('version') } : {}),
  }
}

const studentName = (value) => {
  const name = clean(value, 40).normalize('NFC')
  if (/[\t\n\r]/.test(name)) bad()
  return name
}
const titleFor = (doc) => doc.get('title') || doc.get('date').replaceAll('-', '.') + ' 훈련일지'
const trainingDay = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) bad()
  const day = new Date(value + 'T00:00:00Z')
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== value) bad()
  if (value < '2000-01-01' || value > dayInKorea(Date.now())) bad()
  return value
}
const dayInKorea = (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 10)

async function board(request) {
  const { name = '', after } = request.data
  const search = studentName(name)
  if (after !== undefined && !validId(after)) bad()
  const salt = await siteSecret()
  await checkRate(salt, 'board', request.rawRequest.ip || 'unknown', search)
  // Documents written before titles were public don't have listedAt. Include them
  // only for an exact author search, with a generic title and no body excerpts.
  const sortKey = search ? 'created' : 'listedAt'
  let query = search ? logs.where('name', '==', search) : logs
  query = query.orderBy(sortKey, 'desc').orderBy(FieldPath.documentId(), 'desc')
  if (after) {
    const cursor = await logs.doc(after).get()
    if (!cursor.exists || !cursor.get(sortKey) || (search && cursor.get('name') !== search))
      throw new HttpsError('failed-precondition', '목록을 다시 불러와 주세요.')
    query = query.startAfter(cursor)
  }
  const size = 15
  const snapshot = await query
    .select('title', 'name', 'date', 'created', 'replied')
    .limit(size + 1)
    .get()
  const posts = snapshot.docs.slice(0, size).map((doc) => {
    const name = Array.from(doc.get('name'))
    return {
      id: doc.id,
      title: titleFor(doc),
      author: name.length > 1 ? name[0] + '**' : '**',
      date: dayInKorea(doc.get('created')),
      answered: !!doc.get('replied'),
    }
  })
  return { posts, after: snapshot.size > size ? posts.at(-1).id : null }
}

async function passwordHash(password, salt) {
  return derive(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}

async function student(request) {
  const { action, password, consent, nonce } = request.data
  if (typeof password !== 'string' || password.trim().length < 8 || password.length > 128) bad()
  const ip = request.rawRequest.ip || 'unknown'
  if (action === 'write') {
    const name = studentName(request.data.name)
    const title = clean(request.data.title, 80)
    const training = clean(request.data.training, 4000)
    const question = clean(request.data.question, 4000)
    if (
      !name ||
      !title ||
      /[\t\n\r]/.test(title) ||
      !(training || question) ||
      consent !== true ||
      typeof nonce !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(nonce)
    )
      bad()
    const date = trainingDay(request.data.date)
    const created = Date.now()
    const salt = await siteSecret()
    await checkRate(salt, action, ip, name, dayInKorea(created))
    const ref = logs.doc(digest(salt, 'post', nonce))
    const access = (await passwordHash(password, digest(salt, 'v2', ref.id))).toString('hex')
    await db.runTransaction(async (tx) => {
      const existing = await tx.get(ref)
      if (existing.exists) {
        if (
          existing.get('training') !== training ||
          existing.get('question') !== question ||
          existing.get('name') !== name ||
          existing.get('date') !== date ||
          existing.get('title') !== title ||
          existing.get('access') !== access
        )
          throw new HttpsError('already-exists', '이미 등록된 글입니다. 목록을 확인해 주세요.')
        return
      }
      tx.create(ref, {
        title,
        name,
        date,
        training,
        question,
        access,
        created,
        listedAt: created,
        consent: true,
        reply: '',
        replied: null,
        version: 1,
      })
    })
    return { saved: true, id: ref.id }
  }

  const { id } = request.data
  if (!validId(id)) bad()
  const salt = await siteSecret()
  await checkRate(salt, action, ip, id)
  const doc = await logs.doc(id).get()
  const unavailable = () => new HttpsError('not-found', '비밀번호가 일치하지 않거나 삭제된 글입니다.')
  if (!doc.exists) throw unavailable()
  // Read legacy entries with the original salt, while unlocking only this document.
  const key = doc.get('listedAt')
    ? digest(salt, 'v2', id)
    : digest(salt, 'v1', doc.get('name'), doc.get('date'))
  const actual = await passwordHash(password, key)
  const expected = Buffer.from(doc.get('access') || '', 'hex')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw unavailable()
  return { record: visible(doc) }
}

async function staff(request) {
  const { auth, data } = request
  if (
    !auth ||
    auth.token.firebase?.sign_in_provider !== 'password' ||
    !(await db.collection('admins').doc(auth.uid).get()).exists
  )
    throw new HttpsError('permission-denied', '관리자만 이용할 수 있습니다.')

  if (data.action === 'list') {
    const size = 100
    let query = logs.orderBy(FieldPath.documentId())
    if (data.after !== undefined) {
      if (!validId(data.after)) bad()
      query = query.startAfter(data.after)
    }
    const snapshot = await query.limit(size + 1).get()
    const records = snapshot.docs.slice(0, size).map((doc) => visible(doc, true))
    return { records, after: snapshot.size > size ? records.at(-1).id : null }
  }
  if (!validId(data.id) || !Number.isSafeInteger(data.version)) bad()
  const ref = logs.doc(data.id)
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref)
    if (!doc.exists || doc.get('version') !== data.version)
      throw new HttpsError(
        'failed-precondition',
        '다른 관리자가 변경했습니다. 목록을 새로고침해 주세요.',
      )
    if (data.action === 'delete') {
      tx.delete(ref)
      return { deleted: true }
    }
    const reply = clean(data.reply, 4000)
    const change = { reply, replied: reply ? Date.now() : null, version: data.version + 1 }
    tx.update(ref, change)
    return { record: { ...visible(doc, true), ...change } }
  })
}

exports.trainingJournal = onCall(
  {
    region: 'asia-northeast3',
    memory: '512MiB',
    minInstances: 0,
    maxInstances: 3,
    concurrency: 3,
    timeoutSeconds: 40,
    invoker: 'public',
  },
  async (request) => {
    const action = request.data?.action
    if (action === 'board') return board(request)
    if (action === 'write' || action === 'read') return student(request)
    if (['list', 'reply', 'delete'].includes(action)) return staff(request)
    bad()
  },
)

const mailPassword = defineSecret('GMAIL_APP_PASSWORD')
const mailFrom = defineString('INQUIRY_MAIL_FROM')
const mailTo = defineString('INQUIRY_MAIL_TO')
const pushTopic = defineString('INQUIRY_PUSH_TOPIC')

// Contact details stay in Firestore so that the 30-day deletion covers them.
function inquiryMail(d) {
  const line = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
  return {
    subject: '[원스 다이브] 새 상담문의 - ' + line(d.interest),
    text: [
      '홈페이지에 새 상담문의가 들어왔습니다.',
      '',
      '관심 과정: ' + line(d.interest),
      '희망 날짜: ' + (line(d.date) || '미정'),
      '인원: ' + line(d.people) + '명',
      '수영: ' + line(d.swim),
      '',
      '이름과 연락처는 관리자 화면에서 확인하세요.',
      'https://onemonth1212.vercel.app/admin',
    ].join('\n'),
  }
}

async function attempts(send) {
  // Two more attempts cover a brief outage. A rejected login won't recover.
  for (let n = 1; ; n++) {
    try {
      return await send()
    } catch (error) {
      if (n === 3 || error.code === 'EAUTH') throw error
      await new Promise((resolve) => setTimeout(resolve, n * 3000))
    }
  }
}

// ntfy is a third party, so the push never carries a name or a phone number.
async function push(d) {
  const response = await fetch('https://ntfy.sh', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      topic: pushTopic.value(),
      title: '새 상담문의가 들어왔습니다',
      message: String(d.interest || '').slice(0, 100) + ' · 눌러서 관리자 화면 열기',
      click: 'https://onemonth1212.vercel.app/admin',
      priority: 4,
      tags: ['diving_mask'],
    }),
  })
  if (!response.ok) throw Error('push ' + response.status)
}

exports.inquiryAlert = onDocumentCreated(
  {
    document: 'inquiries/{id}',
    region: 'asia-northeast3',
    memory: '256MiB',
    maxInstances: 1,
    timeoutSeconds: 60,
    secrets: [mailPassword],
  },
  async (event) => {
    if (!event.data) return
    const transport = require('nodemailer').createTransport({
      service: 'gmail',
      auth: { user: mailFrom.value(), pass: mailPassword.value().replace(/\s/g, '') },
    })
    const mail = {
      from: { name: '원스 다이브 홈페이지', address: mailFrom.value() },
      to: mailTo.value(),
      messageId: '<inquiry-' + event.params.id + '@onemonth1212.vercel.app>',
      ...inquiryMail(event.data.data()),
    }
    const results = await Promise.allSettled([
      attempts(() => transport.sendMail(mail)),
      attempts(() => push(event.data.data())),
    ])
    results.forEach(({ status, reason }, i) =>
      console.log(i ? 'push' : 'mail', status, reason?.code || reason?.message || ''),
    )
  },
)
