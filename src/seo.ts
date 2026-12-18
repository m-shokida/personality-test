// Page titles and descriptions, used both by the prerender script (static <head>)
// and by the pages themselves (document.title while the app runs).

export const SITE_NAME = 'ミエカタ'

/** Where the site is published. Used for canonical URLs and link-preview images (scripts/prerender.mjs). */
export const SITE_URL = 'https://job-personality-test.m-shokida.com'

export interface PageMeta {
  path: string
  title: string
  description: string
  /** Keep out of search results and the sitemap (pages with no content of their own). */
  noindex?: boolean
}

export const pages = {
  home: {
    path: '/',
    title: `${SITE_NAME}｜就活・転職の性格検査対策`,
    description:
      '性格検査の回答が採用担当にどう見えるかを、ビッグファイブにもとづく約15分の検査で確かめられる無料ツールです。回答の一貫性や答え方のクセもチェックできます。登録不要で使えます。',
  },
  examination: {
    path: '/examination',
    title: `検査｜${SITE_NAME}`,
    description: '性格検査の質問に答えるページです。',
    // Shows only the questions, from what this browser saved: nothing for search engines.
    noindex: true,
  },
  result: {
    path: '/result',
    title: `結果｜${SITE_NAME}`,
    description: 'この端末で受けた性格検査の結果です。',
    noindex: true,
  },
  history: {
    path: '/history',
    title: `履歴｜${SITE_NAME}`,
    description: 'この端末で受けた性格検査の記録です。途中の検査の再開や、過去の結果の確認ができます。',
    // Shows only what this browser saved, so there is nothing for search engines to read.
    noindex: true,
  },
  about: {
    path: '/about',
    title: `${SITE_NAME}について`,
    description:
      'ミエカタの目的、使っている質問（IPIP-NEO-120）、結果の読み方と注意点をまとめています。',
  },
  privacy: {
    path: '/privacy',
    title: `プライバシーポリシー｜${SITE_NAME}`,
    description:
      'ミエカタのプライバシーポリシーです。回答はブラウザの中だけで採点され、サーバーには送信されません。保存するデータと消し方を説明します。',
  },
} satisfies Record<string, PageMeta>

/** Title for the quiz and result screens, which only exist in the running app. */
export const screenTitle = {
  guide: `検査をはじめる前に｜${SITE_NAME}`,
  quiz: (n: number, total: number) => `回答中（${n} / ${total}）｜${SITE_NAME}`,
  result: `結果｜${SITE_NAME}`,
}
