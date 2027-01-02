# S2J Acknowledgements - CLI

`s2j-acknowledgements` のサブコマンドと振る舞い契約です。
[S2J Docs Linter の CLI 仕様](https://github.com/stein2nd/docs-linter/blob/main/docs/specifications/cli_tooling_spec.md) に倣い、**再現可能な CLUI** を目指します。

## 起動形 `{@cli:s-h001}`

```zsh
npx s2j-acknowledgements <command> [options]
```

ホストでは `devDependency` により bin が PATH に載るため、下記も等価です。

```zsh
s2j-acknowledgements doctor
s2j-acknowledgements generate --config ack.config.json
```

## サブコマンド (v1) `{@cli:s-v1}`

`init` は [S2J Docs Linter](https://github.com/stein2nd/docs-linter) と同型のオンボーディングです。プリセットデフォルトの **`pipeline.engine: "oss-notice"`** のときは **venv を作りません** ([install.md](./install.md))。

| コマンド | 目的 | v1 |
| --- | --- | --- |
| `doctor` | 前提ツール、推奨バージョンの診断 (`oss-notice` 時は Python 行なし) | **必須** |
| `generate` | パイプライン実行と成果物出力 | **必須** |
| `init` | `ack.config.json` / `onot.yaml`、engine に応じた venv、`.gitignore` 案内 | **必須 (v1)** |
| `help` / `--help` | 使用法 | 必須 |

## ホストルートと設定パス `{@cli:s-h003}`

| 概念 | ルール |
| --- | --- |
| **ホストルート** | `--cwd` があればそれ。なければ `process.cwd()`。`generate` は設定内パスをこのルート基準で解決 |
| **デフォルト設定** | `{ホストルート}/ack.config.json` |
| **環境変数** | `ACK_CONFIG` は `--config` より **優先度が低い** ([config-schema.md](./config-schema.md)) |

`xcode-target-resolution.md` の「`package.json` / `ack.config.json` があるディレクトリ」は、**生成時は `--cwd` と `ack.config.json` の所在** を正とします (`package.json` 単体のリポジトリは `wordpress` 等でも可)。

## `init` `{@cli:s-init}`

### 目的 `{@cli:s-h005}`

ホストプロジェクトに、Acknowledgements 生成に必要な **設定ファイル** (`ack.config.json`、必要なら `onot.yaml`) を用意します。`pipeline.engine` が **`onot`** のときのみ **プロジェクトローカルな `./venv/` + pip onot** を作成します。詳細は [decisions/001-venv-and-init.md](./decisions/001-venv-and-init.md)。

### 必須・任意フラグ `{@cli:s-h006}`

`init` は `package.json` を変更しません。scripts 追加は [usage.md](./usage.md) を参照してください。

| 引数 | 必須 | 説明 |
| --- | --- | --- |
| `--preset <name>` | **はい** | `macos-app` / `ios-app` / `wordpress` / `dir` ([ios-app](./ios-app-preset.md))。省略時 exit `2` |
| `--cwd <path>` | いいえ | ホストルート (デフォルト: `process.cwd()`) |
| `--force` | いいえ | 既存 `ack.config.json` をオーバーライト (設定のみ。venv は対象外) |
| `--write-gitignore` | いいえ | **`.gitignore` がない場合のみ** 最小ファイルを新規作成 (`oss-notice` 時は `build/oss-notice/`、`onot` 時は `venv/` も) |

### 作成・更新する成果物 `{@cli:s-h007}`

`init` が書き込む `ack.config.json` には、プリセットデフォルトどおり **`tools.venvPath`: `"venv"`** を含めます。

| 成果物 | デフォルト動作 |
| --- | --- |
| `ack.config.json` | 未存在時のみ、`presets/<preset>/defaults.json` をベースに作成。既存時は **スキップ** (WARN、**exit `0`**)。オーバーライトは `--force` のみ |
| `onot.yaml` | `presets/<preset>/onot.yaml.example`、なければ `presets/shared/onot.yaml.example` をコピー (未存在時のみ)。コメント付き正本は [presets.md](./presets.md) `{@presets:s-onot-yaml-sync}` / [ADR-006](./decisions/006-onot-yaml-sync.md) |
| `./venv/` | **`engine: onot` のみ**。未存在時: `python3 -m venv` → pip onot。既存時は **破壊しない** |
| `oss-notice` 時 | venv ブロック **スキップ**。完了メッセージで `npm i -D @s2j/oss-notice` と `@s2j/oss-notice doctor` を案内 |
| 壊れた venv | `engine: onot` で `bin/onot` が無効なら **WARN**、`init` は再作成しない。修復は将来の `--repair-venv` |

### 冪等性 (`init` 再実行) `{@cli:s-init-2}`

CI や手元で **何度でも安全に再実行** できることを v1の前提とします。

| 状態 | `ack.config.json` | `venv/` (`engine: onot`) | exit |
| --- | --- | --- | --- |
| 初回 (`oss-notice`) | 作成 | スキップ | `0` |
| 初回 (`onot`) | 作成 | 作成 | `0` |
| 2回目以降 (通常) | スキップ (WARN) | スキップ | `0` |
| `--force` | オーバーライト | 変更しない | `0` / 失敗時 `1` |
| `--preset` 未知 | — | — | `2` |
| Python v3.11+ 不在 (`onot`) | — | 作成失敗 | `2` / `1` |

### `.gitignore` 案内と `doctor` 判定 `{@cli:s-gitignore-doctor}`

[decisions/001-venv-and-init.md](./decisions/001-venv-and-init.md) に合わせ、**行単位の部分一致** (正規表現は使わない) で判定します。

| チェック | OK とみなす行の例 | WARN |
| --- | --- | --- |
| Acknowledgements venv (`engine: onot`) | `venv/`、`venv`、`/venv/` | 該当行なし (`oss-notice` 時は **任意**) |
| 中間 SBOM | `build/oss-notice/`、`build/oss-notice` | 該当行なし |

コメント行 (`#`) は無視します。` .venv/` はアプリケーション用として **Acknowledgements venv の OK には含めません** (別 WARN は出さない)。

`init` の案内:

| 状況 | 振る舞い |
| --- | --- |
| **`.gitignore` がない** | 推奨スニペットを表示。`--write-gitignore` で新規作成可 |
| `.gitignore` があるが上記 OK 行がない | WARN、追記候補を表示 (自動追記しない) |
| 両方 OK | 何もしない |

### 終了コード (`init`) `{@cli:s-init-3}`

| Code | 意味 |
| --- | --- |
| `0` | 成功 (スキップ、WARN のみ含む) |
| `1` | venv 作成または `pip install` 失敗 |
| `2` | `--preset` 省略・未知、Python v3.11+ 不在 |

## `doctor` `{@cli:s-doctor}`

### モード `{@cli:s-h012}`

`--cwd` はホストルートです。フルモードでも config 内パスはホストルート相対です。

| モード | 起動条件 | スコープ |
| --- | --- | --- |
| **基本** | `--config` も `ACK_CONFIG` もない、または設定ファイルが存在しない | Node、Python、`syft`、onot 解決、`venv`、`.gitignore` (上記判定)。**Feluda はスキップ** |
| **フル** | `--config <path>` または `ACK_CONFIG`、かつファイルが読める | 基本に加え、マージ後設定の `pipeline.feluda` に従い Feluda を必須化 |

### 確認項目 (共通) `{@cli:s-h013}`

| 区分 | チェック |
| --- | --- |
| Node.js | [layout.md](./layout.md) の `engines.node` 準拠 |
| `syft` | **優先**: `tools.syftPath` (存在するファイル、出力 `config: <path>`)。未設定時は PATH 上の `syft` (`path: <path>`)。`syft version` ([config/recommended-tools.json](../config/recommended-tools.json) と比較し WARN) |
| onot | **優先**: `{venvPath}/bin/onot`。次点: `tools.onotPath`、PATH 上の `onot` |
| Python | **v3.11+** の `python3` (`init` 未実施時は MISSING 誘導) |
| Acknowledgements `venv/` | 存在、`bin/onot` 実行可否、推奨 onot バージョン (WARN) |
| `.gitignore` | [上記表](#gitignore-案内と-doctor-判定) (WARN のみ) |

### 確認項目 (フルモードのみ) `{@cli:s-h014}`

非 macOS では `xcode` 関連チェックは **スキップ** (`wordpress` / `dir` 向け)。

| 区分 | チェック |
| --- | --- |
| `feluda` | `pipeline.feluda: true` のときのみ必須。`false` なら未インストール可 |
| `onot.yaml` | `pipeline.onotConfig` が指すファイルの存在 (なければ WARN。生成は v1でも試行する — [pipeline.md](./pipeline.md)) |
| OSS Notice title | `resolveNoticeDocumentName(config, { hostRoot })` — リテラル、`noticeProductNameRef`、`xcode.productName` の順 ([ADR-007](./decisions/007-notice-product-name-resolution.md)、[config-schema.md](./config-schema.md))。effective 名と `source` を表示 |
| `ack.config` validation | マージ後 JSON Schema (Ajv) + `pipeline.packageOverrides` の重複 `name@version` (WARN)。未マッチルールは **`generate` 本実行** 時 ([issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md)) |

### 出力 `{@cli:s-h015}`

推奨インストール手順は [install.md](./install.md) への参照を stdout 末尾に載せます。パイプライン外の Notice 単体診断は **`npx @s2j/oss-notice doctor`** (G5、[@s2j/oss-notice ADR-004](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/004-doctor-and-init-scope.md))。

* 成功時: stdout に表形式または箇条書きで OK / WARN / MISSING
* 終了コード: 必須ツール欠落時は `1`、警告のみは `0`

## `generate` `{@cli:s-generate}`

### 設定パスの解決 `{@cli:s-h017}`

`doctor` と同様、`--config` を省略したときは次の順で設定ファイルを決めます。

| 優先 | ソース |
| --- | --- |
| 1 | `--config <path>` |
| 2 | 環境変数 `ACK_CONFIG` |
| 3 | デフォルト `{ホストルート}/ack.config.json` |

ファイルが存在しない場合は exit `2` とし、stderr に `error: config not found: <絶対パス>` を出します。

### 任意引数 (CLI が設定をオーバーライト) `{@cli:s-cli}`

| 引数 | 説明 |
| --- | --- |
| `--config <path>` | 設定ファイル (省略時は上表のデフォルト) |
| `--out <path>` | 最終成果物パス (`output` より優先) |
| `--preset <name>` | 設定の `preset` をオーバーライト |
| `--app <path>` | macOS `.app` 明示 (CI 向け) |
| `--cwd <path>` | ホストプロジェクトルート (デフォルト: `process.cwd()`) |
| `--dry-run` | 解決とコマンド列の表示のみ |
| `--keep-intermediate` | `workDir` を削除しない |
| `--skip-feluda` | 設定にかかわらず Feluda をスキップ |
| `--verbose` | 子プロセスコマンド行を表示 |

`engine: oss-notice` 時、`planPipeline` / `--verbose` の Notice 行は `-f notice-json -f md` を含みます ([ADR-010](./decisions/010-notice-runtime-payload.md))。`pipeline.noticeLocale` は **警告のみ** で無視されます。

### 処理順序 `{@cli:s-h019}`

1. 設定ファイル読み込みとスキーマ検証 (失敗時 exit `2`)
2. プリセット適用 (デフォルト値マージ)
3. ターゲット解決 ([xcode-target-resolution.md](./xcode-target-resolution.md))
4. [pipeline.md](./pipeline.md) に従い子プロセス実行 (`onot` は venv 優先で解決)
5. Notice 成果物をコピー: **`oss-notice`:** `{outputStem}.notice.json` (必須) + `output` の `.md` (移行期)。**`onot`:** `.md` のみ ([pipeline.md](./pipeline.md))

### Notice 製品名と WARN (`generate`) `{@cli:s-notice-warn-generate}`

開始時に `resolveNoticeDocumentName(config, { hostRoot: --cwd })` を評価します ([ADR-007](./decisions/007-notice-product-name-resolution.md))。

| 出力 | 内容 |
| --- | --- |
| `--dry-run` (stdout) | 解決後の SPDX `documentName` |
| `--verbose` (stderr) | `verbose: SPDX prepared (… collapsed N weak npm dup(s) …)` 等 ([pipeline.md](./pipeline.md) § SPDX 前処理) |
| stderr `warn:` | [ADR-007 WARN 表](./decisions/007-notice-product-name-resolution.md): Ref 失敗、generic `host-sbom`、リテラル併記時の Ref 無視など。**ADR-010:** `pipeline.noticeLocale` 非推奨 |

`doctor` フルモードの **OSS Notice title** 行と同じ解決ロジックです。`source` の列挙型は実装 [`NoticeDocumentNameSource`](../src/domain/notice-document-name.ts) を参照してください。

### ファイルオーバーライト `{@cli:s-h021}`

`generate` は **最終成果物** (`output` の `.md`、および `engine: oss-notice` 時の **`{outputStem}.notice.json`**) をオーバーライトします。
`ack.config.json` やホストの `package.json` は変更しません ([S2J Docs Linter](https://github.com/stein2nd/docs-linter) の安全方針と同型)。

## Exit code `{@cli:s-exit-code}`

| Code | 意味 |
| --- | --- |
| `0` | 成功 |
| `1` | 外部ツール失敗、または `doctor` で必須欠落 |
| `2` | ユーザー入力・設定・ターゲット解決エラー |
| `127` | 実行ファイル未検出 (内部判定) |

### スモークテスト (ACK-001〜007) `{@cli:s-ack-001}`

CI の `npm run test:doctor` (`scripts/test-doctor.sh`) が再現する最小契約です。

| ID | コマンド | exit | 出力に含む |
| --- | --- | --- | --- |
| ACK-001 | `help` | `0` | `init` |
| ACK-002 | `generate` (ホストルートに `ack.config.json` なし) | `2` | `config not found`、`ack.config.json` |
| ACK-003 | `init` (`--preset` なし) | `2` | `--preset` |
| ACK-004 | `not-a-command` | `2` | (任意) |
| ACK-005 | `generate` + 不正設定 (`--cwd` サンドボックス) | `2` | `validation failed` |
| ACK-006 | `generate --dry-run` (有効な `ack.config.json`) | `0` | `dry-run` |
| ACK-007 | `doctor --cwd` (サンドボックス) | `0` または `1` | `@s2j/oss-notice doctor` |

## ログ `{@cli:s-h024}`

子プロセスの生ログは `--verbose` 時のみ stdout/stderr に転送します。

| ストリーム | 内容 |
| --- | --- |
| stdout | 人間向け進捗、成功時の出力パス |
| stderr | 警告、子プロセスの要約エラー |

## アーキテクチャー (実装指針) `{@cli:s-h025}`

[S2J Docs Linter](https://github.com/stein2nd/docs-linter) / [Global Composer Setup](https://github.com/stein2nd/global-composer-setup) と同様、**フル Clean Architecture は採用しません**。

```mermaid
flowchart TD
  CLI["cli.ts (argv、exit)"] --> ADP["adapters (spawn、fs、xcodebuild)"]
  ADP --> APP["application (generate、doctor)"]
  APP --> DOM["domain (設定マージ、パス解決の純関数)"]
```

副作用 (子プロセス、ファイル I/O) は adapters に閉じ、ユニットテストでは domain を優先します。
