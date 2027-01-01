/**
 * The command palette: cmd/ctrl + K, or "/", or the pill on a phone.
 * Mount it once in the shell — <Palette /> inside I18nProvider, after the
 * footer — and it renders its own trigger and dialog. It owns nothing outside
 * src/sections/palette/**.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { localePath, navigate, parseLocation } from '../../lib/router'
import { copyFor } from './copy'
import { buildEntries, type Entry, type Group } from './entries'
import { match } from './search'
import './palette.css'

const GROUP_ORDER: Group[] = ['sections', 'projects', 'actions']

type Row = { entry: Entry; indices: number[]; score: number }
type GroupRows = { group: Group; rows: Row[]; best: number }

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>

  const marked = new Set(indices)
  const parts: ReactNode[] = []
  let run = ''
  let runMarked = false

  for (let i = 0; i < text.length; i += 1) {
    const isMarked = marked.has(i)
    if (run && isMarked !== runMarked) {
      parts.push(runMarked ? <mark key={parts.length}>{run}</mark> : <span key={parts.length}>{run}</span>)
      run = ''
    }
    runMarked = isMarked
    run += text.charAt(i)
  }
  if (run) parts.push(runMarked ? <mark key={parts.length}>{run}</mark> : <span key={parts.length}>{run}</span>)

  return <>{parts}</>
}

export default function Palette() {
  const { t, locale } = useI18n()
  const copy = copyFor(locale)
  const uid = useId()

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const returnRef = useRef<HTMLElement | null>(null)

  const close = useCallback(() => setOpen(false), [])

  const goTo = useCallback((id: string) => {
    setOpen(false)
    requestAnimationFrame(() => {
      const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' })
        window.history.replaceState(null, '', `#${id}`)
      } else {
        window.scrollTo({ top: 0, behavior })
        window.history.replaceState(null, '', window.location.pathname)
      }
    })
  }, [])

  const openExternal = useCallback((href: string) => {
    setOpen(false)
    window.open(href, '_blank', 'noopener,noreferrer')
  }, [])

  const switchLanguage = useCallback(() => {
    setOpen(false)
    const { path } = parseLocation()
    navigate(localePath(locale === 'ar' ? 'en' : 'ar', path))
  }, [locale])

  const openPalette = useCallback(() => {
    const from = document.activeElement
    returnRef.current = from instanceof HTMLElement ? from : null
    setQuery('')
    setActive(0)
    setOpen(true)
  }, [])

  const entries = useMemo(
    () => buildEntries({ t, locale, copy, goTo, openExternal, switchLanguage }),
    [t, locale, copy, goTo, openExternal, switchLanguage],
  )

  const groups = useMemo<GroupRows[]>(() => {
    const trimmed = query.trim()
    const scored = entries.flatMap((entry, order) => {
      const hit = match(trimmed, entry.label, entry.keywords)
      return hit ? [{ entry, order, score: hit.score, indices: hit.indices }] : []
    })

    const built = GROUP_ORDER.map<GroupRows>((group) => {
      const rows = scored
        .filter((item) => item.entry.group === group)
        .sort((a, b) => (trimmed ? b.score - a.score || a.order - b.order : a.order - b.order))
        .map((item) => ({ entry: item.entry, indices: item.indices, score: item.score }))
      return { group, rows, best: trimmed && rows.length ? rows[0].score : 0 }
    }).filter((group) => group.rows.length > 0)

    if (trimmed) built.sort((a, b) => b.best - a.best)
    return built
  }, [entries, query])

  const rows = useMemo(() => groups.flatMap((group) => group.rows), [groups])
  const index = rows.length ? Math.min(active, rows.length - 1) : -1

  // Focus the field as the panel mounts, inside the click or key that opened it.
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

  // Hand focus back to whatever had it before the palette opened.
  useEffect(() => {
    if (open) return
    const from = returnRef.current
    returnRef.current = null
    if (from && document.contains(from)) from.focus({ preventScroll: true })
  }, [open])

  // Hold the page still behind the panel without shifting it sideways.
  useEffect(() => {
    if (!open) return
    const body = document.body
    const overflow = body.style.overflow
    const padding = body.style.paddingInlineEnd
    const gap = window.innerWidth - document.documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (gap > 0) body.style.paddingInlineEnd = `${gap}px`
    return () => {
      body.style.overflow = overflow
      body.style.paddingInlineEnd = padding
    }
  }, [open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey
      if (mod && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (event.repeat) return
        if (open) close()
        else openPalette()
        return
      }
      if (!mod && !event.altKey && event.key === '/' && !open) {
        const target = event.target as HTMLElement | null
        const tag = target?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return
        event.preventDefault()
        openPalette()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, openPalette])

  useEffect(() => {
    if (!open) return
    const list = listRef.current
    if (!list) return
    const el = list.querySelector<HTMLElement>('[data-active="true"]')
    if (!el) return
    const pad = 8
    const top = el.offsetTop - pad
    const bottom = el.offsetTop + el.offsetHeight + pad
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
  }, [open, index, rows.length])

  const run = (row: Row | undefined) => {
    if (!row) return
    setOpen(false)
    row.entry.run()
  }

  const move = (delta: number) => {
    if (!rows.length) return
    setActive((current) => {
      const from = Math.min(current, rows.length - 1)
      return (from + delta + rows.length) % rows.length
    })
  }

  const trap = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const panel = panelRef.current
    if (!panel) return
    const nodes = Array.from(panel.querySelectorAll<HTMLElement>('input, button, [href], [tabindex]:not([tabindex="-1"])')).filter(
      (el) => el.offsetParent !== null && !el.hasAttribute('disabled'),
    )
    if (!nodes.length) {
      event.preventDefault()
      return
    }
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    const current = document.activeElement as HTMLElement | null
    if (!current || !panel.contains(current)) {
      event.preventDefault()
      first.focus()
      return
    }
    if (event.shiftKey && current === first) {
      event.preventDefault()
      last.focus()
      return
    }
    if (!event.shiftKey && current === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key === 'Tab') {
      trap(event)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setActive(rows.length - 1)
      return
    }
    if (event.key === 'Enter' && event.target === inputRef.current) {
      event.preventDefault()
      run(rows[index])
    }
  }

  const groupLabel = (group: Group) => (group === 'sections' ? copy.sections : group === 'projects' ? copy.projects : copy.actions)

  return (
    <>
      <button
        type="button"
        className="pal-trigger"
        onClick={openPalette}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={copy.trigger}
      >
        <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="7.6" cy="7.6" r="4.6" />
          <path d="M11.2 11.2 15 15" strokeLinecap="round" />
        </svg>
        <span className="pal-trigger__text mono">{copy.trigger}</span>
      </button>

      {open ? (
        <div
          className="pal"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <div
            className="pal__panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={copy.dialog}
            onKeyDown={onKeyDown}
          >
            <div className="pal__head">
              <p className="mono pal__title">{t('chapters.title')}</p>
              <div className="pal__head-end">
                <span className="mono pal__count" aria-hidden="true">
                  {String(rows.length).padStart(2, '0')}
                </span>
                <button type="button" className="pal__close" onClick={close} aria-label={copy.closeLabel}>
                  <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M4.5 4.5 13.5 13.5M13.5 4.5 4.5 13.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="pal__field">
              <input
                ref={inputRef}
                className="pal__input"
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-activedescendant={index >= 0 ? `${uid}-opt-${index}` : undefined}
                aria-autocomplete="list"
                aria-label={copy.dialog}
                placeholder={copy.placeholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
              />
            </div>

            <div className="pal__list" ref={listRef} id={`${uid}-list`} role="listbox" aria-label={copy.dialog}>
              {rows.length === 0 ? (
                <div className="pal__empty">
                  <p className="mono">{copy.empty}</p>
                  {query.trim() ? <p className="pal__empty-query">{query.trim()}</p> : null}
                </div>
              ) : (
                groups.map((group) => {
                  const offset = rows.indexOf(group.rows[0])
                  return (
                    <div className="pal__group" role="group" aria-label={groupLabel(group.group)} key={group.group}>
                      <p className="pal__group-name mono" aria-hidden="true">
                        {groupLabel(group.group)}
                      </p>
                      {group.rows.map((row, position) => {
                        const at = offset + position
                        const isActive = at === index
                        return (
                          <div
                            key={row.entry.id}
                            id={`${uid}-opt-${at}`}
                            role="option"
                            aria-selected={isActive}
                            data-active={isActive ? 'true' : undefined}
                            className="pal__row"
                            tabIndex={-1}
                            onClick={() => run(row)}
                            onPointerMove={(event) => {
                              if (event.pointerType === 'touch') return
                              if (!isActive) setActive(at)
                            }}
                          >
                            <span className="pal__num mono">{String(at + 1).padStart(2, '0')}</span>
                            <span className="pal__label">
                              <Highlight text={row.entry.label} indices={row.indices} />
                            </span>
                            <span className="pal__meta mono">{row.entry.meta}</span>
                          </div>
                        )
                      })}
                    </div>
                  )
                })
              )}
            </div>

            <div className="pal__foot">
              <span className="pal__hint">
                <kbd className="pal__kbd mono" aria-hidden="true">
                  &#8593;
                </kbd>
                <kbd className="pal__kbd mono" aria-hidden="true">
                  &#8595;
                </kbd>
                <span className="mono">{copy.move}</span>
              </span>
              <span className="pal__hint">
                <kbd className="pal__kbd mono" aria-hidden="true">
                  &#8629;
                </kbd>
                <span className="mono">{copy.open}</span>
              </span>
              <span className="pal__hint">
                <kbd className="pal__kbd mono" aria-hidden="true">
                  esc
                </kbd>
                <span className="mono">{copy.close}</span>
              </span>
            </div>

            <p className="pal__sr" role="status" aria-live="polite">
              {copy.results(rows.length)}
            </p>
          </div>
        </div>
      ) : null}
    </>
  )
}
