# S2J Acknowledgements - SPECS

確定前の仕様ドキュメントへの導線です。
[S2J Docs Linter](https://github.com/stein2nd/docs-linter) (`@s2j/docs-linter`) と同型の **薄い npm CLI オーケストレータ** として、サードパーティーソフトウェア向け **Acknowledgements** を生成するための草案です。

## シリーズ位置付け `{@specs:s-h001}`

| 項目 | 内容 |
| --- | --- |
| シリーズ | S2J (Stein2nd Japan tooling) |
| 本プロジェクト | S2J Acknowledgements (`S2J-Acknowledgements`) |
| npm パッケージ | `@s2j/acknowledgements` |
| CLI コマンド | `s2j-acknowledgements` |
| 姉妹プロジェクト | [S2J Docs Linter](https://github.com/stein2nd/docs-linter) (`@s2j/docs-linter` / `s2j-docs-linter`) |
| アプリケーション類型 | **CLUI ユーティリティ** (薄いオーケストレーション層) |
| 主な成果物 | ホスト側が指定する `ACKNOWLEDGEMENTS.md` (初期は Markdown のみ) |

## ドメインの境界 `{@specs:s-h002}`

本ツールが担うのは **サードパーティーのソフトウェア・ライブラリ・ツール** についての Acknowledgements 生成です。

SBOM に載るコンポーネントは、必ずしも実行時依存だけではありません。開発専用ツールやビルド時依存を含めるかは、プリセットとスキャン対象でホスト側が決めます。

| 対象 | 例 | 本ツール |
| --- | --- | --- |
| Third-Party Software | 依存ライブラリ、ビルドツール、参照 OSS | **対象** |
| Acknowledgements 成果物 | `ACKNOWLEDGEMENTS.md` | **生成** |
| Application License | GPL-3.0-or-later 等、自アプリケーションのライセンス表示 | **非対象** |

## 設計方針 (要約) `{@specs:s-h003}`

詳細は各専門仕様を正本とします。

| 方針 | 内容 |
| --- | --- |
| 実装 | **TypeScript + `tsc` (v1)** → `dist/bin/cli.js`。Vite は必要時のみ ([layout.md](./layout.md)) |
| 外部ツール | Syft / Notice エンジン / Feluda は **npm に同梱しない**。子プロセスで呼ぶ |
| パイプライン | 成果物特定 → Syft (SPDX JSON) → (任意) Feluda → Notice (`onot` または `s2j-oss-notice`) → 出力コピー |
| プラットフォーム | 初期は **macOS / Linux** 想定。**Windows は v1スコープ外** |
| Notice | **推奨:** `pipeline.engine: "oss-notice"` → `npm i -D @s2j/oss-notice`。`init` は venv を作らない。**レガシー:** `engine` 省略または `onot` → **`init` が `./venv/` + pip onot** ([install.md](./install.md)) |
| 命名 | 成果物名に合わせ **Acknowledgements** (OSS コンプライアンス管理ツールではない) |

## 仕様正本マトリックス `{@specs:s-h004}`

矛盾時は下表の「正本」を更新し、他ファイルは追随させます。[decisions/002-canonical-sources.md](./decisions/002-canonical-sources.md)

| トピック | 正本 | 他ファイルの役割 |
| --- | --- | --- |
| CLI 契約 (`init` / `doctor` / `generate`) | [cli.md](./cli.md) | 要約・例のみ |
| 設定フィールド | [config-schema.md](./config-schema.md) + `schema/ack.config.schema.json` | JSON 例 |
| Syft / マージ / SPDX 前処理 / 成果物コピー | [pipeline.md](./pipeline.md) | 概念リンク |
| プリセットデフォルト値 | [presets.md](./presets.md) + `presets/<name>/defaults.json` | config 例は同期 |
| `onot.yaml.example` 正本 (oss-notice 同期) | [presets.md](./presets.md) (`{@presets:s-onot-yaml-sync}`) + [ADR-006](./decisions/006-onot-yaml-sync.md) | `presets/**/onot.yaml.example` |
| 外部ツール、venv | [install.md](./install.md) + `config/recommended-tools.json` | `doctor` メッセージ |
| Syft バイナリ (`tools.syftPath` / PATH) | [pipeline.md](./pipeline.md) § 実行ファイルの解決 + [`syft-path.ts`](../src/lib/syft-path.ts) | [config-schema.md](./config-schema.md) `tools` |
| macos-app ホスト検証 (Cozy Brew 等) | [ack-sbom-license-trace.md](./ack-sbom-license-trace.md) + [ホスト正本](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md) | [test-results.md](./test-results.md) |
| Xcode `.app` 解決 | [xcode-target-resolution.md](./xcode-target-resolution.md) | — |
| Notice 製品名 / `documentName` | [ADR-007](./decisions/007-notice-product-name-resolution.md) + [pipeline.md](./pipeline.md) § SPDX 前処理 | [config-schema.md](./config-schema.md) |
| Notice 構造化ペイロード配布 | [ADR-010](./decisions/010-notice-runtime-payload.md) + [@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md) | `{outputStem}.notice.json`、[pipeline.md](./pipeline.md) |
| `pipeline.noticeLocale` | **非推奨** — [ADR-010](./decisions/010-notice-runtime-payload.md) (表示時 l10n は ADR-008) | [config-schema.md](./config-schema.md) |
| SBOM License / Copyright (SPM / Composer と Notice 表) | [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) + [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md) | [pipeline.md](./pipeline.md) |
| WordPress `scan.exclude` と fork P2-5 | [ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md) + `presets/wordpress/defaults.json` | [presets.md](./presets.md) § スキャン |
| WordPress npm `file:` / `node_modules` 明示スキャン | [pipeline.md](./pipeline.md) § WordPress / npm `file:` + `collapseWeakDuplicatePackagesByName` | [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md)、[test-results.md](./test-results.md) `Inquiry-Destination-npm-file` |
| 設計決定ログ | [decisions/](./decisions/) | ADR 参照 |

## ドキュメント命名規則 `{@specs:s-h005}`

* **ファイル名:** ASCII のみ (英数字、ハイフン)。日本語やスペースは使わない。
* **タイトル:** 各ファイルの1行目に `# S2J Acknowledgements - …` 形式で記載する。

## 仕様書一覧 `{@specs:s-h006}`

| ファイル | 概要 |
| --- | --- |
| [naming.md](./naming.md) | GitHub / npm / CLI / 成果物ファイル名の決定 |
| [domain.md](./domain.md) | ドメイン境界、用語、非責務 |
| [pipeline.md](./pipeline.md) | Syft / Feluda / onot の直列パイプライン |
| [cli.md](./cli.md) | サブコマンド、`init` / `doctor` / `generate`、exit code |
| [decisions/](./decisions/) | ADR (venv、正本、Syft マージ、`onot.yaml` 同期、Notice 製品名等) |
| [config-schema.md](./config-schema.md) | `ack.config.json` と共有 `onot.yaml` |
| [presets.md](./presets.md) | `macos-app` / `ios-app` / `wordpress` / `dir` |
| [ios-app-preset.md](./ios-app-preset.md) | `ios-app` 実装手順 (Issue #1) |
| [xcode-target-resolution.md](./xcode-target-resolution.md) | Release `.app` の解決順序、DerivedData ルート、`spm-checkouts` |
| [install.md](./install.md) | 外部ツールの前提インストール |
| [usage.md](./usage.md) | ホストプロジェクトからの呼び出し |
| [layout.md](./layout.md) | リポジトリ構成、`bin`、プリセット配置 |
| [implementation.md](./implementation.md) | 実装タスク一覧 (P0〜 P8、`packageOverrides` 含む) |
| [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md) | ADR-008案 C 振る舞い (P8) |
| [status.md](./status.md) | 進行状況の集計 |
| [e2e.md](./e2e.md) | 手動 E2E (Syft + onot) 手順 |
| [test-results.md](./test-results.md) | 手動 E2E / ホスト smoke の記録 |
| [publish.md](./publish.md) | npm 公開チェックリスト |

## 参照ユースケース `{@specs:s-h007}`

| ホスト | 目的 |
| --- | --- |
| [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) | About 画面から Acknowledgements を表示するため、ビルド時に MD を同梱 |
| [S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard) | iOS 向け About の Acknowledgements (`ios-app` preset。npm v0.1.19公開後にホスト移行) |
| WordPress プラグイン (v1 **推奨** プリセット) | プラグイン配布物に `ACKNOWLEDGEMENTS.md` を含める |

## 進行管理 `{@specs:s-h008}`

| 種別 | 場所 |
| --- | --- |
| **公開正本** | [docs/](./) (本ディレクトリ) |
| 起草アーカイブ | [docs_mod/](../docs_mod/) (正本は `docs/`。移行済み草案への短いリダイレクト) |

### 仕様書のライフサイクル `{@specs:s-h009}`

1. **草案:** `docs_mod/` で記述 (2026-11-12〜 確定まで)。
2. **確定:** 必要に応じ既存 `docs/*.md` を `docs/archive/` に退避する。
3. **公開正本:** 確定版を **`docs/`** に配置 (**完了:** 2026-11-12)。

## ステータス `{@specs:s-h010}`

**正本:** 2026-11-12確定。`docs_mod/` は同日スナップショットを保持。
