// Draws the link-preview image (1200x630) to public/og-image.png.
// Run when the wording changes: node scripts/og-image.mjs [regular-font] [bold-font]
// Default fonts: BIZ UDGothic (SIL Open Font License) from Windows, via the WSL path.
// Static (non-variable) fonts are needed: the renderer can't pick weights from a variable font.
import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const fontFiles = [
  process.argv[2] ?? '/mnt/c/Windows/Fonts/BIZ-UDGothicR.ttc',
  process.argv[3] ?? '/mnt/c/Windows/Fonts/BIZ-UDGothicB.ttc',
]
for (const file of fontFiles) {
  if (!fs.existsSync(file)) {
    console.error(`og-image: font not found: ${file}`)
    process.exit(1)
  }
}
const family = 'BIZ UDGothic'

// The five trait colors, as in src/theme.ts.
const dots = ['#f43f5e', '#f59e0b', '#14b8a6', '#65a30d', '#3b82f6']

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f8fafc" />
  <rect x="48" y="48" width="1104" height="534" rx="40" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
  ${dots.map((c, i) => `<circle cx="${120 + i * 34}" cy="138" r="11" fill="${c}" />`).join('')}
  <text x="310" y="149" font-family="${family}" font-weight="700" font-size="34" fill="#334155">性格検査トレーニング</text>
  <text x="104" y="290" font-family="${family}" font-weight="700" font-size="78" fill="#0f172a">あなたの回答、</text>
  <text x="104" y="392" font-family="${family}" font-weight="700" font-size="78" fill="#0f172a">採用担当にはどう見える？</text>
  <text x="104" y="490" font-family="${family}" font-weight="400" font-size="34" fill="#475569">就活・転職の性格検査対策｜無料・登録不要</text>
</svg>`

const png = new Resvg(svg, {
  font: { fontFiles, loadSystemFonts: false, defaultFontFamily: family },
  fitTo: { mode: 'width', value: 1200 },
})
  .render()
  .asPng()

fs.writeFileSync('public/og-image.png', png)
console.log(`og-image: wrote public/og-image.png (${png.length} bytes)`)
