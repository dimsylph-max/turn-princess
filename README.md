# おひめさま カードめくり（turn-princess）

5歳の姪っ子さん向けの坊主めくり。スマホ（iPhone Safari）でホーム画面に追加して遊ぶPWA。

## 遊び方
- 自分の番：山札の札を**上にシュッとはじく**（タップでもめくれる）。強くはじくほど高く飛んで多く回る
- 姫：ゆりかごの札をぜんぶもらえる＋お世話アイテム（ミルク・おむつ・おようふく）が1つもらえる
- 坊主：鐘がゴーンと鳴って赤ちゃんが泣いちゃう。アイテムがあれば1つ使ってセーフ。なければ手札はぜんぶゆりかごへ → 赤ちゃんをトントンしてあやす
- 山札がなくなったら、札がいちばん多い人のかち

## ファイル
| ファイル | 中身 |
|---|---|
| `index.html` | 画面の骨組み |
| `style.css` | 見た目・アニメーション |
| `cards.js` | 札・裏の顔・赤ちゃん・アイテムの絵（SVG）。**絵を差し替えるときはここだけ** |
| `game.js` | ゲームの流れ。いちばん上の `RULES` と `COMS` でルールやCOMの性格を調整 |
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
