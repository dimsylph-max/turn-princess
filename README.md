# おひめさま カードめくり（turn-princess）

5歳の姪っ子さん向けの坊主めくり。スマホ（iPhone Safari）でホーム画面に追加して遊ぶPWA。

## 遊び方
- 自分の番：山札の札を**上にシュッとはじく**（タップでもめくれる）。強くはじくほど高く飛んで多く回る
- 姫：場にたまった札をぜんぶもらえる
- 坊主：鐘がゴーンと鳴って、持っている札がぜんぶ場へ（ふつうの坊主めくりのルール）
- 「おひめさまを かく」：スマホに指で描いた絵が姫の札になり、山札に混ざる（1人1枚、いちばん新しい絵は毎回入る。12枚まで）。絵はその端末の中だけに保存し、どこにも送らない
- 山札がなくなったら、札がいちばん多い人のかち

## ファイル
| ファイル | 中身 |
|---|---|
| `index.html` | 画面の骨組み |
| `style.css` | 見た目・アニメーション |
| `cards.js` | 札・裏の顔の絵（SVG）。**絵を差し替えるときはここだけ** |
| `game.js` | ゲームの流れ。いちばん上の `RULES` と `COMS` でルールやCOMの性格を調整 |
| `draw.js` / `draw.css` | お絵かき画面と、描いた絵を札にするしくみ。色は `COLORS`、線の太さは `PEN` |
| `docs/draw-check.html` | 開発用：お絵かきの自動テストと、最後まで自動で遊ぶ確認ページ |
| `assets/` | どうぶつのシルエットと絵本風の絵（Museのアートから縮小） |
| `manifest.webmanifest` / `sw.js` / `icons/` | ホーム画面に追加・オフライン用 |
| `flip-prototype.html` | Museが作っためくり試作（比較用に残置） |

## 公開（Cloudflare Pages）
ビルド不要の静的サイト。Cloudflare Pages でこのリポジトリをつなぎ、
- Framework preset：None
- Build command：空欄
- Build output directory：`/`

mainへのpushで本番、ほかのブランチへのpushでプレビューURLが自動で作られる。
- 本番URL：https://turn-princess.pages.dev/ （mainの中身を表示）
- アイコンやJSを直したら `sw.js` の `CACHE` の番号を上げると、ホーム画面のアプリにも反映されやすい
