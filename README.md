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

S2J Acknowledgements は、ホストプロジェクトで利用するサードパーティー製ソフトウェア、ライブラリ、ツール向けの **謝辞** (`ACKNOWLEDGEMENTS.md` 等) を生成する、薄い **npm CLI オーケストレーター** です。[S2J Docs Linter](https://github.com/stein2nd/docs-linter) (`@s2j/docs-linter`) と同型に、`init` / `doctor` / `generate` で再現可能なワークフローを提供します。[Syft](https://github.com/anchore/syft) (SPDX フォーマットの SBOM。未設定時は PATH の `syft`、任意で **`tools.syftPath`** と [stein2nd/syft](https://github.com/stein2nd/syft) fork の Notice enrichment)、[**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (Markdown Notice。プリセットは `pipeline.engine: "oss-notice"` デフォルト)、オプショナルな [Feluda](https://github.com/anistark/feluda) はパッケージに同梱せず、子プロセスとして呼び出します。レガシー `engine: onot` では [ONOT](https://github.com/stein2nd/onot) をホストの `./venv/` 経由で利用します。

<!-- 
The generated Markdown can be bundled and displayed using, for example, the `acknowledgementsResourceName` from the [S2J About Window](https://github.com/stein2nd/s2j-about-window).
 -->

生成した Markdown は、たとえば [S2J About Window](https://github.com/stein2nd/s2j-about-window) の `acknowledgementsResourceName` からバンドルして表示できます。

## Features

<!-- 
* **CLI**: `init` / `doctor` / `generate` and JSON Schema configuration (`ack.config.json`)
* **Presets**: `macos-app` / `ios-app` / `wordpress` / `dir` (default `pipeline.engine: “oss-notice”`, includes `onot.yaml` template)
* **Pipeline**: Syft (SPDX JSON. Optionally, for the Notice filesystem enrichment fork, use **`syft.extraArgs`**) → (when there are 2 or more targets) SPDX merge → SPDX preprocessing (product name, `{SCAN:app}` renaming, deny list, host license, **`packageOverrides`**, npm weak version duplication resolution) → (Optional) Feluda → [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (`@s2j/oss-notice`) → Output to the host-specified path
* **Notice**: The preset is `oss-notice` by default. `generate` outputs **`{outputStem}.notice.json`** and a transitional `.md` file ([ADR-010](docs/decisions/010-notice-runtime-payload.md)). The boilerplate language is the presentation layer ([@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md)). **`pipeline.noticeLocale`** is deprecated. The legacy setting is `engine: onot` ([ONOT](https://github.com/stein2nd/onot) + `./venv/`)
* **Xcode applications (`macos-app` / `ios-app`)**: Resolution of Release-series `.app` files (e.g., `Release-iphonesimulator` for iOS). **OSS Notice** The heading (`OSS Notice for …`) is resolved as the SPDX `documentName` in the following order: literal `pipeline.noticeProductName` → declarative `pipeline.noticeProductNameRef` (XcodeGen / plist) → `xcode.productName` ([ADR-007](docs/decisions/007-notice-product-name-resolution.md))
* **`tools.syftPath`:** Specifies the Syft executable using a path relative to the host root or an absolute path. If not set, uses `syft` from the PATH (typically [anchore/syft](https://github.com/anchore/syft)). If the file does not exist when a path is specified, **do not fall back to PATH** ([`syft-path.ts`](src/lib/syft-path.ts), [pipeline.md](docs/pipeline.md))
* **Syft fork (optional):** A fork on the [`s2j/notice-filesystem-enrichment`](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment) branch passes the `--notice-filesystem-enrichment` arguments via **`syft.extraArgs`** (Acknowledgments are not automatically added). See [ADR-008](docs/decisions/008-spm-sbom-license-and-copyright.md) for the design, and [sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) § fork for the procedure
* **`packageOverrides`:** For lines that Syft leaves as `NOASSERTION` or empty in SPM, etc., or for **audit and display purposes** in composite SPDX. `pipeline.packageOverrides[]` fills in `licenseDeclared` / `copyrightText` for `match.name` + `match.version` (default is `fill-unknown`; Feluda **before**). Lines where SPDX was already included in a fork may also be marked as `patched0`. `doctor` performs **ack.config validation**; `generate` issues a WARN for unmatched lines; `--verbose` displays the number of patches ([ADR-008](docs/decisions/008-spm-sbom-license-and-copyright.md))
* **Quality**: Run `test:doctor` for Vitest and ACK fixtures; perform static analysis with ESLint and `tsc6` (`npm run lint`); GitHub Actions publishes to npm when a release tag `v*` is pushed ([docs/publish.md](docs/publish.md))
 -->

* **CLI**: `init` / `doctor` / `generate` と JSON Schema 設定 (`ack.config.json`)
* **プリセット**: `macos-app` / `ios-app` / `wordpress` / `dir` (`pipeline.engine: "oss-notice"` デフォルト、`onot.yaml` テンプレート同梱)
* **パイプライン**: Syft (SPDX JSON。任意で fork の Notice filesystem enrichment は **`syft.extraArgs`**) → (2+ ターゲット時) SPDX マージ → SPDX 前処理 (製品名、`{SCAN:app}` リネーム、denylist、ホスト License、**`packageOverrides`**、npm 弱バージョン重複統合) → (任意) Feluda → [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) (`@s2j/oss-notice`) → ホスト指定パスに出力
* **Notice**: プリセットは `oss-notice` デフォルト。`generate` は **`{outputStem}.notice.json`** と移行期の `.md` を出力 ([ADR-010](docs/decisions/010-notice-runtime-payload.md))。ボイラープレートの言語は表示層 ([@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md))。**`pipeline.noticeLocale`** は非推奨。レガシーは `engine: onot` ([ONOT](https://github.com/stein2nd/onot) + `./venv/`)
* **Xcode アプリケーション (`macos-app` / `ios-app`)**: Release 系 `.app` の解決 (iOS は `Release-iphonesimulator` 等)。**OSS Notice** 見出し (`OSS Notice for …`) は SPDX `documentName` として、リテラル `pipeline.noticeProductName` → 宣言的 `pipeline.noticeProductNameRef` (XcodeGen / plist) → `xcode.productName` の順で解決 ([ADR-007](docs/decisions/007-notice-product-name-resolution.md))
* **`tools.syftPath`:** Syft 実行ファイルをホストルート相対または絶対パスで指定。未設定時は PATH の `syft` (多くの場合 [anchore/syft](https://github.com/anchore/syft))。パス指定時にファイルがない場合は **PATH にフォールバックしない** ([`syft-path.ts`](src/lib/syft-path.ts)、[pipeline.md](docs/pipeline.md))
* **Syft fork (任意):** ブランチ [`s2j/notice-filesystem-enrichment`](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment) 上の fork は `--notice-filesystem-enrichment` 系を **`syft.extraArgs`** で渡す (Acknowledgements は自動付与しない)。設計は [ADR-008](docs/decisions/008-spm-sbom-license-and-copyright.md)、手順は [sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) § fork
* **`packageOverrides`:** SPM 等で Syft が `NOASSERTION` / 空のまま残す行、または複合 SPDX の **監査・表示寄せ** 用。`pipeline.packageOverrides[]` で `match.name` + `match.version` に `licenseDeclared` / `copyrightText` を補完 (`fill-unknown` デフォルト、Feluda **前**)。fork で先に SPDX が載った行は `patched0` でも可。`doctor` は **ack.config validation**、`generate` は未マッチ WARN、`--verbose` で patch 件数 ([ADR-008](docs/decisions/008-spm-sbom-license-and-copyright.md))
* **品質**: Vitest と ACK フィクスチャ向け `test:doctor`、ESLint と `tsc6` (`npm run lint`) で静的検証し、リリース tag `v*` の push で GitHub Actions が npm に公開する ([docs/publish.md](docs/publish.md))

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
* [Syft](https://github.com/anchore/syft) (Must be installed separately on the host; it is not included in `init`. `doctor` and `generate` require `syft` to be in the PATH or **`tools.syftPath`**). To supplement the License/Copyright information during the S2J checkout, build a fork of [stein2nd/syft](https://github.com/stein2nd/syft) and configure `syft.extraArgs` ([install.md](docs/install.md), [usage.md](docs/usage.md) § Syft)
* When running `generate` (preset default): [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) — Run `npm i -D @s2j/oss-notice` on the host (note that `init` **does not create a venv**)
* Legacy `pipeline.engine: “onot”`: Python v3+ and [ONOT](https://github.com/stein2nd/onot) (`init` creates `./venv/` + pip). For details, see [docs/install.md](docs/install.md)
 -->

* Node.js v22+
* ホスト OS: **macOS** または **Linux** (v1は Windows スコープ外)
* [Syft](https://github.com/anchore/syft) (ホストに別途インストール、`init` では入れない。`doctor` / `generate` は PATH 上の `syft` または **`tools.syftPath`**)。S2J で checkout の License/Copyright を補う場合は [stein2nd/syft](https://github.com/stein2nd/syft) fork のビルド + `syft.extraArgs` ([install.md](docs/install.md)、[usage.md](docs/usage.md) § Syft)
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
`init` sets up `ack.config.json` and `onot.yaml` in an **idempotent** manner (the default preset is `oss-notice`. **It does not create a venv**). Catalog diagnostics for `onot.yaml` are handled by `@s2j/oss-notice doctor` rather than Acknowledgements. For details, see [docs/usage.md](docs/usage.md) and [docs/install.md](docs/install.md).
 -->

`init` は `ack.config.json` と `onot.yaml` を **冪等** に用意します (プリセットは `oss-notice` デフォルト。**venv は作りません**)。`onot.yaml` のカタログ診断は Acknowledgements ではなく `@s2j/oss-notice doctor` に任せます。詳細は [docs/usage.md](docs/usage.md) と [docs/install.md](docs/install.md)。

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
Examples by host: [examples/cozy-brew](examples/cozy-brew/) (macOS, `tools.syftPath` + fork `extraArgs`, `noticeProductNameRef`, `packageOverrides`), [examples/wordpress-plugin](examples/wordpress-plugin/). The actual host [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) has its fork already configured in the production `ack.config.json` file.
 -->

ホスト別の例: [examples/cozy-brew](examples/cozy-brew/) (macOS、`tools.syftPath` + fork `extraArgs`、`noticeProductNameRef`、`packageOverrides`)、[examples/wordpress-plugin](examples/wordpress-plugin/)。実ホスト [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) は本番 `ack.config.json` に fork 配線済み。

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

### Syft executable file and fork Notice enrichment (optional)

<!-- 
The preset assumes the use of **official Syft**. If `tools.syftPath` remains unset, `which(“syft”)` (at the beginning of the PATH) will be used.
 -->

プリセットは **公式 Syft** 想定です。未設定の `tools.syftPath` のままでは `which("syft")` (PATH 先頭) が使われます。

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

<!-- 
Check the `config:` and resolution path in the `doctor` syft line, and use `generate --verbose` to verify that the actual command starts with that binary. The `--dry-run` syft line remains as the placeholder `syft` ([pipeline.md](docs/pipeline.md)). The official version on the fork is [docs_mod/integration/s2j-acknowledgements.md](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md).
 -->

`doctor` の syft 行で `config:` / 解決パスを確認し、`generate --verbose` で実コマンド先頭がそのバイナリであることを確認します。`--dry-run` の syft 行はプレースホルダ `syft` のままです ([pipeline.md](docs/pipeline.md))。fork 側の正本は [docs_mod/integration/s2j-acknowledgements.md](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md)。

### Package Overrides (監査層 / SPM 残差)

<!-- 
**Official Syft only** often leaves the `checkout` line as `(unknown)` / `NOASSERTION` (first consider [fork Notice enrichment](#syft-executable-and-fork-notice-enrichment-optional)). For lines that still remain, or for composite SPDX files where you want the Notice to be limited to **the single word “MIT”**, use **`pipeline.packageOverrides`** to include the `licenseDeclared` and `copyrightText` from the SPDX `packages[]` in the audit values. Pin `match.version` so that it **exactly matches** the SPDX `versionInfo`. The official version of the acceptance procedure is [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md#p8-acceptance-package-overrides-cozy-brew), and an example rule is available at [examples/cozy-brew/ack.package-overrides.example.json](examples/cozy-brew/ack.package-overrides.example.json) (`@s2j/acknowledgements` **^0.4.0**).
 -->

**公式 Syft のみ** では checkout 行が `(unknown)` / `NOASSERTION` のまま残ることが多いです (まず [fork Notice enrichment](#syft-実行ファイルと-fork-notice-enrichment-任意) を検討)。それでも残る行や、Notice で **MIT 一語** に寄せたい複合 SPDX 向けに **`pipeline.packageOverrides`** で SPDX `packages[]` の `licenseDeclared` / `copyrightText` を監査値に載せます。`match.version` は SPDX `versionInfo` と **完全一致** で pin します。受け入れ手順の正本は [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md#p8受け入れ-packageoverrides-cozy-brew)、ルール例は [examples/cozy-brew/ack.package-overrides.example.json](examples/cozy-brew/ack.package-overrides.example.json) (`@s2j/acknowledgements` **^0.4.0**)。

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

## Generation Pipeline

<!-- 
In the host's **CI / Build**, running `npx s2j-acknowledgements generate` generates **`ACKNOWLEDGEMENTS.md`** (or the `output` specified in `ack.config.json`). This package is an **orchestrator** that launches external tools in sequence; it does not handle the display of WordPress admin help or Swift About UI.
 -->

ホストの **CI / ビルド** で `npx s2j-acknowledgements generate` が **`ACKNOWLEDGEMENTS.md`** (または `ack.config.json` の `output`) を用意します。本パッケージは外部ツールを直列に起動する **オーケストレーター** で、WordPress 管理画面ヘルプや Swift About UI の表示は扱いません。

<!-- 
1. Resolve the targets to be scanned from **`ack.config.json`** and run **Syft** (if there are multiple targets, output partial SPDX JSON to `workDir`).
2. When there are multiple targets, **merge** them using `name@version`, followed by **SPDX preprocessing** (`prepareSpdxFile`: path anonymization, Notice product names, `.app` / WordPress host lines, denylist, license in the host `package.json`, `packageOverrides`, **weak version duplication consolidation** for npm `file:` and similar, collapsing the Copyright table). For details, see [pipeline.md](docs/pipeline.md). 
3. If `pipeline.feluda` is enabled, optionally run **Feluda**.
4. With `pipeline.engine: “oss-notice”` (default), use [**S2J OSS Notice**] (https://github.com/stein2nd/s2j-oss-notice) `generate` (`-f notice-json -f md`) generates the payload and **legacy `.md`** from the SBOM and `onot.yaml`. The legacy `engine: “onot”` uses ONOT in the host `./venv/` directory.
5. Copy **`{outputStem}.notice.json`** and **`output`** (`.md`), then organize the `workDir` according to the policy ([ADR-010](docs/decisions/010-notice-runtime-payload.md)).
 -->

1. **`ack.config.json`** からスキャン対象を解決し、**Syft** を実行 (複数ターゲットなら partial SPDX JSON を `workDir` に出力)。
2. ターゲットが複数あるときは `name@version` で **マージ** し、続けて **SPDX 前処理** (`prepareSpdxFile`: パス匿名化、Notice 製品名、`.app` / WordPress ホスト行、denylist、ホスト `package.json` の license、`packageOverrides`、npm `file:` 等の **弱バージョン重複統合**、表用 Copyright 折りたたみ)。詳細は [pipeline.md](docs/pipeline.md)。
3. `pipeline.feluda` が有効なら **Feluda** を任意実行。
4. `pipeline.engine: "oss-notice"` (デフォルト) では [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice) `generate` (`-f notice-json -f md`) で SBOM と `onot.yaml` からペイロードと **レガシー `.md`** を生成。レガシー `engine: "onot"` はホスト `./venv/` の ONOT。
5. **`{outputStem}.notice.json`** と **`output`** (`.md`) をコピーし、方針に応じて `workDir` を整理 ([ADR-010](docs/decisions/010-notice-runtime-payload.md))。

<!-- 
The official documentation for each step is [pipeline.md](docs/pipeline.md). For information on connecting the Notice engine, please see the sister document [S2J OSS Notice > pipeline-integration.md](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/pipeline-integration.md).
 -->

段ごとの正本は [pipeline.md](docs/pipeline.md) です。Notice エンジン接続は、姉妹 [S2J OSS Notice > pipeline-integration.md](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/pipeline-integration.md) をご覧ください。

<!-- 
**The UI display for “About / License / Acknowledgments”** is handled by the [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) and the [S2J About Window](https://github.com/stein2nd/s2j-about-window) (display only).
 -->

**About / License / Acknowledgements の UI 表示** は [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) と [S2J About Window](https://github.com/stein2nd/s2j-about-window) が担当します (表示のみ)。

```mermaid
flowchart LR
  subgraph hostCI["Host CI / Build"]
    syft["Syft (S2J fork)"]
    feluda["Feluda (optional)"]
    notice["S2J OSS Notice"]
    ackgen["S2J Acknowledgements"]
    artifact["ACKNOWLEDGEMENTS.md"]
    syft --> feluda --> notice --> ackgen --> artifact
  end
  subgraph display["Display only (not this package)"]
    artifact --> wp["S2J WP Help Tab — Admin Panel Help Tab"]
    artifact --> about["S2J About Window — About / License / Acknowledgements Button"]
  end
```

<!-- 
The full text of the license (such as the official English version of the GPL) is not covered by this pipeline. The host includes the repository's `LICENSE` file separately (the WP Help tab uses `PlainFile`, and the About window uses `licenseResourceName`).
 -->

License 全文 (GPL 英文正本など) は本パイプラインの対象外です。ホストがリポジトリの `LICENSE` を別途同梱します (WP Help Tab は `PlainFile`、About Window は `licenseResourceName`)。

<!-- 
| Level | Tool | Notes |
| --- | --- | --- |
| 1 | [Syft (S2J fork)](https://github.com/stein2nd/syft/tree/s2j/gpl-appendix-copyright-marker) | SBOM / Dependency scan (`tools.syftPath` / `syft.extraArgs` are defined in [pipeline.md](docs/pipeline.md)) |
| 2 | [Feluda](https://github.com/anistark/feluda) | **Optional** (Can be omitted based on host policy) |
| 3 | [S2J OSS Notice](https://github.com/stein2nd/s2j-oss-notice) | Notice formatting (`pipeline.engine: “oss-notice”`) |
| 4 | **S2J Acknowledgments** (this package) | Merge, SPDX preprocessing, launch child processes, copy to `output` |
| — | [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) | WordPress admin panel **Help tab** |
| — | [S2J About Window](https://github.com/stein2nd/s2j-about-window) | Swift **About / License / Acknowledgements** sheet |
 -->

| 段 | ツール | 備考 |
| --- | --- | --- |
| 1 | [Syft (S2J fork)](https://github.com/stein2nd/syft/tree/s2j/gpl-appendix-copyright-marker) | SBOM / 依存スキャン (`tools.syftPath` / `syft.extraArgs` は [pipeline.md](docs/pipeline.md)) |
| 2 | [Feluda](https://github.com/anistark/feluda) | **任意** (ホスト方針で省略可) |
| 3 | [S2J OSS Notice](https://github.com/stein2nd/s2j-oss-notice) | Notice 整形 (`pipeline.engine: "oss-notice"`) |
| 4 | **S2J Acknowledgements** (本パッケージ) | マージ、SPDX 前処理、子プロセス起動、`output` へのコピー |
| — | [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) | WordPress 管理画面 **ヘルプタブ** |
| — | [S2J About Window](https://github.com/stein2nd/s2j-about-window) | Swift **About / License / Acknowledgements** シート |

## CLI Reference

<!-- 
| Command | Description |
| --- | --- |
| `init --preset <name>` | Templates for `ack.config.json` and `onot.yaml` (By default, `oss-notice` uses **no venv**. Only `engine: onot` uses `./venv/` + pip) |
| `doctor [--config path]` | Syft (`tools.syftPath` or PATH), `s2j-oss-notice` (legacy: onot), Feluda if needed, recommended versions, **ack.config validation** (Ajv + `packageOverrides` duplicates result in an ERROR before generation), **OSS Notice title** (resolved display name and `source`. `WARN` if Ref fails or is generic) |
| `generate [--config path]` | SBOM generation → merge → SPDX preprocessing (`packageOverrides`) → Notice (unmatched overrides result in `WARN`) using Syft from `tools.syftPath` or PATH |
| `generate --dry-run` | Target resolution, command sequence with **Syft placeholders**, preview of the resolved SPDX `documentName` (no writing) |
| `generate --verbose` | Command line including the **actual Syft path** of child processes, number of `packageOverrides` patches (`info:` / `verbose:`) |
 -->

| コマンド | 説明 |
| --- | --- |
| `init --preset <name>` | `ack.config.json`、`onot.yaml` のテンプレート (`oss-notice` デフォルトでは **venv なし**。`engine: onot` のみ `./venv/` + pip) |
| `doctor [--config path]` | Syft (`tools.syftPath` または PATH)、`s2j-oss-notice` (レガシーは onot)、必要時 Feluda、推奨バージョン、**ack.config validation** (Ajv + `packageOverrides` 重複は generate 前 ERROR)、**OSS Notice title** (解決済み表示名と `source`。Ref 失敗、generic 時は `WARN`) |
| `generate [--config path]` | `tools.syftPath` または PATH の Syft で SBOM → マージ → SPDX 前処理 (`packageOverrides`) → Notice (未マッチ override は WARN) |
| `generate --dry-run` | ターゲット解決、**syft プレースホルダ** 付きコマンド列、解決後の SPDX `documentName` のプレビュー (書き込みなし) |
| `generate --verbose` | 子プロセスの **実 Syft パス** を含むコマンド行、`packageOverrides` の patch 件数 (`info:` / `verbose:`) |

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
| [docs/presets.md](docs/presets.md) | Four presets (`macos-app` / `ios-app` / `wordpress` / `dir`) |
| [docs/ios-app-preset.md](docs/ios-app-preset.md) | iOS preset design and implementation checklist ([ADR-004](docs/decisions/004-ios-app-preset.md)) |
| [docs/xcode-target-resolution.md](docs/xcode-target-resolution.md) | macOS / iOS Release `.app` Resolution Order |
| [docs/pipeline.md](docs/pipeline.md) | `tools.syftPath`, fork `extraArgs`, Syft → Merge → SPDX Preprocessing → Feluda → **S2J OSS Notice** / Legacy onot |
| [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) | License/Copyright separation, § fork, P8 (`packageOverrides`) acceptance |
| [docs/decisions/008-spm-sbom-license-and-copyright.md](docs/decisions/008-spm-sbom-license-and-copyright.md) | SPM-dependent SPDX / Notice (Draft C and Fork Draft F, 3 buckets, Cozy Brew real-world testing) |
| [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md) | ADR-008 Proposal C: Definitive Behavior (P8) |
| [docs/install.md](docs/install.md) | Syft (PATH / `tools.syftPath`, fork flag), `@s2j/oss-notice`, legacy onot, Feluda |
| [docs/usage.md](docs/usage.md) | Host scripts and operational workflow |
| [docs/layout.md](docs/layout.md) | Repository structure, `dist/`, `presets/`, schema |
| [docs/implementation.md](docs/implementation.md) | v1 Phase-Specific Task IDs (P0–P8, `packageOverrides`) |
| [docs/status.md](docs/status.md) | Implementation % · Completion Criteria Checklist · Roadmap |
| [docs/e2e.md](docs/e2e.md) | Manual E2E (Syft + Notice Engine) Procedure |
| [docs/publish.md](docs/publish.md) | npm Publication Checklist (tag `v*`) |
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
| [docs/pipeline.md](docs/pipeline.md) | `tools.syftPath`、fork `extraArgs`、Syft → マージ → SPDX 前処理 → Feluda → **S2J OSS Notice** / レガシー onot |
| [docs/sbom-license-copyright-trace.md](docs/sbom-license-copyright-trace.md) | License/Copyright 切り分け、§ fork、P8 (`packageOverrides`) 受け入れ |
| [docs/decisions/008-spm-sbom-license-and-copyright.md](docs/decisions/008-spm-sbom-license-and-copyright.md) | SPM 依存の SPDX / Notice (案 C と fork 案 F、3バケツ、Cozy Brew 実測) |
| [docs/issue-package-overrides-adr-008.md](docs/issue-package-overrides-adr-008.md) | ADR-008案 C 振る舞い正本 (P8) |
| [docs/install.md](docs/install.md) | Syft (PATH / `tools.syftPath`、fork フラグ)、`@s2j/oss-notice`、レガシー onot、Feluda |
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
* `src/` — TypeScript CLI and pipeline implementation (resolves `tools.syftPath` in `lib/syft-path.ts`)
* `presets/` — Presets included with npm
* `schema/` — `ack.config.json` JSON Schema
* `scripts/` — `test-doctor.sh`, distribution ZIP, etc.
* `docs/` — Markdown documentation
* `docs_mod/` (**[stein2nd/syft](https://github.com/stein2nd/syft)** side) — Documentation specific to this fork (to avoid mixing with the upstream README)
 -->

* `src/` — TypeScript CLI とパイプライン実装 (`lib/syft-path.ts` で `tools.syftPath` 解決)
* `presets/` — npm 同梱プリセット
* `schema/` — `ack.config.json` JSON Schema
* `scripts/` — `test-doctor.sh`、配布 zip 等
* `docs/` — 仕様 Markdown
* `docs_mod/` (**[stein2nd/syft](https://github.com/stein2nd/syft)** 側) — fork 下流専用ドキュメント (上流 README と混在させない)

### Multi-root Workspaces with Syft Fork

<!-- 
In [s2j-acknowledgements.code-workspace](./s2j-acknowledgements.code-workspace), you can open **this repo + the adjacent `../syft` fork** (branch `s2j/notice-filesystem-enrichment`) at the same time (Assuming that `~/GitHub/s2j-acknowledgements` and `~/GitHub/syft` are located side by side). Please reopen this file via **File → Open Workspace from File…**. For host verification, build the fork into `bin/syft` and then set `tools.syftPath` to point to it.
 -->

[s2j-acknowledgements.code-workspace](./s2j-acknowledgements.code-workspace) で **本リポ + 隣の `../syft` fork** (ブランチ `s2j/notice-filesystem-enrichment`) を同時に開けます (`~/GitHub/s2j-acknowledgements` と `~/GitHub/syft` が並ぶ前提)。**File → Open Workspace from File…** でこのファイルを開き直してください。ホスト検証は fork を `bin/syft` にビルドしてから `tools.syftPath` で指します。

<!-- 
You can generate the Syft `docs_mod/` template as follows (run `npm install` and `lint:docs` in the `docs_mod` directory on your fork):
 -->

Syft の `docs_mod/` テンプレートは次で生成できます (fork 側で `npm install` / `lint:docs` は `docs_mod` 内):

```zsh
node scripts/bootstrap-syft-docs-mod.mjs
# または SYFT_ROOT=~/GitHub/syft node scripts/bootstrap-syft-docs-mod.mjs
```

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
* Pipeline: [Syft](https://github.com/anchore/syft), a fork of [stein2nd/syft](https://github.com/stein2nd/syft) for S2J hosts (Notice enrichment), [**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice), optionally [Feluda](https://github.com/LF-Engineering/feluda) (legacy Notice is [ONOT](https://github.com/stein2nd/onot))
* Reference for CLI and documentation structure: [S2J Docs Linter](https://github.com/stein2nd/docs-linter)
* Display integration: [S2J About Window](https://github.com/stein2nd/s2j-about-window)
 -->

* パイプライン: [Syft](https://github.com/anchore/syft)、S2J ホスト向け [stein2nd/syft](https://github.com/stein2nd/syft) fork (Notice enrichment)、[**S2J OSS Notice**](https://github.com/stein2nd/s2j-oss-notice)、任意で [Feluda](https://github.com/LF-Engineering/feluda) (レガシー Notice は [ONOT](https://github.com/stein2nd/onot))
* CLI、ドキュメント構成の参考: [S2J Docs Linter](https://github.com/stein2nd/docs-linter)
* 表示連携: [S2J About Window](https://github.com/stein2nd/s2j-about-window)
