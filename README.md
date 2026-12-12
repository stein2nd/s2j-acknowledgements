# S2J Acknowledgements

[![License: GPL v3](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](https://www.gnu.org/)
[![Vite](https://img.shields.io/badge/vite-8.4-blue.svg)](https://vite.dev)
[![Rolldown](https://img.shields.io/badge/rolldown-1.4-blue.svg)](https://rolldown.rs/)
[![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

## Description

<!-- 
S2J Acknowledgements is a lightweight **npm CLI orchestrator** that generates **acknowledgments** (e.g., `ACKNOWLEDGEMENTS.md`) for third-party software, libraries, and tools used in host projects. Similar to [S2J Docs Linter](https://github.com/stein2nd/docs-linter) (`@s2j/docs-linter`), it provides a reproducible workflow using `init`, `doctor`, and `generate`. [Syft](https://github.com/anchore/syft) (SBOM in SPDX format), [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (Markdown Notice; the default preset is `pipeline.engine: “oss-notice”`), and the optional [Feluda](https://github.com/anistark/feluda) is not included in the package but is called as a child process. The legacy `engine: onot` uses [ONOT](https://github.com/stein2nd/onot) via the host’s `./venv/` directory.
 -->

S2J Acknowledgements は、ホストプロジェクトで利用するサードパーティー製ソフトウェア、ライブラリ、ツール向けの **謝辞** (`ACKNOWLEDGEMENTS.md` 等) を生成する、薄い **npm CLI オーケストレーター** です。[S2J Docs Linter](https://github.com/stein2nd/docs-linter) (`@s2j/docs-linter`) と同型に、`init` / `doctor` / `generate` で再現可能なワークフローを提供します。[Syft](https://github.com/anchore/syft) (SPDX フォーマットの SBOM)、[**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (Markdown Notice。プリセットは `pipeline.engine: "oss-notice"` デフォルト)、オプショナルな [Feluda](https://github.com/anistark/feluda) はパッケージに同梱せず、子プロセスとして呼び出します。レガシー `engine: onot` では [ONOT](https://github.com/stein2nd/onot) をホストの `./venv/` 経由で利用します。

<!-- 
The generated Markdown can be bundled and displayed using, for example, the `acknowledgementsResourceName` from the [S2J About Window](https://github.com/stein2nd/s2j-about-window).
 -->

生成した Markdown は、たとえば [S2J About Window](https://github.com/stein2nd/s2j-about-window) の `acknowledgementsResourceName` からバンドルして表示できます。

## Features

<!-- 
* **CLI**: `init` / `doctor` / `generate` and JSON Schema configuration (`ack.config.json`)
* **Presets**: `macos-app` / `ios-app` / `wordpress` / `dir` (default `pipeline.engine: “oss-notice”`, includes `onot.yaml` template)
* **Pipeline**: Syft (SPDX JSON) → SPDX preprocessing (product name, `{SCAN:app}` renaming, denylist, host license, **`packageOverrides`**) → (Optional) Feluda → [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (`@s2j/oss-notice`) → Output to the specified host path 
* **Notice**: The default preset is `oss-notice`. `init` **does not create a venv**. `doctor` / `generate` resolve `s2j-oss-notice`. The legacy path is `pipeline.engine: “onot”` ([ONOT](https://github.com/stein2nd/onot) + `./venv/`)
* **Xcode applications (`macos-app` / `ios-app`)**: Resolves Release-series `.app` files (e.g., `Release-iphonesimulator` for iOS). **OSS Notice** Headings (`OSS Notice for …`) are resolved as the SPDX `documentName` in the following order: literal `pipeline.noticeProductName` → declarative `pipeline.noticeProductNameRef` (XcodeGen / plist) → `xcode.productName` ([ADR-007](docs/decisions/007-notice-product-name-resolution.md))
* **`packageOverrides`:** For dependency lines that Syft leaves as `NOASSERTION` or empty, `pipeline.packageOverrides[]` supplements `licenseDeclared` and `copyrightText` with audit values based on `match.name` and `match.version` (default is `fill-unknown`; Feluda **previously**). `doctor` performs **ack.config validation**; `generate` issues a WARN for unmatched items; `--verbose` displays the number of patches)
* **Quality**: Vitest, `test:doctor` (ACK fixtures), ESLint + `tsc6`. CI for npm publishing with tag `v*`
 -->

* **CLI**: `init` / `doctor` / `generate` と JSON Schema 設定 (`ack.config.json`)
* **プリセット**: `macos-app` / `ios-app` / `wordpress` / `dir` (`pipeline.engine: "oss-notice"` デフォルト、`onot.yaml` テンプレート同梱)
* **パイプライン**: Syft (SPDX JSON) → SPDX 前処理 (製品名、`{SCAN:app}` リネーム、denylist、ホスト License、**`packageOverrides`**) → (任意) Feluda → [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (`@s2j/oss-notice`) → ホスト指定パスに出力
* **Notice**: プリセットは `oss-notice` デフォルト。`init` は **venv を作らない**。`doctor` / `generate` は `s2j-oss-notice` を解決。レガシー経路は `pipeline.engine: "onot"` ([ONOT](https://github.com/stein2nd/onot) + `./venv/`)
* **Xcode アプリケーション (`macos-app` / `ios-app`)**: Release 系 `.app` の解決 (iOS は `Release-iphonesimulator` 等)。**OSS Notice** 見出し (`OSS Notice for …`) は SPDX `documentName` として、リテラル `pipeline.noticeProductName` → 宣言的 `pipeline.noticeProductNameRef` (XcodeGen / plist) → `xcode.productName` の順で解決 ([ADR-007](docs/decisions/007-notice-product-name-resolution.md))
* **`packageOverrides`:** Syft が `NOASSERTION` / 空のまま残す依存行向けに、`pipeline.packageOverrides[]` で `licenseDeclared` / `copyrightText` を `match.name` + `match.version` で監査値に補完 (`fill-unknown` デフォルト、Feluda **前**)。`doctor` は **ack.config validation**、`generate` は未マッチ WARN、`--verbose` で patch 件数)
* **品質**: Vitest、`test:doctor` (ACK フィクスチャ)、ESLint + `tsc6`。tag `v*` で npm 公開 CI

## License

<!-- 
This project is licensed under the GPL v3.0 or later. For details, please refer to the [LICENSE](LICENSE) file.
 -->

本プロジェクトは GPL v3.0以降ライセンスの下で提供されています。詳細は [LICENSE](LICENSE) ファイルを参照してください。

## Support and Contact

<!-- 
For support, feature requests, or bug reports, please visit the [GitHub Issues](https://github.com/stein2nd/s2j-acknowledgements/issues) page.
 -->

サポート、機能リクエスト、またはバグ報告については、[GitHub Issues](https://github.com/stein2nd/s2j-acknowledgements/issues) ページをご覧ください。

---

## Installation

### Requirements

<!-- 
* Node.js v22+
* Host OS: **macOS** or **Linux** (v1 is not supported on Windows)
* [Syft](https://github.com/anchore/syft) (Must be installed separately on the host; not included with `init`)
* During `generate` (preset default): [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) — Run `npm i -D @s2j/oss-notice` on the host (`init` **does not create a venv**)
* Legacy `pipeline.engine: “onot”`: Python v3+ and [ONOT](https://github.com/stein2nd/onot) (`init` uses `./venv/` + pip). For details, see [docs/install.md](docs/install.md)
 -->

* Node.js v22+
* ホスト OS: **macOS** または **Linux** (v1は Windows スコープ外)
* [Syft](https://github.com/anchore/syft) (ホストに別途インストール、`init` では入れない)
* `generate` 時 (プリセットデフォルト): [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) — ホストで `npm i -D @s2j/oss-notice` (`init` は **venv を作らない**)
* レガシー `pipeline.engine: "onot"`: Python v3+ と [ONOT](https://github.com/stein2nd/onot) (`init` が `./venv/` + pip)。詳細は [docs/install.md](docs/install.md)

### npm

<!-- 
Install it as a devDependency in the host project.
 -->

ホストプロジェクトで devDependency としてインストールします。

```zsh
npm install -D @s2j/acknowledgements
```

## Usage

### Quick start

```zsh
npm install -D @s2j/acknowledgements @s2j/oss-notice
npx s2j-acknowledgements init --preset dir
# preset: macos-app | ios-app | wordpress | dir
brew install syft   # If you haven't installed it yet, see ([install.md](docs/install.md))
npx @s2j/oss-notice doctor          # Optional: onot.yaml / Catalog ([S2J OSS Notice](https://github.com/stein2nd/s2j-oss-notice))
npx s2j-acknowledgements doctor --config ack.config.json
npx s2j-acknowledgements generate --config ack.config.json --dry-run
npx s2j-acknowledgements generate --config ack.config.json
```

<!-- 
`init` sets up `ack.config.json` and `onot.yaml` in an **idempotent** manner (the default preset is `oss-notice`. **It does not create a venv**). Catalog diagnostics for `onot.yaml` are handled by `@s2j/oss-notice doctor`, not Ack. For details, see [docs/usage.md](docs/usage.md) and [docs/install.md](docs/install.md).
 -->

`init` は `ack.config.json` と `onot.yaml` を **冪等** に用意します (プリセットは `oss-notice` デフォルト。**venv は作りません**)。`onot.yaml` のカタログ診断は Ack ではなく `@s2j/oss-notice doctor` に任せます。詳細は [docs/usage.md](docs/usage.md) と [docs/install.md](docs/install.md)。

### Host `package.json` scripts

```json
{
  "scripts": {
    "ack:doctor": "s2j-acknowledgements doctor --config ack.config.json",
    "ack:generate": "s2j-acknowledgements generate --config ack.config.json"
  }
}
```

### Presets

<!-- 
| Preset | Intended Host |
| --- | --- |
| `macos-app` | Xcode macOS applications (scans for `.app` files in the Release folder) |
| `ios-app` | Xcode iOS applications (`.app` files for simulator/device; compatible with `xcode.sdk`) |
| `wordpress` | WordPress plugins, etc. |
| `dir` | General directory scan |
 -->

| Preset | 想定ホスト |
| --- | --- |
| `macos-app` | Xcode macOS アプリケーション (Release `.app` スキャン) |
| `ios-app` | Xcode iOS アプリケーション (シミュレーター/デバイス `.app`。`xcode.sdk` 対応) |
| `wordpress` | WordPress プラグイン等 |
| `dir` | 汎用ディレクトリスキャン |

<!-- 
Examples by host: [examples/cozy-brew](examples/cozy-brew/) (macOS, `noticeProductNameRef` / `packageOverrides` examples), [examples/wordpress-plugin](examples/wordpress-plugin/).
 -->

ホスト別の例: [examples/cozy-brew](examples/cozy-brew/) (macOS、`noticeProductNameRef` / `packageOverrides` 例)、[examples/wordpress-plugin](examples/wordpress-plugin/)。

### Notice Product Name (`macos-app` / `ios-app`)

<!-- 
`generate` / `doctor` resolves the **Product Display Name** for the Notice header (the `company.organization` in `onot.yaml` is for the corporate name). The priority order is literal `pipeline.noticeProductName` → `pipeline.noticeProductNameRef` → `xcode.productName` → generic `host-sbom` (`WARN`) if not set. `wordpress` / `dir` use literals only (Ref is rejected by the schema).
 -->

`generate` / `doctor` は Notice 見出し用の **製品表示名** を解決します (`onot.yaml` の `company.organization` は法人名用)。優先順はリテラル `pipeline.noticeProductName` → `pipeline.noticeProductNameRef` → `xcode.productName` → 未設定時は generic `host-sbom` (`WARN`)。`wordpress` / `dir` はリテラルのみ (Ref は schema で拒否)。

```json
"pipeline": {
  "noticeProductName": "My App"
}
```

<!-- 
On the XcodeGen host, you can declaratively reference the `Display Name` in `project.yml` (make sure `xcode.scheme` matches the `xcode.scheme` in `ack.config.json`. If there is only one `application`, the `Scheme` can be omitted).
 -->

XcodeGen ホストでは `project.yml` の Display Name を宣言的に参照できます (`xcode.scheme` は `ack.config.json` の `xcode.scheme` と一致させること。`application` が1件なら Scheme 省略可)。

```json
"pipeline": {
  "noticeProductNameRef": { "from": "xcodegen-display-name" }
}
```

<!-- 
Directly specify the plist: `{ “from”: “plist”, ‘path’: “App/Info.plist” }` (default `key`: `CFBundleDisplayName`). The field table is available at [docs/config-schema.md](docs/config-schema.md), and the design is described in [ADR-007](docs/decisions/007-notice-product-name-resolution.md).
 -->

plist 直指定: `{ "from": "plist", "path": "App/Info.plist" }` (省略時 `key`: `CFBundleDisplayName`)。フィールド表は [docs/config-schema.md](docs/config-schema.md)、設計は [ADR-007](docs/decisions/007-notice-product-name-resolution.md)。

### Package Overrides (SPM / Syft License Discrepancies)

<!-- 
If Syft leaves the checkout line as `(unknown)` / `NOASSERTION` (which is common in SPM), **`pipeline.packageOverrides` includes the `licenseDeclared` and `copyrightText` values from SPDX `packages[]` in the audit results. `match.version` is pinned to an **exact match** with the SPDX `versionInfo`. The official version of the acceptance procedure is in [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) § P8, and an example rule is in [examples/cozy-brew/ack.package-overrides.example.json](examples/cozy-brew/ack.package-overrides.example.json) (`@s2j/acknowledgements` **^0.4.0**).
 -->

Syft が checkout 行を `(unknown)` / `NOASSERTION` のまま残す場合 (SPM で多い) は、**`pipeline.packageOverrides`** で SPDX `packages[]` の `licenseDeclared` / `copyrightText` を監査値に載せます。`match.version` は SPDX `versionInfo` と **完全一致** で pin します。受け入れ手順の正本は [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) § P8、ルール例は [examples/cozy-brew/ack.package-overrides.example.json](examples/cozy-brew/ack.package-overrides.example.json) です (`@s2j/acknowledgements` **^0.4.0**)。

```json
"pipeline": {
  "packageOverrides": [
    {
      "match": { "name": "textual", "version": "0.5.0" },
      "license": "MIT",
      "copyright": "Copyright (c) 2024 Guille Gonzalez"
    }
  ]
}
```

<!-- 
Duplicate `name@version` rules result in an **ERROR before generate**. If a rule does not match an SPDX line, a **WARN** is issued during **generate**. You can verify the schema and the number of rules in the **ack.config validation** section of `doctor`. For details on this behavior, see [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md).
 -->

重複する `name@version` ルールは **generate 前に ERROR** です。ルールが SPDX 行にあたらない場合は **generate** で WARN。`doctor` の **ack.config validation** 行で schema とルール件数を確認できます。振る舞い詳細は [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md)。

### Integration with the `S2J About Window`

<!-- 
Example of displaying the bundled `ACKNOWLEDGEMENTS.md` file in the About window:
 -->

バンドルした `ACKNOWLEDGEMENTS.md` を About ウィンドウで表示する例:

```swift
aboutWindow.showAboutWindow(
    content: aboutMarkdown,
    licenseResourceName: "LICENSE",
    acknowledgementsResourceName: "ACKNOWLEDGEMENTS.md"
)
```

<!-- 
For more details, see the [S2J About Window README](https://github.com/stein2nd/s2j-about-window#bundled-license--acknowledgments).
 -->

詳細は [S2J About Window README](https://github.com/stein2nd/s2j-about-window#bundled-license--acknowledgments) を参照してください。

## CLI Reference

<!-- 
| Command | Description |
| --- | --- |
| `init --preset <name>` | Templates for `ack.config.json` and `onot.yaml` (By default, `oss-notice` uses **no venv**. Only `engine: onot` uses `./venv/` + pip) |
| `doctor [--config path]` | Syft, `s2j-oss-notice` (legacy: onot), Feluda if needed, recommended versions, **ack.config validation** (Ajv + `packageOverrides` duplicates result in an ERROR before generation), **OSS Notice title** (Resolved display name and `source`. `WARN` if ref fails or is generic) |
| `generate [--config path]` | SBOM collection → SPDX preprocessing (`packageOverrides`) → Notice generation (unmatched overrides result in WARN) |
| `generate --dry-run` | Execution command, path, and preview of the resolved SPDX document name (no side effects) |
| `generate --verbose` | Child process command lines and number of `packageOverrides` patches (`info:` / `verbose:`) |
 -->

| コマンド | 説明 |
| --- | --- |
| `init --preset <name>` | `ack.config.json`、`onot.yaml` のテンプレート (`oss-notice` デフォルトでは **venv なし**。`engine: onot` のみ `./venv/` + pip) |
| `doctor [--config path]` | Syft、`s2j-oss-notice` (レガシーは onot)、必要時 Feluda、推奨バージョン、**ack.config validation** (Ajv + `packageOverrides` 重複は generate 前 ERROR)、**OSS Notice title** (解決済み表示名と `source`。Ref 失敗、generic 時は `WARN`) |
| `generate [--config path]` | SBOM 収集 → SPDX 前処理 (`packageOverrides`) → Notice 生成 (未マッチ override は WARN) |
| `generate --dry-run` | 実行コマンド、パス、解決後の SPDX document name のプレビュー (副作用なし) |
| `generate --verbose` | 子プロセスコマンド行と `packageOverrides` の patch 件数 (`info:` / `verbose:`) |

<!-- 
Original: [docs/cli.md](docs/cli.md).
 -->

正本: [docs/cli.md](docs/cli.md)。

## Documentation

<!-- 
| Document | Content |
| --- | --- |
| [docs/specs.md](docs/specs.md) | Specification Index, Master Matrix, Reference Use Cases |
| [docs/naming.md](docs/naming.md) | GitHub / npm / CLI / Artifact Naming |
| [docs/domain.md](docs/domain.md) | Domain Boundaries, Terminology, Responsibilities, and Configuration Merge Rules |
| [docs/cli.md](docs/cli.md) | `init` / `doctor` / `generate`, Exit Codes (ACK-001–007) |
| [docs/config-schema.md](docs/config-schema.md) | `ack.config.json` and `onot.yaml` fields (e.g., `xcode.sdk`) |
| [docs/presets.md](docs/presets.md) | 4 presets (`macos-app` / `ios-app` / `wordpress` / `dir`) |
| [docs/ios-app-preset.md](docs/ios-app-preset.md) | iOS preset design and implementation checklist ([ADR-004](docs/decisions/004-ios-app-preset.md)) |
| [docs/xcode-target-resolution.md](docs/xcode-target-resolution.md) | macOS / iOS Release `.app` Resolution Order |
| [docs/pipeline.md](docs/pipeline.md) | Syft → SPDX preprocessing (including `packageOverrides`) → Feluda → **S2J OSS Notice** (`oss-notice`) / Legacy onot, output |
| [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) | Syft → Separation of License/Copyright in the Notice, P8 (`packageOverrides`) acceptance procedure |
| [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md) | ADR-008 Draft C: Definitive Behavior (P8) |
| [docs/install.md](docs/install.md) | Prerequisites for Syft, `@s2j/oss-notice`, legacy Python onot, and Feluda |
| [docs/usage.md](docs/usage.md) | Host scripts and operational workflow |
| [docs/layout.md](docs/layout.md) | Repository structure, `dist/`, `presets/`, schema |
| [docs/implementation.md](docs/implementation.md) | v1 Phase-by-Phase Task IDs (P0–P8, `packageOverrides`) |
| [docs/status.md](docs/status.md) | Implementation % · Completion Criteria Checklist · Roadmap |
| [docs/e2e.md](docs/e2e.md) | Manual E2E (Syft + Notice engine) procedure |
| [docs/publish.md](docs/publish.md) | npm publication checklist (tag `v*`) |
 -->

| 文書 | 内容 |
| --- | --- |
| [docs/specs.md](docs/specs.md) | 仕様索引・正本マトリックス・参照ユースケース |
| [docs/naming.md](docs/naming.md) | GitHub / npm / CLI / 成果物の命名 |
| [docs/domain.md](docs/domain.md) | ドメイン境界、用語、責務、設定マージ規則 |
| [docs/cli.md](docs/cli.md) | `init` / `doctor` / `generate`、exit code (ACK-001〜007) |
| [docs/config-schema.md](docs/config-schema.md) | `ack.config.json`・`onot.yaml` フィールド (`xcode.sdk` 等) |
| [docs/presets.md](docs/presets.md) | プリセット4種 (`macos-app` / `ios-app` / `wordpress` / `dir`) |
| [docs/ios-app-preset.md](docs/ios-app-preset.md) | iOS preset 設計・実装チェックリスト ([ADR-004](docs/decisions/004-ios-app-preset.md)) |
| [docs/xcode-target-resolution.md](docs/xcode-target-resolution.md) | macOS / iOS の Release 系 `.app` 解決順序 |
| [docs/pipeline.md](docs/pipeline.md) | Syft → SPDX 前処理 (`packageOverrides` 含む) → Feluda → **S2J OSS Notice** (`oss-notice`) / レガシー onot、出力 |
| [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) | Syft → Notice の License/Copyright 切り分け、P8 (`packageOverrides`) 受け入れ手順 |
| [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md) | ADR-008案 C 振る舞い正本 (P8) |
| [docs/install.md](docs/install.md) | Syft、`@s2j/oss-notice`、レガシー Python onot、Feluda の前提 |
| [docs/usage.md](docs/usage.md) | ホストの scripts と運用フロー |
| [docs/layout.md](docs/layout.md) | リポジトリ構成、`dist/`、`presets/`、schema |
| [docs/implementation.md](docs/implementation.md) | v1フェーズ別タスク ID (P0〜 P8、`packageOverrides`) |
| [docs/status.md](docs/status.md) | 実装％・完了条件チェックリスト・ロードマップ |
| [docs/e2e.md](docs/e2e.md) | 手動 E2E (Syft + Notice エンジン) 手順 |
| [docs/publish.md](docs/publish.md) | npm 公開チェックリスト (tag `v*`) |

<!-- 
Records of manual E2E and production host smoke tests can be found in [docs/test-results.md](docs/test-results.md).
 -->

手動 E2E / 実ホスト smoke の記録は [docs/test-results.md](docs/test-results.md)。

## Testing

<!-- 
| Type | Command | Notes |
| --- | --- | --- |
| Unit | `npm test` | Vitest |
| Doctor Fixture | `npm run test:doctor` | ACK-001… ACK-006 |
| Lint | `npm run lint` | ESLint + `tsc6` |
| Documentation | `npm run lint:docs` | `@s2j/docs-linter` |
 -->

| 種別 | コマンド | 備考 |
| --- | --- | --- |
| ユニット | `npm test` | Vitest |
| Doctor フィクスチャ | `npm run test:doctor` | ACK-001… ACK-006 |
| Lint | `npm run lint` | ESLint + `tsc6` |
| ドキュメント | `npm run lint:docs` | `@s2j/docs-linter` |

## Development

### Project Structure

<!-- 
* `src/` — TypeScript CLI and pipeline implementation
* `presets/` — Presets included with npm
* `schema/` — `ack.config.json` JSON Schema
* `scripts/` — `test-doctor.sh`, distribution ZIP, etc.
* `docs/` — Markdown documentation
 -->

* `src/` — TypeScript CLI とパイプライン実装
* `presets/` — npm 同梱プリセット
* `schema/` — `ack.config.json` JSON Schema
* `scripts/` — `test-doctor.sh`、配布 zip 等
* `docs/` — 仕様 Markdown

### Setting Up Development Environment

<!-- 
1. Clone the repository.
 -->

1. リポジトリをクローンします。

   ```zsh
   git clone https://github.com/stein2nd/s2j-acknowledgements.git
   cd s2j-acknowledgements
   ```

<!-- 
2. Install the dependencies and run the quality gate.
 -->

2. 依存関係をインストールし、品質ゲートを実行します。

   ```zsh
   npm install
   npm run lint
   npm run test
   npm run test:doctor
   ```

### Building and Testing

```zsh
npm run build          # Vite → dist/bin/cli.js
npm run dist           # build + distribution zip
npm run format:check   # Prettier
npm run lint:docs      # Markdown (@s2j/docs-linter)
```

<!-- 
npm Publishing Instructions: [docs/publish.md](docs/publish.md).
 -->

npm 公開手順: [docs/publish.md](docs/publish.md)。

## Contributing

<!-- 
We look forward to your contributions. Please follow the steps below.
 -->

貢献をお待ちしています。以下の手順に従ってください。

<!-- 
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m ‘Add some amazing feature’`).
4. Push to the feature branch (`git push origin feature/amazing-feature`).
5. Open a pull request.
 -->

1. リポジトリをフォークしてください。
2. 機能ブランチを作成してください (`git checkout -b feature/amazing-feature`)。
3. 変更をコミットしてください (`git commit -m 'Add some amazing feature'`)。
4. 機能ブランチにプッシュしてください (`git push origin feature/amazing-feature`)。
5. Pull Request を開いてください。

<!-- 
*For detailed specifications, see [docs/specs.md](docs/specs.md).*
 -->

*詳細な仕様については、[docs/specs.md](docs/specs.md) を参照してください。*

### Development Guidelines

<!-- 
* We recommend running `npm run lint` / `npm test` / `npm run test:doctor` / `npm run format:check` / `npm run lint:docs` before committing.
* For specification changes, please update the canonical files in `docs/` and [decisions/](docs/decisions/).
 -->

* コミット前に `npm run lint` / `npm test` / `npm run test:doctor` / `npm run format:check` / `npm run lint:docs` を推奨します。
* 仕様変更は `docs/` の正本ファイルと [decisions/](docs/decisions/) を更新してください。

## Contributors & Developers

<!-- 
**“S2J Acknowledgements”** is open-source software. The following individuals have contributed to this tool.
 -->

**"S2J Acknowledgements"** はオープンソース・ソフトウェアです。以下の皆様がこのツールに貢献しています。

<!-- 
* **Developer**: Koutarou ISHIKAWA
 -->

* **開発者**: Koutarou ISHIKAWA

## Acknowledgments

<!-- 
* Pipeline: [Syft](https://github.com/anchore/syft), [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice), and optionally [Feluda](https://github.com/LF-Engineering/feluda) (Legacy Notice is [ONOT](https://github.com/stein2nd/onot))
* Reference for CLI and documentation structure: [S2J Docs Linter](https://github.com/stein2nd/docs-linter)
* UI integration: [S2J About Window](https://github.com/stein2nd/s2j-about-window)
 -->

* パイプライン: [Syft](https://github.com/anchore/syft)、[**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice)、任意で [Feluda](https://github.com/LF-Engineering/feluda) (レガシー Notice は [ONOT](https://github.com/stein2nd/onot))
* CLI、ドキュメント構成の参考: [S2J Docs Linter](https://github.com/stein2nd/docs-linter)
* 表示連携: [S2J About Window](https://github.com/stein2nd/s2j-about-window)
