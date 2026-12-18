import type { ReactNode } from 'react'

// Shared typography for text pages such as About and Privacy.
export function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    // 57.5rem: a fifth wider than max-w-3xl (48rem), still short of the page width (max-w-6xl).
    <article className="mx-auto max-w-230 animate-fade-in leading-relaxed">
      <div className="px-1 pt-2">
        <h1 className="text-2xl font-bold text-balance text-slate-900 md:text-3xl">{title}</h1>
      </div>
      {/* One white card holds every section; the sections themselves have no frame. */}
      <div className="mt-6 space-y-10 rounded-3xl bg-white p-6 ring-1 ring-slate-200 md:p-10">{children}</div>
    </article>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 border-l-4 border-slate-800 pl-3 text-lg font-bold">{title}</h2>
      <div className="flow-root space-y-3 text-slate-700">{children}</div>
    </section>
  )
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="break-all text-slate-900 underline">
      {children}
    </a>
  )
}
