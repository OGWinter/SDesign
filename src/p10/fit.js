import { useLayoutEffect } from 'react'

// Poster type: size big lines from the width of their box.
//   [data-fit] lines each fill the box on their own (the hero), or with group, all lines share the size that makes
//   the widest one fit (a project title). max caps the size in px, maxH (a number, or a function for one that
//   depends on the screen) caps the block's height as a share of the sheet's height, so short screens still have
//   room for the rest of the poster.
// Each line holds one inline-block child that carries the text (measured at 100px).
export function useFit(ref, { group = false, max = Infinity, maxH = 1, deps = [] } = {}) {
  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const fit = () => {
      const lines = [...box.querySelectorAll('[data-fit]')]
      if (!lines.length) return
      const w = box.clientWidth
      for (const l of lines) l.style.fontSize = '100px'
      const nat = lines.map(l => l.firstElementChild.offsetWidth || 1)
      let sizes = group ? lines.map(() => 100 * w / Math.max(...nat)) : nat.map(n => 100 * w / n)
      sizes = sizes.map(s => Math.min(s, max))
      // the lines' height (line-height is set in CSS as a number) against the room the sheet gives them
      const sheet = box.closest('.sheet')
      const mh = typeof maxH === 'function' ? maxH() : maxH
      if (sheet && mh < 1) {
        const lh = parseFloat(getComputedStyle(lines[0]).lineHeight) / 100 || 0.8
        const total = sizes.reduce((a, s) => a + s * lh, 0), room = sheet.clientHeight * mh
        if (total > room) sizes = sizes.map(s => s * room / total)
      }
      lines.forEach((l, i) => { l.style.fontSize = `${sizes[i].toFixed(2)}px` })
      box.dataset.fitted = '1'
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    const sheet = box.closest('.sheet'); if (sheet) ro.observe(sheet)
    document.fonts.ready.then(fit)
    document.fonts.addEventListener?.('loadingdone', fit)
    return () => { ro.disconnect(); document.fonts.removeEventListener?.('loadingdone', fit) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

// where a poster sits in the pile when nothing is stuck: the top of the pile plus the heights of the posters before it
// (a stuck poster can't be measured where it sits)
export function sheetTop(el) {
  const sheet = el.closest('.sheet') ?? el, pile = sheet.parentElement
  let y = pile.getBoundingClientRect().top + scrollY
  for (let s = pile.firstElementChild; s && s !== sheet; s = s.nextElementSibling) y += s.offsetHeight
  return y
}
