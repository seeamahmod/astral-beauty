import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE } from './motion.jsx'
import { CheckOutline24, ChevronDownOutline24 } from './icons'

/**
 * Accessible listbox dropdown styled like the nav "Products" menu.
 * options: [{ value, label }]
 */
export default function Dropdown({ value, options, onChange, label, className = '', buttonClassName = '' }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)))
  const root = useRef(null)
  const btn = useRef(null)
  const id = useId()
  const current = options.find((o) => o.value === value) || options[0]

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const choose = (i) => {
    onChange(options[i].value)
    setOpen(false)
    btn.current?.focus()
  }

  const onKeyDown = (e) => {
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      setActive(Math.max(0, options.findIndex((o) => o.value === value)))
      setOpen(true)
      return
    }
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % options.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
    else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={label ? `${label}: ${current.label}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={`flex h-11 w-full items-center justify-between gap-3 border border-brand-200 bg-white pr-3 pl-4 text-[15px] transition-colors hover:border-brand-300 focus-visible:border-brand-900 ${buttonClassName}`}
      >
        <span className="truncate">{current.label}</span>
        <ChevronDownOutline24 className={`size-[18px] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} strokeWidth={1} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-activedescendant={`${id}-opt-${active}`}
            tabIndex={-1}
            initial={{ opacity: 0, y: 10, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, y: 6, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute top-full right-0 z-50 mt-2 min-w-full bg-white p-3 whitespace-nowrap shadow-[0_24px_60px_-20px_rgba(69,48,48,0.35)]"
          >
            {options.map((o, i) => {
              const selected = o.value === value
              return (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center justify-between gap-6 px-4 py-3 t-button-md transition-colors ${i === active ? 'bg-surface-50' : ''}`}
                >
                  {o.label}
                  {selected && <CheckOutline24 className="size-4" strokeWidth={1.5} />}
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
