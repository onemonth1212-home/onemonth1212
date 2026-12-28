import React from 'react'
import { ArrowUp, ArrowDown, Trash2, Plus, ChevronRight } from 'lucide-react'
import { communityBlocks, tabs } from './management'
import { tokens } from './content'
import { useSite } from './ui'

export function Connections() {
  const { home } = useSite()
  return (
    <div className="token-info full">
      <b>활동 수치 자동 연결</b>
      <p>
        소개 문구와 혜택 설명에 아래 표시를 쓰면 ‘홈 → 숫자로 보는 원스 다이브’의 숫자가 자동으로
        들어갑니다. 직접 숫자를 적어도 됩니다.
      </p>
      <div>
        {Object.entries(tokens).map(([name, key]) => (
          <span key={name}>
            {'{' + name + '}'} <strong>{home[key]}</strong>
          </span>
        ))}
      </div>
    </div>
  )
}
export function Benefits({ benefits, change, focus }) {
  function replace(list, id) {
    change('benefits', list)
    focus('benefit-' + id)
  }
  function move(i, n) {
    const next = [...benefits]
    const [row] = next.splice(i, 1)
    next.splice(i + n, 0, row)
    replace(next, row.id)
  }
  function add() {
    const row = { title: '', desc: '', id: crypto.randomUUID() }
    replace([...benefits, row], row.id)
    requestAnimationFrame(() => document.getElementById(row.id)?.focus())
  }
  return (
    <div className="benefit-editor full">
      {benefits.map((b, i) => (
        <div key={b.id} data-field={'benefit-' + b.id}>
          <div className="benefit-tools">
            <b>혜택 {i + 1}</b>
            <button
              type="button"
              aria-label={i + 1 + '번 혜택 위로'}
              disabled={!i}
              onClick={() => move(i, -1)}
            >
              <ArrowUp />
            </button>
            <button
              type="button"
              aria-label={i + 1 + '번 혜택 아래로'}
              disabled={i === benefits.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown />
            </button>
            <button
              type="button"
              aria-label={i + 1 + '번 혜택 삭제'}
              onClick={() =>
                change(
                  'benefits',
                  benefits.filter((r) => r !== b),
                )
              }
            >
              <Trash2 />
            </button>
          </div>
          {['title', 'desc'].map((key) => (
            <label key={key}>
              {key === 'title' ? '혜택 이름' : '혜택 설명'}
              <input
                id={key === 'title' ? b.id : undefined}
                name={'benefit-' + i + '-' + key}
                maxLength={key === 'title' ? 50 : 300}
                required
                value={b[key]}
                onChange={(e) =>
                  replace(
                    benefits.map((r) => (r === b ? { ...r, [key]: e.target.value } : r)),
                    b.id,
                  )
                }
              />
            </label>
          ))}
        </div>
      ))}
      <button className="tool" type="button" onClick={add}>
        <Plus />
        혜택 추가
      </button>
    </div>
  )
}
export function BlockEditor({ draft, change, open }) {
  return (
    <div className="block-editor full">
      <p>
        표시 설정과 제목은 커뮤니티에만 적용됩니다. 내용은 아래의 편집 메뉴에서 수정하면 다른 페이지에도
        함께 반영됩니다.
      </p>
      {communityBlocks.map(([key, name, links]) => {
        const visible = 'show' + key
        const title = key.toLowerCase() + 'Title'
        return (
          <div key={key}>
            <label className="check">
              <input
                type="checkbox"
                name={visible}
                checked={draft[visible]}
                onChange={(e) => change(visible, e.target.checked)}
              />
              {name} 표시
            </label>
            <label>
              {name} 영역 제목
              <input
                name={title}
                value={draft[title]}
                maxLength={50}
                onChange={(e) => change(title, e.target.value)}
                required={draft[visible]}
              />
            </label>
            <div>
              {links.map((tab) => (
                <button type="button" key={tab} onClick={() => open(tab)}>
                  {tabs[tab]} 편집
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
