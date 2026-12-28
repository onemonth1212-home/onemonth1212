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
  apiKey: 'AIzaSyDSrifxgf0Be3hvskxnyjXVJDJt6tQTYSY',
  authDomain: 'onemonth-52a81.firebaseapp.com',
  projectId: emulator ? 'demo-ones-dive' : 'onemonth-52a81',
  storageBucket: 'onemonth-52a81.firebasestorage.app',
  messagingSenderId: '784313006840',
  appId: '1:784313006840:web:de200ee14cb85c9514d90d',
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
