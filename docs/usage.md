# S2J Acknowledgements - 使い方

ホストプロジェクトから本ツールを呼び出す手順の草案です。

## コマンドの関係 `{@usage:s-h001}`

```mermaid
flowchart LR
  npm["npm install -D @s2j/acknowledgements"]
  init["init (初回・冪等)"]
  doc["doctor (任意／CI)"]
  gen["generate"]
  npm --> init
  init --> doc
  doc --> gen
  init -.->|"2 回目以降も exit 0"| init
```

* **初回ローカル**: `npm install` → `init --preset …` → Syft 導入 → `doctor` → `generate`
* **CI**: `npm ci` → `setup-python` → **冪等 `init`** (または venv キャッシュ) → `doctor --config ack.config.json` → `generate`

## 導入 `{@usage:s-h002}`

### 1. npm `{@usage:s1}`

```zsh
npm install -D @s2j/acknowledgements
```

### 2. `init` (設定 + `onot.yaml`、必要なら venv) `{@usage:s2}`

```zsh
npm install -D @s2j/acknowledgements @s2j/oss-notice   # 推奨 (engine: oss-notice)
s2j-acknowledgements init --preset macos-app
# または: --preset ios-app / wordpress / dir
```

[cli.md](./cli.md) に従い、`ack.config.json` と (未存在時) `onot.yaml` を用意します。プリセットは **`pipeline.engine: "oss-notice"`** のため **`./venv/` は作りません** ([install.md](./install.md))。レガシー `engine: onot` のみ venv + pip。`onot.yaml` 正本は [presets.md](./presets.md) `{@presets:s-onot-yaml-sync}`。

Notice ボイラープレートの表示言語は **生成ではなく表示層** ([@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md)) です。`generate` は **`ACKNOWLEDGEMENTS.notice.json`** を出力します ([ADR-010](./decisions/010-notice-runtime-payload.md))。`pipeline.noticeLocale` は非推奨です。
`.gitignore` がない場合、`oss-notice` 時は **`build/oss-notice/`** を案内します (`onot` 経路は `venv/` も)。下記は、ファイルを自動生成する場合です。

```zsh
s2j-acknowledgements init --preset macos-app --write-gitignore
```

### 3. Syft (ホスト手動) `{@usage:s3}`

[install.md](./install.md) に従い Syft を入れます (`brew install syft` 等)。`init` ではインストールしません。

fork ビルドだけ使う場合は `tools.syftPath` を設定します (未設定時は PATH の `syft`)。指定パスがないときは `doctor` / `generate` は失敗します。

```json
"tools": {
  "syftPath": "../syft/bin/syft"
},
"syft": {
  "extraArgs": [
    "--notice-filesystem-enrichment",
    "--notice-filesystem-enrichment-copyright"
  ]
}
```

フラグ名・受け入れは [stein2nd/syft docs_mod](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment/docs_mod) 正本。Acknowledgements 開発は [s2j-acknowledgements.code-workspace](../s2j-acknowledgements.code-workspace) で隣接 clone を開けます。

### 4. 診断 `{@usage:s4}`

```zsh
s2j-acknowledgements doctor --config ack.config.json
```

### 5. `package.json` scripts `{@usage:s5}`

```json
{
  "scripts": {
    "ack:doctor": "s2j-acknowledgements doctor --config ack.config.json",
    "ack:generate": "s2j-acknowledgements generate --config ack.config.json"
  }
}
```

命名はホスト規約に合わせて `generate:acknowledgements` でもかまいません。

## 典型的なワークフロー `{@usage:s-h008}`

### macOS アプリケーション (Cozy Brew) `{@usage:s-macos-cozy-brew}`

ビルド前に generate すると `.app` 未解決になる場合があります。[xcode-target-resolution.md](./xcode-target-resolution.md) を参照してください。

1. `ack.config.json` で Notice 見出し用の製品名を決める — リテラル `pipeline.noticeProductName`、または XcodeGen なら `noticeProductNameRef: { "from": "xcodegen-display-name" }` ([config-schema.md](./config-schema.md) `{@config-schema:s-pipeline-notice-product-name}`)。`xcode.productName` は **`.app` 解決用** に残し、Display Name と stem が違う場合は Ref またはリテラルを推奨
2. `s2j-acknowledgements doctor --config ack.config.json` で **OSS Notice title** 行 (effective 名と `source`) を確認
3. Xcode で **Release** ビルド (または CI でビルド)
4. `npm run ack:generate` (`--dry-run` で SPDX document name のプレビュー可)
5. 生成された `ACKNOWLEDGEMENTS.md` をアプリケーションバンドル/リポジトリにコミット
6. About 画面は **同梱 MD を表示** (ランタイムで onot を呼ばない)

依存の License が Syft で `(unknown)` のまま残る場合は [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md) で段階を切り分け、`pipeline.packageOverrides` で監査済み SPDX を載せられます ([§ P8 受け入れ手順](./sbom-license-copyright-trace.md#sbom-trace-s-package-overrides-p8))。

### WordPress プラグイン `{@usage:s-wordpress}`

1. `composer install` / ビルド後、プラグインルートで `npm run ack:generate`
2. `ACKNOWLEDGEMENTS.md` を配布物に含める
3. 設定画面や README からリンク (任意)

### 汎用ディレクトリ `{@usage:s-h011}`

`preset: dir` と `scanPaths` で任意パスをスキャンします。

## CI 例 (概念) `{@usage:s-ci}`

`init` は **冪等** (既存 `ack.config.json` はスキップ、exit `0`) のため、毎ジョブ実行してもかまいません。**`oss-notice` デフォルト** では venv は不要です。`engine: onot` のみ `venv/` をキャッシュするか毎回 `init` するかを選びます。いずれも Git には載せません。

中間 SBOM は artifact として残すかはホスト方針です。デフォルトでは `build/oss-notice/` を `.gitignore` 推奨。

```yaml
# 抜粋 — ホストに合わせて調整
- run: npm ci
# engine: onot のみ: setup-python + venv キャッシュ
- run: npx s2j-acknowledgements init --preset macos-app
  # リポジトリに .gitignore がない初回のみ: --write-gitignore
- run: npm run ack:doctor   # ack.config.json を scripts 側で --config 付き推奨
- run: npm run ack:generate
  env:
    ACK_APP: ${{ steps.build.outputs.app_path }}
```

## `.gitignore` 推奨 `{@usage:s-gitignore}`

`init` が案内する最小セット (`oss-notice` 時は下の1行、`onot` 時は両方):

```gitignore
build/oss-notice/
# engine: onot のみ:
# venv/
```

ホストにすでに `.gitignore` がある場合は **手動で** 上記行を足してください (`doctor` が WARN)。
最終 `ACKNOWLEDGEMENTS.md` は **コミットする** ケースが多いです (About 表示・レビュー容易化)。

## ドライラン `{@usage:s-h014}`

解決された `.app`、実行予定の Syft / onot コマンド、出力先を表示します。

```zsh
s2j-acknowledgements generate --config ack.config.json --dry-run
```

## トラブルシュート `{@usage:s-h015}`

| 症状 | 確認 |
| --- | --- |
| `s2j-oss-notice` not found | `npm i -D @s2j/oss-notice`、`doctor` で解決確認 (`engine: oss-notice`) |
| `onot` not found (レガシー) | `pipeline.engine: "onot"` かつ `init` で `./venv/` 作成済みか確認 |
| `venv` が肥大 | `.gitignore` に `venv/` があるか。誤コミットしていないか |
| SPDX が薄い | `macos-app` で SPM マージが有効か |
| 古い `.app` をスキャン | `--app` で明示、DerivedData の mtime |
| Feluda で失敗 | `--skip-feluda` で切り分け |

## S2J 他ツールとの併用 `{@usage:s-s2j}`

[S2J Docs Linter](https://github.com/stein2nd/docs-linter) と同様、`devDependency` として並べます。

```json
{
  "devDependencies": {
    "@s2j/docs-linter": "^1.0.32",
    "@s2j/acknowledgements": "^0.1.0"
  }
}
```

`lint:docs` と `ack:generate` は独立した scripts です。
