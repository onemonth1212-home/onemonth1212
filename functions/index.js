const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore, FieldPath } = require('firebase-admin/firestore')
const { randomBytes, scrypt, createHash } = require('node:crypto')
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
    ['source', digest(salt, 'ip', ip), action === 'write' ? 18 : 45],
    ['entry', digest(salt, 'student', name, date), action === 'write' ? 12 : 15],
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

async function student(request) {
  const { action, password, date, consent, nonce } = request.data
  const name = clean(request.data.name, 40).normalize('NFC')
  if (
    !name ||
    /[\t\n\r]/.test(name) ||
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < '1900-01-01' ||
    date > '2099-12-31' ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    typeof password !== 'string' ||
    password.trim().length < 8 ||
    password.length > 128
  )
    bad()
  let training, question
  if (action === 'write') {
    training = clean(request.data.training, 4000)
    question = clean(request.data.question, 4000)
    if (
      !(training || question) ||
      consent !== true ||
      typeof nonce !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(nonce)
    )
      bad()
  }
  const salt = await siteSecret()
  await checkRate(salt, action, request.rawRequest.ip || 'unknown', name, date)
  // Each (student, day) has its own salt. The same credentials can unlock multiple entries on that day.
  const access = (
    await derive(password, digest(salt, 'v1', name, date), 32, {
      N: 32768,
      r: 8,
      p: 3,
      maxmem: 64 * 1024 * 1024,
    })
  ).toString('hex')
  if (action === 'write') {
    const ref = logs.doc(digest(access, nonce))
    await db.runTransaction(async (tx) => {
      const existing = await tx.get(ref)
      if (existing.exists) {
        if (existing.get('training') !== training || existing.get('question') !== question)
          throw new HttpsError('already-exists', '이미 등록된 글입니다. 내 일지를 확인해 주세요.')
        return
      }
      tx.create(ref, {
        name,
        date,
        training,
        question,
        access,
        created: Date.now(),
        consent: true,
        reply: '',
        replied: null,
        version: 1,
      })
    })
    return { saved: true }
  }
  const result = await logs.where('access', '==', access).get()
  const records = result.docs.map((doc) => visible(doc)).sort((a, b) => b.created - a.created)
  if (!records.length) throw new HttpsError('not-found', '일치하는 훈련일지가 없습니다.')
  return { records }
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
    if (action === 'write' || action === 'read') return student(request)
    if (['list', 'reply', 'delete'].includes(action)) return staff(request)
    bad()
  },
)
