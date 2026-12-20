import { Fragment, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

export const ease = [0.22, 1, 0.36, 1]

export function useMedia(q) {
  const [m, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const l = matchMedia(q); const f = () => set(l.matches); l.addEventListener('change', f); return () => l.removeEventListener('change', f) }, [q])
  return m
}
export const useIsSmall = () => useMedia('(max-width: 820px)')

/* Text that rises word by word from behind a mask when it scrolls into view. */
export function Reveal({ as: Tag = 'h2', text, className = '', delay = 0, stagger = 0.05, play }) {
  const words = text.split(' ')
  const M = motion.span
  const anim = play === undefined ? { initial: 'h', whileInView: 's', viewport: { once: true, amount: 0.5 } } : { initial: 'h', animate: play ? 's' : 'h' }
  return (
    <Tag className={`reveal ${className}`} aria-label={text.replace(/\*/g, '')}>
      <motion.span aria-hidden="true" {...anim} transition={{ staggerChildren: stagger, delayChildren: delay }} style={{ display: 'inline' }}>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="rv-w">
              <M className={w.startsWith('*') ? 'rv-i em' : 'rv-i'} variants={{ h: { y: '110%' }, s: { y: '0%', transition: { duration: 0.9, ease } } }}>{w.replace(/^\*/, '')}</M>
            </span>{i < words.length - 1 ? ' ' : ''}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  )
}

export function Roll({ children }) {
  return <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
}

/* Cursor: moved with transforms directly, so it never re-renders React on mouse move. */
export function Cursor() {
  const dot = useRef(null), label = useRef(null)
  useEffect(() => {
    let x = -100, y = -100, cx = x, cy = y, id, state = ''
    const move = e => {
      x = e.clientX; y = e.clientY
      const t = e.target.closest?.('a,button,input,textarea,label,[data-cursor]')
      const lab = t?.closest('[data-cursor]')?.dataset.cursor || ''
      const s = lab ? 'big' : t ? 'hot' : ''
      if (s !== state || label.current.textContent !== lab) { state = s; dot.current.dataset.s = s; label.current.textContent = lab }
      dot.current.style.opacity = 1
    }
    const leave = () => { dot.current.style.opacity = 0 }
    const loop = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; dot.current.style.transform = `translate3d(${cx}px,${cy}px,0)`; id = requestAnimationFrame(loop) }
    addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); id = requestAnimationFrame(loop)
    return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(id) }
  }, [])
  return <div className="cursor" ref={dot} aria-hidden="true" style={{ opacity: 0 }}><span ref={label} /></div>
}
