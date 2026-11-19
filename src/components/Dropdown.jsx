import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE } from './motion.jsx'
import { CheckOutline24, ChevronDownOutline24 } from './icons'

/**
 * The one dropdown used across the site, styled like the nav "Products" menu:
 * a white panel with a soft shadow, roomy rows, a hover tint and a curtain reveal.
 *
 * options: [{ value, label, short?, icon? }] — `short` is shown in the closed field, `icon` is a small component (e.g. a flag)
 * variant: 'compact' (toolbar, e.g. shop sort) or 'field' (form field, same height as inputs)
 */
export default function Dropdown({
  value, options, onChange, label, id: idProp, placeholder, invalid = false, describedBy,
  variant = 'compact', align = 'right', className = '', buttonClassName = '', panelClassName = '', ariaLabel,
}) {
  const [open, setOpen] = useState(false)
  const selectedIndex = options.findIndex((o) => o.value === value)
  const [active, setActive] = useState(Math.max(0, selectedIndex))
  const root = useRef(null)
  const btn = useRef(null)
  const list = useRef(null)
  const typed = useRef({ text: '', at: 0 })
  const autoId = useId()
  const id = idProp || autoId
  const current = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // Keep the highlighted row visible in long lists.
  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openList = () => { setActive(Math.max(0, selectedIndex)); setOpen(true) }
  const choose = (i) => {
    onChange(options[i].value)
    setOpen(false)
    btn.current?.focus()
  }

  // Type a few letters to jump to an option (e.g. "un" → United Kingdom).
  const typeahead = (key) => {
    const now = Date.now()
    typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + key.toLowerCase(), at: now }
    const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text))
    if (i >= 0) { setActive(i); if (!open) onChange(options[i].value) }
  }

  const onKeyDown = (e) => {
    if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) { typeahead(e.key); return }
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openList(); return }
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % options.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
    else if (e.key === 'Tab') setOpen(false)
  }

  const trigger = variant === 'field'
    ? `field flex items-center justify-between gap-3 text-left ${open ? 'border-brand-900' : ''}`
    : 'flex h-11 w-full items-center justify-between gap-3 border border-brand-200 bg-white pr-3 pl-4 text-[15px] transition-colors hover:border-brand-300 focus-visible:border-brand-900'

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={btn}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-label={ariaLabel || (label ? `${label}: ${current?.label || placeholder || ''}` : undefined)}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${trigger} ${buttonClassName}`}
      >
        <span className={`flex min-w-0 items-center gap-2.5 ${current ? '' : 'text-text-muted'}`}>
          {current?.icon && <current.icon className="h-5 w-auto shrink-0" aria-hidden="true" />}
          <span className="truncate">{current?.short || current?.label || placeholder}</span>
        </span>
        <ChevronDownOutline24 className={`size-[18px] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} strokeWidth={1} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, y: 6, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.4, ease: EASE }}
            className={`absolute top-full z-50 min-w-full pt-2 ${align === 'left' ? 'left-0' : 'right-0'} ${panelClassName || (variant === 'field' ? 'w-full' : 'w-64')}`}
          >
            <ul
              ref={list}
              id={`${id}-list`}
              role="listbox"
              aria-activedescendant={`${id}-opt-${active}`}
              tabIndex={-1}
              className="max-h-80 overflow-y-auto overscroll-contain bg-white p-3 shadow-[0_24px_60px_-20px_rgba(69,48,48,0.35)]"
            >
              {options.map((o, i) => {
                const selected = o.value === value
                return (
                  <li
                    key={o.value}
                    id={`${id}-opt-${i}`}
                    data-i={i}
                    role="option"
                    aria-selected={selected}
                    onPointerEnter={() => setActive(i)}
                    onClick={() => choose(i)}
                    className={`flex cursor-pointer items-center justify-between gap-6 px-4 py-3 t-button-md transition-colors ${i === active ? 'bg-surface-50' : ''}`}
                  >
                    <span className="flex items-center gap-3">{o.icon && <o.icon className="h-5 w-auto shrink-0" aria-hidden="true" />}{o.label}</span>
                    {selected && <CheckOutline24 className="size-4 shrink-0" strokeWidth={1.5} />}
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
