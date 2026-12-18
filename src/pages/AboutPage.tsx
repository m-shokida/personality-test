import { pages } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'
import { Article, ExternalLink, Section } from '../components/Article'
import { domains } from '../data/ipip-neo-120'
import aboutImage from '../assets/about-image.webp'

export default function AboutPage() {
  useDocumentTitle(pages.about.title)
  return (
    <>
      <Article title="ミエカタについて">
        <Section title="このツールの目的">
          <p>
            就職や転職の選考で受ける性格検査に備えるための練習ツールです。自分の回答が採用担当からどう見えやすいか、答えが食い違っていないか、目立つ答え方のクセがないかを、本番の前に確かめられます。
          </p>
          <p>
            SPIや玉手箱など、特定の市販検査の問題や判定方法を再現したものではありません。当サイトは、市販の性格検査やその発行元とは関係ありません。
          </p>
        </Section>

        <Section title="何を測るか">
          {/* Beside the text on wider screens, above it on phones. */}
          <figure className="mx-auto w-48 md:float-right md:mb-2 md:ml-8 md:w-60">
            <img
              src={aboutImage}
              alt="ビッグファイブの図が書かれたホワイトボードの前に立つ研究者のイメージ"
              width={640}
              height={853}
              loading="lazy"
              className="w-full rounded-2xl ring-1 ring-slate-200"
            />
            <figcaption className="mt-2 text-center text-xs text-slate-500">画像はイメージです</figcaption>
          </figure>
          <p>
            心理学で広く使われている「ビッグファイブ（5因子モデル）」にもとづき、性格を5つの軸と、その下にある29の側面から見ます。
          </p>
          <p>
            ビッグファイブでは本来「神経症傾向」と呼ばれる軸を、このツールでは反対向きにして「情緒の安定」として表しています。5つの軸がどれも「高いほど採用担当から評価されやすい」向きにそろうので、結果を読みやすくするためです。その下の6つの側面も、同じように反対向きの名前（例：「怒り」→「穏やかさ」）にしています。
          </p>
          <ul className="space-y-1">
            {domains.map((d) => (
              <li key={d.id}>
                ・<span className="font-bold">{d.ja}</span>：{d.description}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="使っている質問">
          <p>
            質問は、Johnson（2014）が作成した IPIP-NEO-120 にもとづいています。IPIP（International
            Personality Item Pool）は、研究や実用のために誰でも自由に使えるよう公開されている、性格検査の質問集です。
          </p>
          <p>
            原版は120問ですが、開放性の側面「価値観の自由さ」の4問は除いて、116問にしています。支持する政党などを尋ねる質問が含まれており、採用選考では思想・信条を尋ねないよう国が求めていて、実際の選考の性格検査でも問われないためです。そのため、開放性の点数は原版と完全には一致しません。
          </p>
        </Section>

        <Section title="日本語訳について">
          <p>
            日本語訳は当サイトが英語の原文から独自に作成したものです。日本語版として、原文と同じ精度で測れるかどうかの検証はしていません。
          </p>
        </Section>

        <Section title="点数の見方">
          <p>
            点数は、各質問への回答（1〜5）の平均です。他の人と比べた順位や偏差値ではなく、あなたの中でどの性格が高めか・低めかを見るための目安です。平均が3.5以上を「高め」、2.5以下を「低め」としています。
          </p>
          <p>
            「採用担当からの見え方」や「答え方のクセ」は、性格検査について一般に言われている傾向をもとにした目安です。どの性格も、それだけで高いほうが良い・低いほうが悪いというものではなく、職種や企業によって求められる性格は変わります。
          </p>
        </Section>

        <Section title="ご利用にあたって">
          <ul className="space-y-1">
            <li>・選考の結果を保証するものではありません。</li>
            <li>・医学的・心理学的な診断ではありません。</li>
            <li>・心身の不調が気になる場合は、医療機関などの専門家にご相談ください。</li>
            <li>・採用や選考など、他の人を評価する目的には使わないでください。</li>
          </ul>
        </Section>

        <Section title="参考文献">
          <ul className="space-y-2 text-sm">
            <li>
              Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a
              120-item public domain inventory: Development of the IPIP-NEO-120.{' '}
              <i>Journal of Research in Personality, 51</i>, 78–89.
            </li>
            <li>
              Goldberg, L. R., et al. (2006). The international personality item pool and the
              future of public-domain personality measures.{' '}
              <i>Journal of Research in Personality, 40</i>, 84–96.
            </li>
            <li>
              International Personality Item Pool:{' '}
              <ExternalLink href="https://ipip.ori.org/">https://ipip.ori.org/</ExternalLink>
            </li>
          </ul>
        </Section>
      </Article>
    </>
  )
}
