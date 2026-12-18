import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import type { FocusMode, LayoutContext } from '../focus'
import { paths } from '../navigation'
import { domains } from '../data/ipip-neo-120'
import { domainTheme } from '../theme'

function Logo() {
  return (
    <span className="flex items-center gap-2 font-bold text-slate-700">
      <span aria-hidden="true" className="flex gap-0.5">
        {domains.map((d) => (
          <span key={d.id} className={`size-2.5 rounded-full ${domainTheme[d.id].badge}`} />
        ))}
      </span>
      ミエカタ
    </span>
  )
}

const links = [
  { to: paths.top, label: '検査' },
  { to: paths.history, label: '履歴' },
  { to: paths.about, label: 'この検査について' },
  { to: paths.privacy, label: 'プライバシーポリシー' },
]

export default function Layout() {
  const [focus, setFocus] = useState<FocusMode | null>(null)

  // Each page opens at the top, as a separate page would.
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-800">
      <header className="px-4 pt-5 sm:px-6">
        {/* Same width as the page content, so the logo lines up with the text below. */}
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        {focus ? (
          <>
            <Logo />
            <button
              type="button"
              onClick={focus.onExit}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-white hover:text-slate-800"
            >
              中断する
            </button>
          </>
        ) : (
          <>
            <Link to={paths.top}>
              <Logo />
            </Link>
            <nav className="hidden gap-6 text-sm text-slate-500 md:flex">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end
                  className={({ isActive }) => (isActive ? 'font-bold text-slate-900' : 'hover:text-slate-800')}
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
        <Outlet context={{ setFocus } satisfies LayoutContext} />
      </main>
      {!focus && (
        <footer className="border-t border-slate-200 bg-white/60 py-6 text-center text-xs text-slate-500">
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-slate-800">
                {l.label}
              </Link>
            ))}
          </nav>
        </footer>
      )}
    </div>
  )
}
