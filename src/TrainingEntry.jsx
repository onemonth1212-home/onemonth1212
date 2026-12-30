import React from 'react'
import { MessageCircle, Clock3, CheckCircle2 } from 'lucide-react'
import { korea } from './dates'

export function stamp(ms) {
  return korea(new Date(ms)).slice(0, 16).replace('T', ' ').replaceAll('-', '.')
}
export function ReplyState({ done }) {
  return (
    <span className={'reply-state' + (done ? ' answered' : '')}>
      {done ? <CheckCircle2 size={14} /> : <Clock3 size={14} />}
      {done ? '답변 완료' : '답변 대기'}
    </span>
  )
}
export default function TrainingEntry({ record: r, admin = false }) {
  return (
    <article className="log-record">
      <div className="log-line">
        <div>
          <h3>{r.title}</h3>
          <span>
            {r.name} · 훈련일 {r.date.replaceAll('-', '.')}
          </span>
        </div>
        <ReplyState done={!!r.reply} />
      </div>
      {r.training && (
        <div className="record-text">
          <h4>훈련 내용</h4>
          <p>{r.training}</p>
        </div>
      )}
      {r.question && (
        <div className="record-text">
          <h4>궁금한 내용</h4>
          <p>{r.question}</p>
        </div>
      )}
      <small>작성 {stamp(r.created)}</small>
      {!admin && (
        <div className="coach-message">
          <h4>
            <MessageCircle size={17} />
            강사 답글
          </h4>
          <p>{r.reply || '아직 답글이 없습니다. 강사가 확인한 뒤 이곳에 답글을 남깁니다.'}</p>
          {r.replied && <small>답변 {stamp(r.replied)}</small>}
        </div>
      )}
    </article>
  )
}
