import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '../navigation'
import {
  consistency,
  CONSISTENCY_TARGET,
  consistencyRating,
  level,
  levelLabel,
  showsCaution,
  responseStyle,
  STYLE_LIMITS,
  type Level,
  type Rating,
  type ScoredItem,
} from '../analysis'
import { choices, domains, facets, type DomainId, type FacetId, type Item } from '../data/ipip-neo-120'
import { domainText, domainWords, facetText, facetTip } from '../data/interpretation'
import { formatDate, type HistoryEntry } from '../history'
import { effectiveKey, score, type Answers } from '../scoring'
import { domainTheme } from '../theme'
import DomainBadge from './DomainBadge'
import RadarChart from './RadarChart'

interface Props {
  items: Item[]
  answers: Answers
  /** Set when a past result is shown instead of the latest one. */
  viewing: HistoryEntry | null
  history: HistoryEntry[]
  onView: (id: string | null) => void
  /**
   * Set when there is no finished current attempt (a past result was opened from the history page).
   * Then the page offers a way back instead of "show latest" or "restart".
   */
  onBack?: () => void
  onDeleteHistory: () => void
  onRestart: () => void
}

// Map a mean (1-5) to a bar width.
const percent = (mean: number) => `${((mean - 1) / 4) * 100}%`

const levelChip: Record<Level, string> = {
  high: 'bg-slate-800 text-white',
  mid: 'bg-slate-200 text-slate-700',
  low: 'bg-white text-slate-700 ring-1 ring-slate-300',
}

function Card({ id, title, children, className = '' }: { id?: string; title?: string; children: ReactNode; className?: string }) {
  return (
    <div id={id} className={`scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6 ${className}`}>
      {title && <h2 className="mb-3 font-bold">{title}</h2>}
      {children}
    </div>
  )
}

const ratingStyle: Record<Rating, { label: string; text: string; bar: string }> = {
  good: { label: '高い', text: 'text-emerald-600', bar: 'bg-emerald-400' },
  fair: { label: 'やや低め', text: 'text-amber-600', bar: 'bg-amber-400' },
  poor: { label: '低い', text: 'text-rose-600', bar: 'bg-rose-400' },
}

interface StyleMeterProps {
  label: string
  /** What the share counts. */
  note: string
  value: number
  limit: number
  warning: string
}

function StyleMeter({ label, note, value, limit, warning }: StyleMeterProps) {
  const over = value > limit
  return (
    <li>
      <div className="flex justify-between text-sm">
        <span className="text-slate-700">
          {label}
          {over && <span className="ml-2 text-xs font-bold text-rose-600">注意</span>}
        </span>
        <span className={`font-bold tabular-nums ${over ? 'text-rose-600' : 'text-slate-600'}`}>
          {Math.round(value * 100)}%
        </span>
      </div>
      <div className="relative mt-1 h-2 rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${over ? 'bg-rose-400' : 'bg-emerald-400'}`}
          style={{ width: `${value * 100}%` }}
        />
        {/* Where the warning starts. */}
        <div className="absolute -top-1 h-4 w-0.5 bg-slate-400" style={{ left: `${limit * 100}%` }} />
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{note}</p>
      {over && <p className="mt-1 text-xs leading-relaxed text-rose-700">{warning}</p>}
    </li>
  )
}

function ContradictionRow({ scored }: { scored: ScoredItem }) {
  const { item, answer } = scored
  return (
    <li className="flex items-start justify-between gap-3">
      <span className="text-slate-700">
        {effectiveKey(item) === -1 && (
          <span className="mr-1 rounded bg-slate-200 px-1 text-[11px] font-bold text-slate-600">逆</span>
        )}
        {item.ja}
      </span>
      <span className="shrink-0 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
        {choices.find((c) => c.value === answer)?.ja}
      </span>
    </li>
  )
}

export default function Result({ items, answers, viewing, history, onView, onBack, onDeleteHistory, onRestart }: Props) {
  const [confirmRestart, setConfirmRestart] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const scores = score(items, answers)
  const check = consistency(items, answers)
  const style = responseStyle(items, answers)
  const means = Object.fromEntries(domains.map((d) => [d.id, scores.domains[d.id].mean])) as Record<
    DomainId,
    number
  >

  // Facets for interview advice: the highest as strengths, the lowest as points to explain.
  // At most one per domain, so the advice covers different sides of the person.
  const facetIds = Object.keys(scores.facets) as FacetId[]
  const pickFacets = (lv: 'high' | 'low') => {
    const usedDomains = new Set<DomainId>()
    return facetIds
      .map((id) => ({ id, mean: scores.facets[id]!.mean }))
      .filter(({ mean }) => level(mean) === lv)
      .sort((a, b) => (lv === 'high' ? b.mean - a.mean : a.mean - b.mean))
      .filter(({ id }) => {
        const domain = id[0] as DomainId
        if (usedDomains.has(domain)) return false
        usedDomains.add(domain)
        return true
      })
      .slice(0, 3)
  }
  const strongFacets = pickFacets('high')
  const weakFacets = pickFacets('low')

  const rating = ratingStyle[consistencyRating(check.percent)]

  const styleOk =
    style.extreme <= STYLE_LIMITS.extreme &&
    style.neutral <= STYLE_LIMITS.neutral &&
    style.desirable <= STYLE_LIMITS.desirable

  // --- The conclusion at the top: how recruiters tend to see these answers. ---
  const levels = domains.map((d) => ({ id: d.id, mean: means[d.id], level: level(means[d.id]) }))
  const strengths = levels.filter((l) => l.level === 'high').map((l) => `「${domainWords[l.id].strength}」`)
  // At most two cautions, the lowest first, so a low result doesn't read as a list of faults.
  const lows = levels.filter((l) => l.level === 'low').sort((a, b) => a.mean - b.mean)
  const cautions = lows.slice(0, 2).map((l) => `「${domainWords[l.id].caution}」`)
  // With no high or low trait, the summary names the same items as the card below, so the two agree.
  const facetNames = (list: { id: FacetId }[]) => list.map(({ id }) => `「${facets[id].ja}」`).join('')
  // With no high item at all, name the person's own highest ones instead of saying "no strengths".
  const ownHighs = facetIds
    .map((id) => ({ id, mean: scores.facets[id]!.mean }))
    .sort((a, b) => b.mean - a.mean)
    .slice(0, 2)
  const strengthLine =
    strengths.length > 0
      ? `${strengths.join('')}と評価されやすいです。`
      : strongFacets.length > 0
        ? `5つの性格に目立って高いものはありませんが、細かい項目では${facetNames(strongFacets)}が高めです。`
        : `目立って高い項目はありませんが、あなたの中では${facetNames(ownHighs)}が比較的高めです。`
  const cautionLine =
    cautions.length > 0
      ? `${cautions.join('')}と見られやすいです。伝え方しだいで、強みにもなります。`
      : weakFacets.length > 0
        ? `5つの性格に目立って低いものはありませんが、細かい項目では${facetNames(weakFacets)}が低めです。伝え方を用意しておきましょう。`
        : '注意して見られやすい性格は、特に見当たりません。'
  // Domain cautions are explained in the five traits; facet ones in the card of features.
  const cautionTarget = cautions.length > 0 ? 'traits' : weakFacets.length > 0 ? 'features' : null
  // The most distinctive domains name the type; the strongest one gives the noun.
  const picks = levels
    .filter((l) => l.level !== 'mid')
    .sort((a, b) => Math.abs(b.mean - 3) - Math.abs(a.mean - 3))
    .slice(0, 3)
    .map((l) => domainWords[l.id][l.level === 'high' ? 'high' : 'low'])
  const typeName =
    picks.length === 0
      ? 'バランスのとれたタイプ'
      : picks.length === 1
        ? `${picks[0].noun}タイプ`
        : picks.length === 2
          ? `${picks[1].rentai}${picks[0].noun}タイプ`
          : `${picks[1].te}${picks[2].rentai}、${picks[0].noun}タイプ`

  const answerIssues = [
    ...(check.flagged.length > 0 && consistencyRating(check.percent) !== 'good'
      ? [`一貫性が${rating.label}です（${check.flagged.length}の側面で食い違い）。`]
      : []),
    ...(style.desirable > STYLE_LIMITS.desirable ? ['良く見せすぎの傾向があります。'] : []),
    ...(style.extreme > STYLE_LIMITS.extreme ? ['極端な答えが多めです。'] : []),
    ...(style.neutral > STYLE_LIMITS.neutral ? ['「どちらともいえない」が多めです。'] : []),
  ]
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  // With many contradictions, the type name can't be trusted much.
  const unreliable = consistencyRating(check.percent) === 'poor'

  // Extreme or too-favorable answers can make perfect consistency look unnatural.
  const styleWarned = style.extreme > STYLE_LIMITS.extreme || style.desirable > STYLE_LIMITS.desirable
  const looksGood = style.desirable > STYLE_LIMITS.desirable

  return (
    <section className="animate-fade-in">
      {viewing && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 px-5 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <span>{formatDate(viewing.finishedAt)} の結果を表示しています</span>
          {onBack ? (
            <button type="button" onClick={onBack} className="font-bold underline">
              履歴に戻る
            </button>
          ) : (
            <button type="button" onClick={() => onView(null)} className="font-bold underline">
              最新の結果に戻る
            </button>
          )}
        </div>
      )}

      {/* One column: summary, the five traits, then checks on how the test was answered. */}
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
            {unreliable && (
              <p className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-800">
                答えの食い違いが多いため、この結果は参考程度に見てください。
                <button type="button" onClick={() => scrollTo('answer-check')} className="ml-1 font-bold underline">
                  食い違った質問を見る →
                </button>
              </p>
            )}
            <h1 className="text-sm font-bold text-slate-500">採用担当からは、こう見えやすいです</h1>
            <p className="mt-2 text-2xl leading-snug font-bold text-balance text-slate-900 sm:text-3xl">「{typeName}」</p>
            <dl className="mt-6 space-y-4 text-sm leading-relaxed sm:text-base">
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 font-bold text-emerald-700">◎ 強み</dt>
                <dd className="text-slate-800">{strengthLine}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 font-bold text-amber-700">△ 注意</dt>
                <dd className="text-slate-800">
                  {cautionLine}
                  {cautionTarget && (
                    <button type="button" onClick={() => scrollTo(cautionTarget)} className="ml-2 font-bold underline">
                      伝え方を見る →
                    </button>
                  )}
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className={`w-16 shrink-0 font-bold ${answerIssues.length > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {answerIssues.length > 0 ? '! 回答' : '✓ 回答'}
                </dt>
                <dd className="text-slate-800">
                  {answerIssues.length > 0 ? answerIssues.join('') : '一貫した答え方ができています。'}
                  {answerIssues.length > 0 && (
                    <button type="button" onClick={() => scrollTo('answer-check')} className="ml-2 font-bold underline">
                      確認する →
                    </button>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <Card title="5つの性格のバランス">
            <RadarChart values={means} />
            <p className="mt-2 text-center text-xs leading-relaxed text-slate-500">
              外側ほど、採用担当から評価されやすい傾向があります。数値は1〜5の平均点で、他の人と比べた順位ではありません。
            </p>
          </Card>

          <Card id="features" title="あなたの特徴と伝え方">
            {strongFacets.length === 0 && weakFacets.length === 0 ? (
              <p className="text-sm text-slate-600">目立って高い項目も低い項目もなく、どの項目も平均的です。</p>
            ) : (
              <div className="space-y-6">
                {[
                  { title: '強み', list: strongFacets, high: true },
                  { title: '低めの項目', list: weakFacets, high: false },
                ]
                  .filter((group) => group.list.length > 0)
                  .map((group) => (
                    <div key={group.title}>
                      <h3 className="text-sm font-bold text-slate-500">{group.title}</h3>
                      <ol className="mt-3 space-y-5">
                        {group.list.map(({ id, mean }) => {
                          const domain = id[0] as DomainId
                          return (
                            <li key={id} className="flex items-start gap-3">
                              <DomainBadge id={domain} size="sm" />
                              <div className="flex-1">
                                <p className="flex flex-wrap items-center gap-2 font-bold">
                                  {facets[id].ja}
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${group.high ? levelChip.high : levelChip.low}`}
                                  >
                                    {group.high ? '高い' : '低い'}
                                  </span>
                                  <span className="text-xs font-normal text-slate-400 tabular-nums">{mean.toFixed(1)}</span>
                                </p>
                                <p className="mt-1 text-sm text-slate-600">{facetText[id][group.high ? 'high' : 'low']}</p>
                                <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                                  <span className="mr-1 text-xs font-bold text-slate-500">面接では</span>
                                  {facetTip[id][group.high ? 'high' : 'low']}
                                </p>
                              </div>
                            </li>
                          )
                        })}
                      </ol>
                    </div>
                  ))}
                <p className="text-xs leading-relaxed text-slate-500">
                  似た話にならないよう、1つの性格から1項目ずつ、強みは点数の高い順、低めの項目は低い順に、それぞれ3つまで選んでいます。
                </p>
              </div>
            )}
          </Card>

        </div>

        <div className="space-y-4 pt-6">
          <h2 id="answer-check" className="scroll-mt-24 text-lg font-bold">回答のチェック</h2>
          <Card>
            {/* The rating sits by the heading, so the number and its sentence read as one. */}
            <div className="mb-3 flex items-center gap-2">
              <h2 className="font-bold">回答の一貫性</h2>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${rating.text} ring-1 ring-current`}>
                {rating.label}
              </span>
            </div>
            <p className="flex flex-wrap items-baseline gap-x-1">
              <span className={`text-4xl font-bold tabular-nums ${rating.text}`}>{check.percent}%</span>
              <span className="text-sm text-slate-500">の側面で答えがそろっています</span>
            </p>
            <div className="relative mt-3 h-2 rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${rating.bar}`} style={{ width: `${check.percent}%` }} />
              {/* Target line */}
              <div className="absolute -top-1 h-4 w-0.5 bg-slate-400" style={{ left: `${CONSISTENCY_TARGET}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">縦線は目安の{CONSISTENCY_TARGET}%です。これ以上なら、一貫した回答と言えます。</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {check.flagged.length === 0
                ? styleWarned
                  ? '同じ性格を測る質問への答えが、すべてそろっています。ただし極端な答えが多いため、そろいすぎていて不自然に見えることもあります。'
                  : '同じ性格を測る質問への答えが、すべてそろっています。実際の検査でも、食い違いの少なさは信頼できる回答のしるしになります。'
                : `${check.flagged.length}の側面で、同じ性格を測る質問への答えが食い違っています。実際の検査でも食い違いは見られているので、どちらが本当の自分に近いかを考えておきましょう。`}
            </p>
            {check.flagged.length > 0 && (
              <details open className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm">
                <summary className="cursor-pointer font-bold text-slate-700">食い違った質問を見る</summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  各側面で、いちばん食い違っている2問を並べています。「逆」の付いた質問は反対の意味なので、答えも反対になるのが自然です。
                </p>
                <ul className="mt-3 space-y-3">
                  {check.flagged.map((f) => (
                    <li key={f.facet} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                      <p className="text-xs font-bold text-slate-500">{facets[f.facet].ja}</p>
                      <ul className="mt-2 space-y-2">
                        {f.pair.map((scored) => (
                          <ContradictionRow key={scored.item.num} scored={scored} />
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </Card>

          <Card title="答え方のクセ">
            {styleOk && (
              <p className="mb-3 text-sm text-slate-600">答え方に、目立つクセは見られません。</p>
            )}
            <ul className="space-y-4">
              <StyleMeter
                label="良く見せすぎ"
                note="企業が好みそうな側の端（「当てはまる」か「当てはまらない」）を選んだ質問の割合です。"
                value={style.desirable}
                limit={STYLE_LIMITS.desirable}
                warning="企業が好みそうな答えに偏っています。市販の検査にはこうした答え方を見抜く仕組みがあり、かえって信頼性が低いと判断されることがあります。"
              />
              <StyleMeter
                label="極端な答え"
                note="「当てはまらない」か「当てはまる」を選んだ質問の割合です。"
                value={style.extreme}
                limit={STYLE_LIMITS.extreme}
                warning={
                  looksGood
                    ? '極端な答えが多く、良く見せようとしていると見られることがあります。'
                    : '極端な答えが多いと、深く考えずに答えている、または自分を厳しく見すぎていると見られることがあります。'
                }
              />
              <StyleMeter
                label="「どちらともいえない」"
                note="「どちらともいえない」を選んだ質問の割合です。"
                value={style.neutral}
                limit={STYLE_LIMITS.neutral}
                warning="中間の答えが多いと人物像がつかみにくく、判断を避けていると見られることがあります。"
              />
            </ul>
            <p className="mt-3 text-xs text-slate-400">縦線は注意の目安です。線を超えると「注意」が付きます。</p>
          </Card>

          <h2 id="traits" className="scroll-mt-24 pt-6 text-lg font-bold">5つの性格と採用担当からの見え方</h2>
          {domains.map((domain) => {
            const mean = scores.domains[domain.id].mean
            const lv = level(mean)
            const text = domainText[domain.id][lv]
            const theme = domainTheme[domain.id]
            const domainFacets = facetIds.filter((id) => id.startsWith(domain.id))
            return (
              <div key={domain.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
                <div className={`flex items-center gap-3 p-5 ${theme.soft}`}>
                  <DomainBadge id={domain.id} />
                  <div className="flex-1">
                    <h3 className="font-bold">{domain.ja}</h3>
                    <p className="text-xs text-slate-500">{domain.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`block text-2xl font-bold ${theme.text}`}>{levelLabel[lv]}</span>
                    <span className="text-xs text-slate-400 tabular-nums">{mean.toFixed(1)} / 5</span>
                  </div>
                </div>
                <div className="space-y-3 p-5 text-sm leading-relaxed">
                  <p className="text-slate-700">{text.summary}</p>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-bold text-slate-500">採用担当からの見え方</p>
                    <p className="mt-1 text-slate-800">{text.view}</p>
                  </div>
                  {text.caution && showsCaution(lv, mean) && (
                    <div className="rounded-2xl bg-amber-50 p-3">
                      <p className="text-xs font-bold text-amber-700">注意点</p>
                      <p className="mt-1 text-slate-800">{text.caution}</p>
                    </div>
                  )}
                  <div className="rounded-2xl bg-emerald-50 p-3">
                    <p className="text-xs font-bold text-emerald-700">伝え方</p>
                    <p className="mt-1 text-slate-800">{text.advice}</p>
                  </div>
                </div>
                <details className="border-t border-slate-100">
                  <summary className="cursor-pointer px-5 py-3 text-sm font-bold text-slate-600 hover:text-slate-900">
                    くわしく見る（{domainFacets.length}項目）
                  </summary>
                  <ul className="grid gap-x-6 gap-y-3 px-5 pb-5 sm:grid-cols-2">
                    {domainFacets.map((id) => {
                      const facetMean = scores.facets[id]!.mean
                      return (
                        <li key={id}>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-700">{facets[id].ja}</span>
                            <span className="font-bold tabular-nums text-slate-600">{facetMean.toFixed(1)}</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${theme.bar}`} style={{ width: percent(facetMean) }} />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </details>
              </div>
            )
          })}

          {history.length > 0 && (
            <Card title="過去の結果">
              <ul className="divide-y divide-slate-100">
                {history.map((entry) => {
                  const s = score(items, entry.answers)
                  const current = viewing ? viewing.id === entry.id : entry.id === history[0].id
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => onView(!onBack && entry.id === history[0].id ? null : entry.id)}
                        disabled={current}
                        className="flex w-full flex-wrap items-center justify-between gap-2 py-3 text-left text-sm hover:bg-slate-50 disabled:cursor-default disabled:hover:bg-transparent"
                      >
                        <span className={current ? 'font-bold' : 'text-slate-600'}>
                          {formatDate(entry.finishedAt)}
                          {current && <span className="ml-2 text-xs text-slate-500">表示中</span>}
                        </span>
                        <span className="flex gap-2">
                          {domains.map((d) => (
                            <span key={d.id} className={`text-xs font-bold tabular-nums ${domainTheme[d.id].text}`}>
                              {domainTheme[d.id].mark}
                              {s.domains[d.id].mean.toFixed(1)}
                            </span>
                          ))}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-3 text-right text-xs">
                {confirmDelete ? (
                  <span className="inline-flex items-center gap-3">
                    <span className="text-slate-600">過去の結果をすべて削除しますか？</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteHistory()
                        setConfirmDelete(false)
                      }}
                      className="font-bold text-rose-600"
                    >
                      削除する
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(false)} className="text-slate-500">
                      やめる
                    </button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(true)} className="text-slate-400 hover:text-rose-600">
                    過去の結果をすべて削除
                  </button>
                )}
              </div>
            </Card>
          )}

          <p className="text-xs leading-relaxed text-slate-400">
            質問は IPIP-NEO-120（Johnson, 2014）より。日本語訳は独自のもので、精度は検証されていません。見え方の解説は一般的な傾向にもとづく目安で、SPIなど特定の検査の判定を再現したものではありません。医学的な診断ではありません。
            <Link to={paths.about} className="underline">
              詳しくはこちら
            </Link>
          </p>

          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-full rounded-2xl bg-navy-700 py-4 font-bold text-white transition hover:bg-navy-600"
            >
              履歴に戻る
            </button>
          ) : confirmRestart ? (
            <div className="rounded-3xl bg-white p-5 ring-2 ring-slate-300">
              <p className="font-bold">最初からやり直しますか？</p>
              <p className="mt-1 text-sm text-slate-600">今回の結果は「過去の結果」に保存されていて、あとから見られます。</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  className="rounded-2xl border-2 border-slate-200 py-3 font-bold text-slate-700 hover:border-slate-300"
                >
                  やめる
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="rounded-2xl bg-navy-700 py-3 font-bold text-white hover:bg-navy-600"
                >
                  やり直す
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              className="w-full rounded-2xl border-2 border-slate-200 bg-white py-4 font-bold text-slate-700 transition hover:border-slate-300"
            >
              もう一度やる
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
