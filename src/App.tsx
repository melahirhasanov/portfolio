import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { scroll } from './store'
import { ElustuDialog } from './ui/ElustuDialog'
import { PIN_TARGET } from './three/objects/pins'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// Səhnə faylı səhifə açılan kimi, mətnlə paralel yüklənməyə başlayır
const WEBGL = hasWebGL()
const scenePromise = WEBGL ? import('./three/Scene') : null
const Scene = lazy(() => scenePromise!)
// Kətan üzərindəki yazılar üçün şrifti gözlə, amma yarım saniyədən çox yox
const fontsOrTimeout = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 500))])

/* ---------- hesablayıcı ---------- */
type Calc = { display: string; acc: number | null; op: string | null; fresh: boolean }
const calc0: Calc = { display: '0', acc: null, op: null, fresh: true }
function apply(a: number, op: string, b: number) {
  if (op === '+') return a + b
  if (op === '−') return a - b
  if (op === '×') return a * b
  if (op === '÷') return b === 0 ? NaN : a / b
  return b
}
function fmt(n: number) {
  if (!Number.isFinite(n)) return 'Xəta'
  const s = String(Number(n.toPrecision(10)))
  return s.length > 11 ? n.toExponential(4) : s
}
function calcReduce(s: Calc, k: string): Calc {
  if (k === 'C') return calc0
  if (s.display === 'Xəta') s = calc0
  if (/^\d+$/.test(k)) {
    const d = s.fresh || s.display === '0' ? (k === '00' ? '0' : k) : s.display + k
    return { ...s, display: d.slice(0, 11), fresh: false }
  }
  if (k === '.') return s.display.includes('.') && !s.fresh ? s : { ...s, display: s.fresh ? '0.' : s.display + '.', fresh: false }
  if (k === '⌫') return s.fresh ? s : { ...s, display: s.display.length > 1 ? s.display.slice(0, -1) : '0' }
  const cur = Number(s.display)
  if (k === '=') return s.op && s.acc !== null ? { display: fmt(apply(s.acc, s.op, cur)), acc: null, op: null, fresh: true } : { ...s, fresh: true }
  // əməliyyat
  if (s.op && s.acc !== null && !s.fresh) {
    const r = apply(s.acc, s.op, cur)
    return { display: fmt(r), acc: r, op: k, fresh: true }
  }
  return { ...s, acc: cur, op: k, fresh: true }
}
const KEYMAP: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷', Enter: '=', '=': '=', Backspace: '⌫', Delete: 'C', c: 'C', C: 'C', '.': '.', ',': '.' }

export default function App() {
  const webgl = WEBGL
  const [fontsReady, setFontsReady] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [active, setActive] = useState(0)
  const [dialog, setDialog] = useState(false)
  const [vanT, setVanT] = useState(0.12)
  const [sims, setSims] = useState([false, false, false, false])
  const [calc, setCalc] = useState(calc0)
  const [pressed, setPressed] = useState('')
  const [tagKick, setTagKick] = useState(0)
  const [pins, setPins] = useState([0, 3, 1, 0])
  const sections = useRef<HTMLElement[]>([])

  useEffect(() => {
    fontsOrTimeout.then(() => setFontsReady(true))
    const onReady = () => {
      if (!performance.getEntriesByName('scene-ready').length) performance.mark('scene-ready')
      setSceneReady(true)
    }
    addEventListener('scene:ready', onReady)
    // nəsə ilişsə belə, səhnə 10 saniyədən sonra göstərilir
    const t = setTimeout(onReady, 10000)
    return () => {
      removeEventListener('scene:ready', onReady)
      clearTimeout(t)
    }
  }, [])

  // sürüşdürmə → kamera mövqeyi
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    scroll.reduced = mq.matches
    const onMq = () => (scroll.reduced = mq.matches)
    mq.addEventListener('change', onMq)
    let raf = 0
    const update = () => {
      raf = 0
      const line = scrollY + innerHeight * 0.5
      const centers = sections.current.map((el) => el.offsetTop + el.offsetHeight / 2)
      let p = 0
      if (line <= centers[0]) p = 0
      else if (line >= centers[centers.length - 1]) p = centers.length - 1
      else {
        const i = centers.findIndex((c, j) => line >= c && line < centers[j + 1])
        p = i + (line - centers[i]) / (centers[i + 1] - centers[i])
      }
      scroll.p = p
      const a = Math.round(p)
      scroll.active = a
      setActive(a)
      window.dispatchEvent(new Event('scene:invalidate'))
    }
    const onScroll = () => (raf ||= requestAnimationFrame(update))
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  const pressCalc = useCallback((k: string) => {
    setCalc((s) => calcReduce(s, k))
    setPressed(k)
    setTimeout(() => setPressed((p) => (p === k ? '' : p)), 120)
  }, [])

  // Nummix bölməsində klaviaturadan yazmaq olur
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (scroll.active !== 4 || dialog || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof Element && e.target.closest('input, textarea, button, a')) return
      const k = /^\d$/.test(e.key) ? e.key : KEYMAP[e.key]
      if (!k) return
      e.preventDefault()
      pressCalc(k)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [dialog, pressCalc])

  const openElustu = useCallback(() => {
    scroll.focus = true
    window.dispatchEvent(new Event('scene:invalidate'))
    setTimeout(() => setDialog(true), scroll.reduced || !webgl ? 0 : 750)
  }, [webgl])
  const closeElustu = useCallback(() => {
    setDialog(false)
    scroll.focus = false
    window.dispatchEvent(new Event('scene:invalidate'))
  }, [])

  const toggleSim = useCallback((i: number) => setSims((s) => s.map((v, j) => (j === i ? !v : v))), [])
  const bumpPin = useCallback((i: number) => setPins((p) => p.map((v, j) => (j === i ? (v + 1) % 4 : v))), [])
  const kickTag = useCallback(() => setTagKick((k) => k + 1), [])
  const unlocked = pins.every((p, i) => p === PIN_TARGET[i])
  const reg = (i: number) => (el: HTMLElement | null) => {
    if (el) sections.current[i] = el
  }

  return (
    <>
      <a className="skip" href="#main">
        Məzmuna keç
      </a>
      <header className="top">
        <a href="#top" className="name">
          Məlahir Həsənov
        </a>
        <nav aria-label="Bölmələr">
          <a href="#elustu" aria-current={active === 1 ? 'true' : undefined}>
            Əlüstü
          </a>
          <a href="#isler" aria-current={active >= 2 && active <= 7 ? 'true' : undefined}>
            İşlər
          </a>
          <a href="#elaqe" aria-current={active === 8 ? 'true' : undefined}>
            Əlaqə
          </a>
        </nav>
      </header>

      <div className={`stage ${webgl ? '' : 'no-webgl'} ${sceneReady ? 'ready' : ''}`} aria-hidden>
        {/* 3D səhnə hazır olana qədər onun hazır şəkli görünür */}
        {webgl && (
          <picture className="poster">
            <source media="(max-aspect-ratio: 9/10)" srcSet="/img/poster-tall.jpg" />
            <img src="/img/poster-wide.jpg" alt="" decoding="async" fetchPriority="high" />
          </picture>
        )}
        {webgl && fontsReady && (
          <Suspense fallback={null}>
            <Scene
              vanT={vanT}
              setVanT={setVanT}
              sims={sims}
              toggleSim={toggleSim}
              calc={calc.display}
              calcPressed={pressed}
              pressCalc={pressCalc}
              tagKick={tagKick}
              kickTag={kickTag}
              pins={pins}
              bumpPin={bumpPin}
              openElustu={openElustu}
            />
          </Suspense>
        )}
      </div>

      <main id="main">
        <section id="top" ref={reg(0)} className="stop hero">
          <div className="copy">
            <p className="meta">Full-stack developer · 1 ildən artıq kommersiya təcrübəsi</p>
            <h1>
              Mən Məlahir.
              <span>İdeyanı işləyən məhsula çevirirəm: React ilə interfeysini, Node.js ilə arxasındakı sistemi qururam.</span>
            </h1>
            <ul className="facts">
              <li>
                <b>4</b> şirkət və startap
              </li>
              <li>
                <b>ERP</b>, mühasibat, usta platforması
              </li>
              <li>
                <b>Team Lead</b> təcrübəsi
              </li>
            </ul>
            <div className="actions">
              <a className="btn" href="#elustu">
                Əlüstünü sına
              </a>
              <a className="btn ghost" href="/Melahir-Hasanov-CV.pdf" download>
                CV-ni yüklə
              </a>
            </div>
            {!webgl && <img className="fallback-img" src="/img/melahir.webp" alt="Məlahir Həsənov" />}
          </div>
          <p className="scroll-hint" aria-hidden>
            Aşağı sürüşdür
          </p>
        </section>

        <section id="elustu" ref={reg(1)} className="stop">
          <div className="copy">
            <p className="meta">Öz məhsulum · Full-stack</p>
            <h2>Əlüstü</h2>
            <p>Kombi xarab olanda usta tapmaq çox vaxt tanışlara zəng etməklə bitir. Əlüstüdə problemi yazırsan, yaxınlıqdakı ustaları reytinqi və real yol məsafəsi ilə görürsən, sifariş verib gəlişini xəritədə canlı izləyirsən.</p>
            <p>İnterfeysi, API-ni və canlı izləməni özüm yazmışam: ideyadan buraxılışa qədər.</p>
            <label className="slider">
              <span>Ustanın yolu</span>
              <input type="range" min={0} max={100} value={Math.round(vanT * 100)} onChange={(e) => setVanT(Number(e.target.value) / 100)} />
              <small>{vanT > 0.97 ? 'Usta çatdı' : `~${Math.max(1, Math.round((1 - vanT) * 14))} dəqiqəyə çatır`}</small>
            </label>
            <div className="actions">
              <button className="btn" onClick={openElustu}>
                Burada sına
              </button>
              <a className="btn ghost" href="https://elustu.netlify.app" target="_blank" rel="noopener noreferrer">
                Yeni pəncərədə aç ↗
              </a>
            </div>
            {!webgl && <img className="fallback-img" src="/img/elustu-1.jpg" alt="Əlüstünün ana səhifəsi" />}
          </div>
        </section>

        <section id="isler" ref={reg(2)} className="stop">
          <div className="copy">
            <p className="meta">Front-End Developer · Mart 2026 – hazırda</p>
            <h2>CES Company</h2>
            <p>Tikinti şirkəti üçün genişmiqyaslı ERP sisteminin front-end hissəsini sıfırdan qururam: hazır dizayndan işləyən interfeysə, oradan da mürəkkəb backend ilə tam inteqrasiyaya qədər.</p>
            <p>Sistemin çox istifadəçisi var, ona görə kritik boşluqları tapıb bağlamaq da mənim işimdir.</p>
          </div>
        </section>

        <section ref={reg(3)} className="stop">
          <div className="copy">
            <p className="meta">Front-End Team Lead · Noyabr 2025 – Mart 2026</p>
            <h2>4 SIM Company</h2>
            <p>Front-end komandasına rəhbərlik etdim. Sistemin strukturunu qurdum, layihədə çıxan problemləri vaxtında həll etdim, yeni gələnləri qısa müddətdə işə alışdırdım.</p>
            <p>Dizayn, backend və DevOps komandaları arasında körpü oldum ki, hər kəs eyni məhsulu qursun.</p>
            <div className="actions">
              <button className="btn ghost" onClick={() => setSims((s) => (s.every(Boolean) ? [false, false, false, false] : [true, true, true, true]))}>
                {sims.every(Boolean) ? 'Kartları çıxar' : 'Kartları tax'}
              </button>
              <span className="note">{sims.filter(Boolean).length} / 4 yerində</span>
            </div>
          </div>
        </section>

        <section ref={reg(4)} className="stop">
          <div className="copy">
            <p className="meta">Backend Developer · Oktyabr 2025 – Aprel 2026 · Node.js</p>
            <h2>Nummix</h2>
            <p>Mühasibat proqramını sıfırdan quran startapda yeddi ay backend developer oldum. Arxitekturanın qurulmasında iştirak etdim və Node.js ilə əsas funksionallığı tamamladım.</p>
            <p>Front-end komandası ilə yanaşı işlədim ki, API ekrana rahat oturub işləsin.</p>
            <p className="note">
              Hesablayıcı işləyir: düymələrə bas və ya klaviaturadan yaz. <output aria-live="polite">{calc.display}</output>
            </p>
          </div>
        </section>

        <section ref={reg(5)} className="stop">
          <div className="copy">
            <p className="meta">Full-stack · Aprel – May 2025</p>
            <h2>PetHaven</h2>
            <p>Startap ideyasını bir gecədə işləyən veb tətbiqə çevirdim: dizayndan serverə qədər hər şeyi özüm qurdum.</p>
            <p>Gəncədə keçirilən Greentech-2 yarışmasında komandamızı bu tətbiqlə təmsil etdik.</p>
            <div className="actions">
              <a className="btn ghost" href="https://pethavenaz.netlify.app" target="_blank" rel="noopener noreferrer">
                pethavenaz.netlify.app ↗
              </a>
              <button className="btn ghost" onClick={kickTag}>
                Nişanı yellət
              </button>
            </div>
          </div>
        </section>

        <section ref={reg(6)} className="stop">
          <div className="copy">
            <p className="meta">Sərbəst sifariş</p>
            <h2>İlahiyyat</h2>
            <p>Real müştəri üçün sifariş: məscidin gündəlik azan vaxtları, ziyarətçinin adminə yazması və qalereya bir saytda.</p>
            <p>Azan vaxtlarını admin paneldən özləri gündəlik yeniləyirlər, proqramçıya ehtiyac qalmır.</p>
            <div className="actions">
              <a className="btn ghost" href="https://ilahiyyat.netlify.app" target="_blank" rel="noopener noreferrer">
                ilahiyyat.netlify.app ↗
              </a>
            </div>
          </div>
        </section>

        <section ref={reg(7)} className="stop">
          <div className="copy">
            <p className="meta">İnformasiya təhlükəsizliyi · AMİU, 2022 – 2026</p>
            <h2>Təhlükəsiz kod</h2>
            <p>İnformasiya təhlükəsizliyi üzrə bakalavram və Cyber-Time-da beş aylıq bootcamp keçmişəm. Ona görə təhlükəsizliyi sonraya saxlamıram.</p>
            <p>Yazdığım sistemi buraxılışdan əvvəl Burp Suite ilə özüm yoxlayıram ki, boşluğu istifadəçi yox, mən tapım.</p>
            <p className="note">Kilidi aç: hər pinin sarı ilə boz hissəsinin sərhədini qırmızı xəttə gətir.</p>
            <div className="pins" role="group" aria-label="Kilidin pinləri">
              {pins.map((p, i) => (
                <button key={i} className={`pin ${p === PIN_TARGET[i] ? 'ok' : ''}`} onClick={() => bumpPin(i)} aria-label={`Pin ${i + 1}, səviyyə ${p}`}>
                  {i + 1}
                </button>
              ))}
              <span className="note" aria-live="polite">
                {unlocked ? 'Açıldı.' : 'Bağlıdır'}
              </span>
            </div>
          </div>
        </section>

        <section id="elaqe" ref={reg(8)} className="stop contact">
          <div className="copy">
            <h2>Növbəti məhsulu birlikdə quraq.</h2>
            <p>Full-stack və ya front-end vakansiya, sərbəst sifariş, yaxud startap ideyası: e-poçtla yazın.</p>
            <p className="stack">React · TypeScript · Redux Toolkit · Node.js · Express · MongoDB · SQL · Tailwind · Burp Suite</p>
            <div className="actions">
              <a className="btn" href="mailto:mlaherohsnv@gmail.com">
                mlaherohsnv@gmail.com
              </a>
              <a className="btn ghost" href="https://github.com/melahirhasanov" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a className="btn ghost" href="https://linkedin.com/in/məlahir-həsənov-626a22338" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="btn ghost" href="/Melahir-Hasanov-CV.pdf" download>
                CV-ni yüklə
              </a>
            </div>
          </div>
          <footer>© 2026 Məlahir Həsənov</footer>
        </section>
      </main>

      <ElustuDialog open={dialog} onClose={closeElustu} />
    </>
  )
}
