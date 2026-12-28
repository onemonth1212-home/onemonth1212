import React, { useEffect, useRef, useState } from 'react'
import {
  ImagePlus,
  Images,
  Link2,
  Trash2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
} from 'lucide-react'
import {
  connectStorageEmulator,
  getStorage,
  ref,
  getDownloadURL,
  uploadBytes,
  deleteObject,
  listAll,
} from 'firebase/storage'
import { app, emulator } from './db'
import { media, safeLink } from './data'
import { photoNames } from './content'
import { Dialog, useSite } from './ui'

const storage = getStorage(app, emulator ? 'gs://demo-ones-dive.appspot.com' : undefined)
if (emulator) connectStorageEmulator(storage, '127.0.0.1', 9399)
storage.maxUploadRetryTime = 30000
storage.maxOperationRetryTime = 15000
const folder = 'site-media/'
const limit = 3 * 1024 * 1024
const source = (p) => (typeof p === 'string' ? media(p) : p?.preview)
async function prepare(file) {
  if (file.size > 35 * 1024 * 1024) throw Error('35MB 이하의 사진을 선택해 주세요.')
  if (file.type === 'image/svg+xml' || !file.type.startsWith('image/'))
    throw Error('JPG, PNG, WebP 사진을 선택해 주세요.')
  const url = URL.createObjectURL(file),
    img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch {
    throw Error('사진을 읽을 수 없습니다. JPG, PNG, WebP 형식으로 다시 선택해 주세요.')
  } finally {
    URL.revokeObjectURL(url)
  }
  const scale = Math.min(1, 2160 / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const encode = (type, q) => new Promise((resolve) => canvas.toBlob(resolve, type, q))
  let blob = await encode('image/webp', 0.89)
  if (blob?.type !== 'image/webp' || blob.size > limit) blob = await encode('image/jpeg', 0.84)
  if (!blob || blob.size > limit) throw Error('사진 용량이 큽니다. 해상도를 조금 낮춰주세요.')
  return {
    blob,
    preview: URL.createObjectURL(blob),
    name: file.name.replace(/\.[^.]+$/, '').slice(0, 70),
  }
}
export async function publishImages(item, progress) {
  const files = Object.values(item)
    .flat()
    .filter((x) => x?.blob)
  let uploaded = 0
  async function publish(p) {
    if (!p?.blob) return p
    progress('사진 올리는 중 ' + ++uploaded + ' / ' + files.length)
    const file = ref(
      storage,
      folder + crypto.randomUUID() + (p.blob.type === 'image/webp' ? '.webp' : '.jpg'),
    )
    await uploadBytes(file, p.blob, {
      contentType: p.blob.type,
      cacheControl: 'public,max-age=31536000,immutable',
    })
    return getDownloadURL(file)
  }
  const result = {}
  for (const [key, val] of Object.entries(item)) {
    if (Array.isArray(val)) {
      result[key] = []
      for (const p of val) result[key].push(await publish(p))
    } else result[key] = await publish(val)
  }
  return result
}
function Library({ select, close }) {
  const data = useSite()
  const [library, set] = useState(null),
    [error, warn] = useState('')
  const used = JSON.stringify(data)
  useEffect(() => {
    let active = true
    listAll(ref(storage, folder))
      .then(async ({ items }) => {
        const loaded = await Promise.all(
          items.map(async (file) => ({ image: await getDownloadURL(file), file })),
        )
        if (active) set(loaded)
      })
      .catch(() => {
        if (active) warn('업로드 보관함을 열지 못했습니다. 저장소 권한을 확인하세요.')
      })
    return () => {
      active = false
    }
  }, [])
  async function destroy(p) {
    if (
      used.includes(p.image) ||
      !confirm('사이트에서 사용하지 않는 사진을 저장소에서 영구 삭제할까요?')
    )
      return
    try {
      await deleteObject(p.file)
      set((current) => current.filter((x) => x !== p))
    } catch {
      warn('삭제할 수 없습니다. 관리자 권한을 확인하세요.')
    }
  }
  return (
    <Dialog close={close}>
      <div className="library">
        <h2>사진 보관함</h2>
        <h3>업로드한 사진</h3>
        {error && <p role="alert">{error}</p>}
        {!library && !error && <p>사진을 불러오고 있어요.</p>}
        {library?.length === 0 && <p>기기에서 올린 사진은 저장 후 여기에 표시됩니다.</p>}
        <div className="choices">
          {library?.map((p, i) => (
            <div key={p.image}>
              <button type="button" onClick={() => select(p.image)}>
                <img alt={'업로드 사진 ' + (i + 1)} src={p.image} loading="lazy" />
              </button>
              {!used.includes(p.image) && (
                <button
                  type="button"
                  className="remove-pic"
                  onClick={() => destroy(p)}
                  aria-label="보관함에서 삭제"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
        <h3>기본 사진</h3>
        <div className="choices">
          {Object.entries(photoNames).map(([key, title]) => (
            <button type="button" key={key} onClick={() => select(key)}>
              <img alt={title} loading="lazy" src={media(key)} />
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  )
}
export function PhotoPicker({
  value,
  field,
  onChange,
  label,
  multiple = false,
  required = false,
  disabled = false,
}) {
  const input = useRef(),
    urls = useRef(new Set()),
    [library, show] = useState(false),
    [external, toggle] = useState(false),
    [link, setLink] = useState(''),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(''),
    [drag, setDrag] = useState(false)
  const photos = multiple ? value || [] : value ? [value] : []
  useEffect(
    () => () => {
      urls.current.forEach((u) => URL.revokeObjectURL(u))
    },
    [],
  )
  const commit = (list) => onChange(multiple ? list : list[0] || '')
  const append = (added) => {
    if (multiple && photos.length + added.length > 20)
      return warn('한 번에 20장까지 등록할 수 있습니다.')
    warn('')
    commit(multiple ? [...photos, ...added] : added)
    show(false)
    toggle(false)
    setLink('')
  }
  async function load(list) {
    if (disabled || busy || !list.length) return
    if (multiple && photos.length + list.length > 20) return warn('한 번에 20장까지 등록할 수 있습니다.')
    setBusy(true)
    warn('')
    try {
      const ready = []
      for (const file of Array.from(list).slice(0, multiple ? 20 : 1)) {
        const p = await prepare(file)
        urls.current.add(p.preview)
        ready.push(p)
      }
      append(ready)
    } catch (e) {
      warn(e.message)
    } finally {
      setBusy(false)
    }
  }
  function move(i, j) {
    const next = [...photos]
    ;[next[i], next[j]] = [next[j], next[i]]
    commit(next)
  }
  return (
    <div className="pic-field full" data-field={field} data-busy={busy ? 'yes' : 'no'}>
      <div className="field-caption">
        {label}
        {required ? ' *' : ''}
        {multiple && ' · ' + photos.length + '장'}
      </div>
      <div
        className={'dropzone' + (drag ? ' dragging' : '')}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          load(e.dataTransfer.files)
        }}
      >
        <input
          ref={input}
          hidden
          aria-label={label + ' 파일'}
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={busy || disabled}
          onChange={(e) => {
            load(Array.from(e.target.files))
            e.target.value = ''
          }}
        />
        {!multiple && photos.length > 0 ? (
          <img src={source(photos[0])} className="picked" alt={label + ' 미리보기'} />
        ) : (
          <UploadCloud size={33} />
        )}
        <div className="pic-buttons">
          <button
            type="button"
            disabled={busy || disabled}
            className="tool main-tool"
            onClick={() => input.current.click()}
          >
            <ImagePlus />
            {busy ? '사진 준비 중…' : value && !multiple ? '사진 변경' : '기기에서 선택'}
          </button>
          <button type="button" className="tool" disabled={busy || disabled} onClick={() => show(true)}>
            <Images />
            보관함
          </button>
          <button
            className="icon-btn"
            type="button"
            title="주소로 추가"
            aria-label="주소로 추가"
            onClick={() => toggle(!external)}
          >
            <Link2 size={18} />
          </button>
          {!multiple && value && (
            <button
              type="button"
              className="icon-btn"
              aria-label="사진 비우기"
              onClick={() => commit([])}
            >
              <Trash2 size={17} />
            </button>
          )}
          <small>사진을 끌어 놓거나 선택하세요. 저장 시 용량을 줄여 공개합니다.</small>
        </div>
      </div>
      {multiple && (
        <div className="strip">
          {photos.map((p, i) => (
            <div key={i}>
              <img src={source(p)} alt={'선택한 사진 ' + (i + 1)} />
              <div>
                <button
                  type="button"
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                  aria-label="사진 앞으로"
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  onClick={() => commit(photos.filter((_, j) => j !== i))}
                  aria-label="사진 선택 취소"
                >
                  <X />
                </button>
                <button
                  type="button"
                  disabled={i === photos.length - 1}
                  onClick={() => move(i, i + 1)}
                  aria-label="사진 뒤로"
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {external && (
        <div className="url-entry">
          <input
            type="url"
            placeholder="https://…"
            aria-label="외부 사진 주소"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <button
            type="button"
            className="tool"
            onClick={() => (safeLink(link) ? append([link]) : warn('https 주소를 입력해 주세요.'))}
          >
            <Check />
            적용
          </button>
        </div>
      )}
      {library && <Library select={(p) => append([p])} close={() => show(false)} />}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
