# App Pages

各アプリのマーケティング、サポート、プライバシー等の公開ページを管理します。各ディレクトリ名は移行前の GitHub Pages のプロジェクト名に対応しています。ページ内の相対リンクと各アプリ固有の素材を維持してください。

GitHub Pages は `main` ブランチのルートから公開します。既存の公開 URL はリリース済みアプリが参照するため、移行後も維持してください。

## ページの編集

アプリ一覧と次のサイトは、`website/` の Astro と Tailwind CSS で管理します。`facecover`、`fortnitetrack`、`gaien`、`ikudoki`、`musiv-pages`、`offline-whisper-transcriber-ios`、`otonuki`、`soniclens-pages`、`sumaho-hikaku`、`truemyface-web`、`tvrimo`、`video-compress`、`voicewake`。

これらの HTML とルートの `_astro/` は生成物なので、直接編集しても次の生成で上書きされます。変更は次の場所で行い、生成物と一緒にコミットしてください。

| 内容 | 場所 |
| --- | --- |
| ページ | `website/src/pages/<サイト>/`(一覧は `website/src/pages/[...lang]/`) |
| 共通のヘッダーやフッター | `website/src/components/<サイト>/` |
| 翻訳文 | `website/src/i18n/<サイト>/<言語>.json` |
| 言語の一覧と順番 | `website/src/i18n/<サイト>/languages.json` |
| 色や共通の要素のスタイル | `website/src/styles/<サイト>.css` |

```sh
cd website
npm ci
npm run dev            # http://localhost:4321/app-pages/ で確認
npm run publish:pages  # ビルドしてリポジトリのルートへ出力
```

画像、音声、JavaScript、`otonuki`・`soniclens-pages`・`gaien`・`truemyface-web` の辞書は、これまでどおり各サイトのディレクトリにあるファイルを直接編集します。

`abc-studio`、`gifrivet`、`meshtoolkit`、`onsei-pages`、`shashinseiri`、`sleepmonitor`、`yamabikochat` は、各アプリのリポジトリなどでフレームワークを使って生成したページです。`website/` の対象には含みません。

## アプリ紹介ページの言語

アプリの画面表示に使う言語・地域を基準にします。文字起こしや音声合成で選べる言語は別に扱います。中国語の簡体字・繁体字や、英語・スペイン語・フランス語・ポルトガル語の地域別翻訳を区別します。

日本語の一覧は `index.html`、他の言語の一覧は `catalog/<言語コード>/index.html` にあります。一覧から各アプリの同じ言語の紹介ページへ移動します。該当する言語がない場合は、同じ言語の別地域版、英語版、日本語版の順で選び、言語が変わる場合はリンク先の言語名を表示します。

`website/` のサイトに言語を追加するときは、`languages.json` に項目を加え、同じ `lang` の名前で翻訳の JSON を作成します。言語メニューと `hreflang` は全言語分が自動で更新されます。

`languages.js` を使うページでは、各翻訳の `link[rel="alternate"][hreflang]` に相対 URL とその言語での表示名を指定します。言語メニューはこの情報から作られます。新しい言語を追加するときは、既存の全言語版のリンクとアプリ一覧も更新してください。

### 確認方法

リポジトリのルートで `python3 scripts/check_languages.py` を実行します。Python の標準ライブラリだけで、紹介ページの言語、切り替え先、一覧のリンク、辞書ファイルを検査できます。対象は紹介ページです。サポートやポリシーの翻訳状況は含みません。

開発用 Mac では `python3 scripts/check_languages.py --sources` で、各アプリ本体の `Localizable.xcstrings` または `.lproj` とも照合できます。Musiv、VoiceWake、スマホセンサー比較はローカルにある最新の Xcode アーカイブを参照します。アプリの対応言語が変わったら、ページと一緒にスクリプトの `EXPECTED` を更新してください。
