import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  doc,
  onSnapshot,
  addDoc,
  collection,
  serverTimestamp,
  runTransaction,
  connectFirestoreEmulator,
} from 'firebase/firestore'
export const emulator = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === 'yes'
export const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: emulator ? 'demo-ones-dive' : import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: emulator ? 'demo-ones-dive.appspot.com' : import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})
export const db = getFirestore(app)
if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8288)
const site = doc(db, 'site', 'public')
export const listen = (ok, fail) => onSnapshot(site, (s) => ok(s.data() || {}), fail)
export const saveSite = (data, revision) =>
  runTransaction(db, async (t) => {
    const prev = await t.get(site)
    if ((prev.data()?.revision || 0) !== revision) throw Error('conflict')
    t.set(site, { ...data, revision: revision + 1 })
  })
export const addInquiry = (data) =>
  addDoc(collection(db, 'inquiries'), { ...data, created: serverTimestamp() })
