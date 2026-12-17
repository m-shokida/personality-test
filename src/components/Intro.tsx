import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { CONSISTENCY_TARGET, STYLE_LIMITS } from '../analysis'
import { domains, facets, type FacetId } from '../data/ipip-neo-120'
import { domainText, facetText, facetTip } from '../data/interpretation'
import Icon from './Icon'

interface Props {
  /** Number of questions. */
  count: number
  /** The top page always starts a new attempt; resuming is done from the history page. */
  onStart: () => void
}

/** Bands run edge to edge; side padding matches the layout's. */
const band = 'px-4 py-12 sm:px-6 md:py-20'
/** Content inside a band: the same width as the header, centered. */
const inner = 'mx-auto w-full max-w-6xl'

/** The start button in the hero. */
function StartButton({ onStart }: { onStart: () => void }) {
  return (
    <button
      type="button"
      onClick={onStart}
      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-700 px-12 py-4 text-lg font-bold text-white transition hover:bg-navy-600 active:scale-[0.99] sm:w-auto"
    >
      検査をはじめる
      <Icon name="arrow" className="size-5" />
    </button>
  )
}

/** The closing call to action: why the result can be trusted, then the button. */
function ClosingBand({ onStart }: { onStart: () => void }) {
  return (
    <section className={`${band} bg-navy-900 text-white`}>
      <div className={inner}>
        <div className="md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <h2 className="text-2xl leading-snug font-bold text-balance md:text-3xl">
              採用担当にどう見えるか、選考の前に確かめておきましょう。
            </h2>
            <ul className="mt-5 space-y-2 text-sm text-navy-100 md:text-base">
              <li className="flex gap-2">
                <Icon name="book" className="mt-0.5 size-5 shrink-0 text-navy-200" />
                <span>心理学の研究で使われている、公開の質問集（IPIP）をもとにしています。</span>
              </li>
              <li className="flex gap-2">
                <Icon name="lock" className="mt-0.5 size-5 shrink-0 text-navy-200" />
                <span>回答は端末の中だけで採点され、どこにも送信されません。</span>
              </li>
            </ul>
          </div>
          <div className="mt-8 shrink-0 md:mt-0">
            <button
              type="button"
              onClick={onStart}
              className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-white py-3 pr-3 pl-8 font-bold text-navy-900 transition hover:bg-navy-50 md:w-auto"
            >
              さっそく試してみる
              <span className="flex size-9 items-center justify-center rounded-xl bg-navy-700 text-white transition group-hover:translate-x-0.5">
                <Icon name="arrow" className="size-4" />
              </span>
            </button>
          </div>
        </div>
        <p className="mt-12 text-xs leading-relaxed text-navy-200">
          SPIなど特定の検査の問題や判定を再現したものではありません。
          <Link to="/about" className="ml-1 underline hover:text-white">
            この検査について
          </Link>
        </p>
      </div>
    </section>
  )
}

// --- A made-up person's result, built from the same data and wording the real result page uses. ---

/** The sample person's agreeableness score, shown on the trait card. */
const sampleAgreeableness = 4.1
// Grouped as on the result page: strengths highest first, low items lowest first, one per trait.
const sampleFacets: { title: string; high: boolean; list: { id: FacetId; mean: number }[] }[] = [
  { title: '強み', high: true, list: [{ id: 'A3', mean: 4.5 }, { id: 'C5', mean: 4.2 }] },
  { title: '低めの項目', high: false, list: [{ id: 'E3', mean: 1.8 }] },
]
const sampleConsistency = 94
const sampleStyle = [
  { label: '良く見せすぎ', value: 0.28, limit: STYLE_LIMITS.desirable },
  { label: '極端な答え', value: 0.22, limit: STYLE_LIMITS.extreme },
  { label: '「どちらともいえない」', value: 0.18, limit: STYLE_LIMITS.neutral },
]

/** A white panel styled like a card on the result page. */
function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6 ${className}`}>{children}</div>
}

/** Feature 1: one trait in detail, as on the result page. */
function TraitScreen() {
  const text = domainText.A.high
  const domain = domains.find((d) => d.id === 'A')!
  return (
    <Screen>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-bold text-navy-900">{domain.ja}</p>
          <p className="mt-0.5 text-xs text-slate-500">{domain.description}</p>
        </div>
        <div className="shrink-0 text-right">
          <span className="block text-2xl font-bold text-navy-900">高め</span>
          <span className="text-xs text-slate-400 tabular-nums">{sampleAgreeableness.toFixed(1)} / 5</span>
        </div>
      </div>
      <div className="mt-4 space-y-3 text-sm leading-relaxed">
        <p className="text-slate-700">{text.summary}</p>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs font-bold text-slate-500">採用担当からの見え方</p>
          <p className="mt-1 text-slate-800">{text.view}</p>
        </div>
        {/* At 4.1 the result page shows no caution (only from 4.5), so the sample shows the advice. */}
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs font-bold text-slate-500">伝え方</p>
          <p className="mt-1 text-slate-800">{text.advice}</p>
        </div>
      </div>
    </Screen>
  )
}

/** Feature 2: strengths and low items, each with interview advice. */
function InterviewScreen() {
  return (
    <Screen>
      <p className="font-bold text-navy-900">あなたの特徴と伝え方</p>
      <div className="mt-4 space-y-5">
        {sampleFacets.map((group) => (
          <div key={group.title}>
            <p className="text-xs font-bold text-slate-500">{group.title}</p>
            <ul className="mt-2 space-y-4">
              {group.list.map(({ id, mean }) => (
                <li key={id} className="text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-slate-800">
                    {facets[id].ja}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${group.high ? 'bg-navy-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300'}`}
                    >
                      {group.high ? '高い' : '低い'}
                    </span>
                    <span className="text-xs font-normal text-slate-400 tabular-nums">{mean.toFixed(1)}</span>
                  </p>
                  <p className="mt-1 text-slate-600">{facetText[id][group.high ? 'high' : 'low']}</p>
                  <p className="mt-2 rounded-xl bg-navy-50 px-3 py-2 text-slate-800">
                    <span className="mr-1 text-xs font-bold text-navy-700">面接では</span>
                    {facetTip[id][group.high ? 'high' : 'low']}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Screen>
  )
}

/** Feature 3: answer consistency and answering habits. */
function CheckScreen() {
  return (
    <div className="space-y-3">
      <Screen>
        <div className="flex items-center gap-2">
          <p className="font-bold text-navy-900">回答の一貫性</p>
          <span className="rounded-full px-2 py-0.5 text-xs font-bold text-navy-700 ring-1 ring-current">高い</span>
        </div>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-1">
          <span className="text-4xl font-bold text-navy-900 tabular-nums">{sampleConsistency}%</span>
          <span className="text-sm text-slate-500">の側面で答えがそろっています</span>
        </p>
        <div className="relative mt-3 h-2 rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-navy-700" style={{ width: `${sampleConsistency}%` }} />
          <div className="absolute -top-1 h-4 w-0.5 bg-slate-400" style={{ left: `${CONSISTENCY_TARGET}%` }} />
        </div>
      </Screen>
      <Screen>
        <p className="font-bold text-navy-900">答え方のクセ</p>
        <ul className="mt-3 space-y-3">
          {sampleStyle.map((m) => (
            <li key={m.label}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-700">{m.label}</span>
                <span className="font-bold text-slate-600 tabular-nums">{Math.round(m.value * 100)}%</span>
              </div>
              <div className="relative mt-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-slate-400" style={{ width: `${m.value * 100}%` }} />
                <div className="absolute -top-1 h-4 w-0.5 bg-slate-400" style={{ left: `${m.limit * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Screen>
    </div>
  )
}

const features: { label: string; title: string; more: string; screen: ReactNode }[] = [
  {
    label: '採用担当からの見え方',
    title: '採用担当にどう映るかがわかります。',
    more: '5つの性格それぞれについて、評価されやすい点と、注意して見られやすい点を説明します。',
    screen: <TraitScreen />,
  },
  {
    label: '面接での伝え方',
    title: '面接での伝え方までわかります。',
    more: '強みだけでなく低めの項目についても、面接での話し方まで示すのが、この検査の特徴です。',
    screen: <InterviewScreen />,
  },
  {
    label: '回答のチェック',
    title: '答え方のクセも確かめます。',
    more: '同じ性格を測る質問で答えが食い違っていないか、極端な答えや「良く見せすぎ」が多くないかを確かめます。',
    screen: <CheckScreen />,
  },
]

export default function Intro({ count, onStart }: Props) {
  return (
    // Bands run edge to edge and are told apart only by their background, so cancel the layout's padding.
    <div className="-mx-4 -my-6 animate-fade-in sm:-mx-6 md:-my-12">
      {/* First screen: the question and one button, centered. */}
      <section className={band}>
        <div className={inner}>
          <div className="mx-auto max-w-3xl text-center">
            {/* Two tones: the question, then who it is for, in gray. */}
            <h1 className="text-3xl leading-snug font-bold text-balance md:text-5xl md:leading-tight">
              <span className="text-navy-900">あなたの回答、採用担当にはどう見える？</span>
              <span className="text-slate-400">就活・転職の性格検査を受ける前に、一度試しておきましょう。</span>
            </h1>
            <div className="mt-8">
              <StartButton onStart={onStart} />
            </div>
            {/* Reassurance right under the button. */}
            <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-slate-600">
              <Icon name="pause" className="size-4 shrink-0 text-slate-500" />
              無料・登録不要・全{count}問（約15分）・途中で休んでもOK
            </p>
          </div>
        </div>
      </section>

      {/* Each feature: a label and a two-tone heading, next to the part of the result screen it describes. */}
      <section className={`${band} bg-white`}>
        <div className={`${inner} space-y-20 md:space-y-28`}>
          {features.map((f, i) => (
            <div key={f.label} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                <p className="text-sm font-bold text-navy-700">
                  <span className="mr-2 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  {f.label}
                </p>
                <h2 className="mt-3 text-2xl leading-snug font-bold text-balance md:text-4xl md:leading-tight">
                  <span className="text-navy-900">{f.title}</span>
                  <span className="text-slate-400">{f.more}</span>
                </h2>
              </div>
              <div className="rounded-3xl bg-slate-100 p-4 sm:p-8">{f.screen}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={band}>
        <div className={inner}>
          <h2 className="max-w-3xl text-2xl leading-snug font-bold text-balance md:text-4xl md:leading-tight">
            <span className="text-navy-900">5つの性格から、あなたを見ます。</span>
            <span className="text-slate-400">心理学で広く使われている「ビッグファイブ」という考え方です。</span>
          </h2>
          <dl className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            {domains.map((d) => (
              <div key={d.id} className="py-4 sm:grid sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6 sm:py-5">
                <dt className="font-bold text-navy-900 md:text-lg">{d.ja}</dt>
                <dd className="mt-1 leading-relaxed text-pretty text-slate-600 sm:mt-0 md:text-lg">{d.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ClosingBand onStart={onStart} />
    </div>
  )
}
