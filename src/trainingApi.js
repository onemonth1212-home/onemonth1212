import { getFunctions, connectFunctionsEmulator, httpsCallable } from 'firebase/functions'
import { app, emulator } from './db'

const service = getFunctions(app, 'asia-northeast3')
if (emulator) connectFunctionsEmulator(service, '127.0.0.1', 5101)
const call = httpsCallable(service, 'trainingJournal', { timeout: 45000 })
export const journal = async (action, details = {}) => (await call({ ...details, action })).data
export const errorMessage = (error) =>
  ({
    'functions/invalid-argument': '입력하신 내용을 다시 확인해 주세요.',
    'functions/not-found': '이름, 훈련 날짜 또는 비밀번호가 일치하지 않습니다.',
    'functions/permission-denied': '관리자 권한이 필요합니다. 다시 로그인해 주세요.',
    'functions/unauthenticated': '로그인 정보를 확인해 주세요.',
    'functions/failed-precondition': '이미 변경된 일지입니다. 목록을 새로고침해 주세요.',
    'functions/already-exists': '이미 등록한 글입니다. 내 일지에서 확인해 주세요.',
    'functions/resource-exhausted': '요청이 많습니다. 10분 뒤에 다시 시도해 주세요.',
  })[error.code] || '일지를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
export const readRecords = async () => {
  const all = []
  let cursor
  do {
    const { records, after } = await journal('list', cursor ? { after: cursor } : {})
    all.push(...records)
    cursor = after
  } while (cursor)
  return all.sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created)
}
