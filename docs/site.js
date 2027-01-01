{
const $ = (q, el = document) => [...el.querySelectorAll(q)]

// The bosses, in the order of img/bosses.png
const BOSSES = `Mossmaw, the Buried King|Umbra, the Lantern Moth|Brinehold, the Walking Reef|Isveil, the Frozen Choir|Orr, the Unburied|Verdessa, the Choking Bloom|Vulkar, the Cinder Tyrant|Aurel, the Hollow Sun|Murmur, the Unlit|Volute, the Long Way Round|Vellum, the Thousandfold|Meridian, the Thirteenth Hour|Corrow, the Noon Thief|Bramblehoof, the Hedge King|Clatterjack, the Bone Juggler|Hoarhowl, the White Hunger|Old Inkwell, the Nine-Armed|Tumbledown, the Sunroller|Morrowcap, the Dreaming One|Wickless, the Last Lamplighter|Gullgrave, the Drowned Toad|Hammerfall, the Last Smith`.split('|')
document.getElementById('faces').innerHTML = BOSSES.map((b, n) => { const [name, rest] = b.split(', '); return `<li><i style="--n:${n}"></i><b>${name}</b>${rest}</li>` }).join('')

// A big button on every film, and only one playing at a time
const films = $('video')
for (const v of films) {
  const b = document.createElement('button')
  b.type = 'button'
  b.setAttribute('aria-label', 'Play: ' + v.getAttribute('aria-label'))
  b.innerHTML = '<span><svg viewBox="0 0 10 11" shape-rendering="crispEdges"><path d="M1 0h2v1h2v1h1v1h2v1h1v1h1v1H9v1H8v1H6v1H5v1H3v1H1z"/></svg></span>'
  b.onclick = () => { v.play(); v.focus() }
  v.parentNode.append(b)
  v.controls = false
  v.onplay = () => { b.remove(); v.controls = true; for (const o of films) if (o !== v) o.pause() }
}

// Screenshots open large
const look = document.getElementById('look')
for (const a of $('.shots a, .still, .wide')) a.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !look.showModal) return
  e.preventDefault()
  const img = a.querySelector('img'), cap = a.parentNode.querySelector('figcaption')
  look.querySelector('img').src = a.href
  look.querySelector('img').alt = img.alt
  look.querySelector('p').textContent = cap ? cap.firstChild.textContent + ': ' + cap.lastChild.textContent.trim() : img.alt
  look.showModal()
}
look.onclick = e => { if (e.target.tagName !== 'IMG') look.close() }

// How deep you are: a large world is about 1,100 m from grass to the bottom
const mark = document.querySelector('.gauge i')
const layers = [['lands', '#8a5a35'], ['below', '#7d818d'], ['deep', '#5f45b8'], ['bosses', '#a33a1e'], ['friends', '#6fb6ff']]
const paint = () => {
  const all = document.documentElement.scrollHeight - innerHeight
  let from = innerHeight * .7 / all * 100, bands = `#58a845 0 ${from}%`
  layers.forEach(([id, color], n) => {
    const next = layers[n + 1] && document.getElementById(layers[n + 1][0])
    const to = next ? (next.getBoundingClientRect().top + scrollY - innerHeight * .5) / all * 100 : 100
    bands += `,${color} ${from}% ${to}%`
    from = to
  })
  mark.parentNode.style.background = `linear-gradient(${bands})`
}
const dig = () => {
  const d = Math.min(1, Math.max(0, scrollY / (document.documentElement.scrollHeight - innerHeight)))
  mark.style.top = d * 100 + '%'
  mark.dataset.at = d < .02 ? 'surface' : Math.round(d * 1100).toLocaleString('en') + ' m deep'
}
addEventListener('scroll', dig, { passive: true })
addEventListener('resize', () => { paint(); dig() })
addEventListener('load', paint)
paint()
dig()

// On an Android phone that download comes first
if (/Android/.test(navigator.userAgent)) for (const b of $('.start .button')) {
  b.classList.toggle('second', b.dataset.for !== 'android')
  if (b.dataset.for === 'android') b.parentNode.prepend(b)
}

// Version and sizes follow the newest release by themselves
fetch('https://api.github.com/repos/darkmage1000/Cinderroot-Releases/releases/latest').then(r => r.ok ? r.json() : 0).then(r => {
  if (!r) return
  const v = String(r.tag_name).replace(/^v/, '')
  if (/^\d+(\.\d+)+$/.test(v)) document.getElementById('version').textContent = ', version ' + v
  for (const s of $('[data-size]')) {
    const f = r.assets.find(a => a.name === 'Cinderroot.' + s.dataset.size)
    if (f) s.textContent = Math.round(f.size / 1048576) + ' MB'
  }
}).catch(() => {})
}
