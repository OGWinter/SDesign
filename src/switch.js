// Small floating switch to flip between prototypes (?p=1, ?p=2, ?p=3, ?p=5, ?p=6, ?p=7, ?p=8, ?p=10).
// Plain DOM so it works the same on top of either app. Each choice is a normal link (full page load).
export function mountSwitch(current, all = [1, 2, 3, 5, 6, 7, 8, 10]) {
  const style = document.createElement('style')
  style.textContent = `
.proto-switch { position: fixed; left: 16px; bottom: 16px; z-index: 2147483000; display: flex; align-items: center; gap: 2px;
  padding: 4px 4px 4px 12px; border-radius: 999px; background: rgba(255,255,255,.92); border: 1px solid rgba(11,16,64,.12);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 8px 28px rgba(11,16,64,.14);
  font: 500 13px/1 Geist, system-ui, sans-serif; color: #0B1040; letter-spacing: -.01em; }
.proto-switch span { margin-right: 6px; opacity: .7; }
.proto-switch a { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 999px; color: inherit;
  text-decoration: none; transition: background .2s, color .2s; }
.proto-switch a:hover:not([aria-current]) { background: rgba(37,31,179,.09); }
.proto-switch a[aria-current] { background: #251FB3; color: #fff; }
.proto-switch a:focus-visible { outline: 2px solid #251FB3; outline-offset: 2px; }
@media (max-width: 600px) { .proto-switch { left: 12px; bottom: 12px; } }`
  document.head.appendChild(style)
  const nav = document.createElement('nav')
  nav.className = 'proto-switch'
  nav.setAttribute('aria-label', 'Switch prototype')
  nav.innerHTML = '<span>Prototype</span>'
  for (const n of all) {
    const a = document.createElement('a')
    a.href = location.pathname + '?p=' + n
    a.textContent = n
    a.setAttribute('aria-label', `Prototype ${n}`)
    if (n === current) a.setAttribute('aria-current', 'page')
    nav.appendChild(a)
  }
  document.body.appendChild(nav)
}
