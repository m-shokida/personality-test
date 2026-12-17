import { pages } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'
import { Article, Section } from '../components/Article'

export default function PrivacyPage() {
  useDocumentTitle(pages.privacy.title)
  return (
    <>
      <Article title="プライバシーポリシー" lead="あなたの回答は、この端末の外には送信されません。">
        <Section title="回答の取り扱い">
          <p>
            検査の回答と結果は、お使いの端末のブラウザの中だけで採点されます。回答や結果がサーバーに送信されることはなく、運営者が見ることもできません。
          </p>
        </Section>

        <Section title="端末への保存">
          <p>
            途中でページを閉じても履歴ページから続きを再開できるよう、回答をブラウザの保存領域（localStorage）に保存しています。保存した回答は、この端末とブラウザの中にだけ残ります。
          </p>
          <p>
            また、終わった検査の回答を「過去の結果」として、最大20回分保存しています。これもこの端末の中だけに保存され、送信されません。
          </p>
          <p>
            途中の回答は、検査をはじめるときに「最初からはじめる」を選ぶと消去されます。過去の結果は、履歴ページの「過去の結果をすべて削除する」で消去できます。ブラウザの設定から、このサイトのデータを削除しても、すべて消去できます。
          </p>
        </Section>

        <Section title="アクセス情報">
          <p>
            本サイトを配信するサーバーでは、一般的なWebサイトと同様に、アクセス日時、IPアドレス、ブラウザの種類などが記録される場合があります。これらはサイトの運用と安全の確保のためにのみ使われます。
          </p>
        </Section>

        <Section title="Cookie、アクセス解析、広告">
          <p>
            現在、本サイトはCookie、アクセス解析ツール、広告を使用していません。導入する場合は、事前にこのポリシーを改定し、利用するサービスと取得する情報をここに記載します。
          </p>
        </Section>

        <Section title="ポリシーの改定">
          <p>このポリシーは必要に応じて改定することがあります。改定した場合は、このページでお知らせします。</p>
        </Section>

        <p className="text-sm text-slate-500">制定日：2026年12月17日</p>
      </Article>
    </>
  )
}
