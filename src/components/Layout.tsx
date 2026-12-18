import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { answeredCount, loadUnfinished } from '../attempt'
import { domains } from '../data/ipip-neo-120'
import { testItems as items } from '../data/test'
import type { FocusMode, LayoutContext } from '../focus'
import { paths, type ExaminationState } from '../navigation'
import type { Progress } from '../progress'
import { domainTheme } from '../theme'
import ResumeDialog from './ResumeDialog'

function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold text-navy-900 md:text-xl">
      <span aria-hidden="true" className="flex gap-0.5">
        {domains.map((d) => (
          <span key={d.id} className={`size-3 rounded-full ${domainTheme[d.id].badge}`} />
        ))}
      </span>
      ミエカタ
    </span>
  )
}

// The top page needs no link of its own: the logo goes there.
const headerLinks = [
  { to: paths.about, label: 'ミエカタについて' },
  { to: paths.privacy, label: 'プライバシーポリシー' },
]
// The history stays reachable from the footer (it is also where "stop" leads).
const footerLinks = [{ to: paths.history, label: '履歴' }, ...headerLinks]

export default function Layout() {
  const [focus, setFocus] = useState<FocusMode | null>(null)
  const navigate = useNavigate()

  // Each page opens at the top, as a separate page would.
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // The header stays at the top; once the page scrolls, a shadow separates it from the content.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The resume question is shared by every start button, so it lives here.
  const [unfinished, setUnfinished] = useState<Progress | null>(null)
  const startNew = () => {
    setUnfinished(null)
    navigate(paths.examination, { state: { fresh: true } satisfies ExaminationState })
  }
  const startExamination = () => {
    const saved = loadUnfinished()
    if (saved) setUnfinished(saved)
    else startNew()
  }

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-800">
      <header
        className={`sticky top-0 z-40 bg-slate-50/90 px-4 backdrop-blur transition-shadow sm:px-6 ${
          scrolled ? 'shadow-sm ring-1 ring-slate-200' : ''
        }`}
      >
        {/* Same width as the page content, so the logo lines up with the text below. */}
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4">
          {focus ? (
            <>
              <Logo />
              <button
                type="button"
                onClick={focus.onExit}
                className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-white hover:text-navy-900"
              >
                中断する
              </button>
            </>
          ) : (
            <>
              <Link to={paths.top}>
                <Logo />
              </Link>
              <nav className="hidden gap-6 text-[15px] text-slate-600 md:flex">
                {headerLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end
                    className={({ isActive }) => (isActive ? 'font-bold text-navy-900' : 'hover:text-navy-900')}
                  >
                    {l.label}
                  </NavLink>
                ))}
              </nav>
            </>
          )}
        </div>
      </header>
      <main className="flex w-full flex-1 flex-col px-4 py-6 sm:px-6 md:py-12">
        <Outlet context={{ setFocus, startExamination } satisfies LayoutContext} />
      </main>
      {!focus && (
        <footer className="border-t border-slate-200 bg-white/60 py-6 text-center text-xs text-slate-500">
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {footerLinks.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-navy-900">
                {l.label}
              </Link>
            ))}
          </nav>
        </footer>
      )}
      {unfinished && (
        <ResumeDialog
          answered={answeredCount(unfinished.answers)}
          total={items.length}
          onResume={() => {
            setUnfinished(null)
            navigate(paths.examination)
          }}
          onRestart={startNew}
          onCancel={() => setUnfinished(null)}
        />
      )}
    </div>
  )
}
