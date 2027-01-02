# S2J-Acknowledgements - CHANGELOG

## unreleased

## 0.7.1 - 2027-01-02

### Fixed

* **CLI bin:** `vite build` 後に `dist/bin/cli.js` に **0o755** を付与 (`chmod-cli-bin`、[vite.config.ts](./vite.config.ts))。`npm link` / 兄弟リポから `bin` を直接実行するときの EACCES を防ぐ (shebang は既存 `shebang-cli` プラグイン)

### Changed

* **`.gitignore`:** ローカル npm キャッシュ用 `.npm-cache/` を追跡対象外に

## 0.7.0 - 2027-01-02

### Added

* **SPDX 前処理:** `collapseWeakDuplicatePackagesByName` — 同一 `name` で弱い `versionInfo` (`UNKNOWN` 等) と具体バージョンが共存する場合、1行に統合。`generate --verbose` で件数を表示 ([`spdx-anonymize.ts`](./src/domain/spdx-anonymize.ts)、[`pipeline.ts`](./src/application/pipeline.ts))。典型は WordPress の npm `file:` + `scanPaths` ([pipeline.md](./docs/pipeline.md))

### Changed

* **ADR-010 / Notice 出力:** `oss-notice` が `-f notice-json -f md` で生成し、`findOnotNoticeJson` 経由で **`{outputStem}.notice.json`** と移行期 **`output`** (`.md`) をコピー ([`oss-notice.ts`](./src/application/oss-notice.ts)、[`onot-output.ts`](./src/application/onot-output.ts)、[ADR-010](./docs/decisions/010-notice-runtime-payload.md))。ボイラープレート l10n は表示層 ([@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md))
* **`pipeline.noticeLocale`:** 非推奨・**無視** (警告のみ。**0.6.0** の `--locale` 付与を [`oss-notice.ts`](./src/application/oss-notice.ts) から削除)
* **設定 schema:** `noticeLocale` に非推奨の説明を追記 ([`ack.config.schema.json`](./schema/ack.config.schema.json))
* **docs / テスト:** 仕様、README、例を上記に同期。Vitest **82** 件 (`onot-output`、`notice-engine`、`spdx-anonymize` 等)

### Verified

* **macOS About (手動):** Cozy Brew **v1.4.0** + About Window — アプリ言語 JA/EN でボイラープレート追随 ([test-results.md](./docs/test-results.md) `Cozy-Brew-about-l10n-adr010`)
* **WordPress npm `file:` (手動):** Inquiry Destination — `scanPaths` + 弱バージョン統合 ([test-results.md](./docs/test-results.md) `Inquiry-Destination-npm-file`)

## 0.6.0 - 2026-12-31

### Added

* **`pipeline.noticeLocale`:** `engine: oss-notice` 時に `s2j-oss-notice generate --locale` を付与 ([`oss-notice.ts`](./src/application/oss-notice.ts)、[`pipeline.ts`](./src/application/pipeline.ts))。schema / [config-schema.md](./docs/config-schema.md)、[pipeline.md](./docs/pipeline.md)、[usage.md](./docs/usage.md)。正本 [@s2j/oss-notice ADR-007](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/007-notice-markdown-i18n.md)
* **テスト:** [`notice-engine.test.ts`](./src/application/notice-engine.test.ts)、[`validate-ack-config.test.ts`](./src/domain/validate-ack-config.test.ts) — `noticeLocale` / `planPipeline` の `--locale ja`

### Changed

* **docs:** [status.md](./docs/status.md) 各見出しを **0.6.0** 実装に同期 (P4-07、Vitest **80** 件)

## 0.5.5 - 2026-12-31

### Changed

* LICENSE の GPL テンプレートを置き換え、著作権 (C) `2026 Koutarou ISHIKAWA` とプログラム名を明記 (tarball 同梱)
* **dependencies:** `plist` **6.0.3**、`ajv` **8.21.0**
* **devDependencies:** `@s2j/docs-linter`、`@typescript/native`、`typescript-eslint`、`vite`、`globals` 等の更新 (CLI 配布物の挙動変更なし。Vitest **78** 件 green)

## 0.5.4 - 2026-12-26

### Changed

* **README:** `## Generation Pipeline` を追加 (Usage と CLI Reference の間)。Syft → Feluda → [S2J OSS Notice](https://github.com/stein2nd/s2j-oss-notice) → 本パッケージ → `ACKNOWLEDGEMENTS.md`、マージおよび SPDX 前処理、表示は [WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) / [About Window](https://github.com/stein2nd/s2j-about-window)。姉妹 README と同型 ([pipeline.md](./docs/pipeline.md)、[OSS Notice pipeline-integration](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/pipeline-integration.md))
* **docs:** [status.md](./docs/status.md) — WordPress 実ホストを **generate + WP Help Tab ヘルプ表示** まで済に更新 (G4、残タスク)。[test-results.md](./docs/test-results.md) — `Inquiry-Destination-wordpress` から「ヘルプ UI 未」を外し、横断行 `Inquiry-Destination-help-ui` (2026-12-26) を追加

### Verified

* **WordPress 表示 (手動):** Local Sites [S2J Inquiry Destination](https://github.com/stein2nd/s2j-inquiry-destination) テストベッドで [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) 経由の管理画面ヘルプ表示を確認。生成物は `Inquiry-Destination-wordpress` と同一 ([wp-help-tab test-results](https://github.com/stein2nd/s2j-wp-help-tab/blob/main/docs/test-results.md) `Inquiry-Destination-help-ui`)

## 0.5.3 - 2026-12-25

### Fixed

* **WordPress ホスト二重行:** 上記統合で `s2j-inquiry-destination` 等の npm 行と `LicenseRef-GPL` 製品行の二重表示を解消。`applyHostPackageLicenseToSpdx` は `LicenseRef-*` を `package.json` の SPDX で置換可能に (`isReplaceableHostPackageLicense`)
* **`generate`:** 製品行はあるが License がすでに充足しているとき、`host license … was not applied` を誤って出さない (`hostLicenseMatchingRows`)
* **Syft / 空白パス:** Local Sites 等、パスに空白を含むホストで `dir:` 接頭辞より argv の素のディレクトリを優先
* **Syft / `scan.exclude`:** `vendor/**` 等を `./vendor/**` に補正。`-q` で stderr が空でも失敗時にコマンド行を案内

### Changed

* **`wordpress` preset `scan.exclude`:** `**/vendor/**` を削除 (**partial-0** で vendor を索引し fork **P2-5** Copyright 補完を有効化)。`**/.github/**` / `**/tests/**` / `**/build/oss-notice/**` を追加 ([ADR-009](./docs/decisions/009-wordpress-vendor-scan-exclude.md))
* **Syft 起動:** [`syft-scan-args.ts`](./src/application/syft-scan-args.ts) に argv 組み立てを集約。スキャン先は `dir:` ではなく絶対パス、`scan.exclude` は Syft 向けに正規化 (`./` / `**/` 始まり)
* **`dry-run` / `--verbose`:** Syft、onot / `s2j-oss-notice` の表示を実 argv 相当に ([`shell-quote.ts`](./src/lib/shell-quote.ts) の `formatCommandLine`)。`planPipeline` の Syft 行は partial SBOM パスまで出力
* **SPDX 前処理 (WordPress):** `reconcileWordPressHostProductPackages` — プラグインヘッダー行と `package.json` manifest 行を `pipeline.noticeProductName` に1行化 ([pipeline.md](./docs/pipeline.md) SPDX マージ (v1) > マージ手順3*)
* **docs:** **ADR-009** と [008](./docs/decisions/008-spm-sbom-license-and-copyright.md) / [003](./docs/decisions/003-spdx-merge-and-syft.md) / [config-schema](./docs/config-schema.md) / [sbom-license-copyright-trace](./docs/sbom-license-copyright-trace.md) / [status](./docs/status.md) / [test-results](./docs/test-results.md) の整合。WordPress 例、[presets.md](./docs/presets.md)、[examples/wordpress-plugin](./examples/wordpress-plugin/README.md)
* **リポ設定:** `.gitignore` を `build/` 全体に拡張。`.prettierignore` で `build/` を format 対象外 (手動 SPDX デバッグで `lint` が落ちないように)

### Added

* **ADR-009:** WordPress `scan.exclude` と fork Composer Copyright の前提
* **テスト:** [`syft-scan-args.test.ts`](./src/application/syft-scan-args.test.ts)、[`shell-quote.test.ts`](./src/lib/shell-quote.test.ts)、[`pipeline.test.ts`](./src/application/pipeline.test.ts)、[`spdx-anonymize.test.ts`](./src/domain/spdx-anonymize.test.ts) (WordPress ホスト統合)、[`host-package-license.test.ts`](./src/domain/host-package-license.test.ts) (`readHostPackageName` / `LicenseRef-GPL`)
* **手動 E2E (記録):** Local Sites [S2J Inquiry Destination](https://github.com/stein2nd/s2j-inquiry-destination) + fork Syft — `s2j/wp-help-tab` Copyright、ホスト **GPL-3.0-or-later** 1行 ([test-results](./docs/test-results.md) `Inquiry-Destination-wordpress`)
* **npm:** `version:check:lock` / `version:sync:lock` — [`scripts/sync-package-lock-version.mjs`](./scripts/sync-package-lock-version.mjs) で `package.json` と `package-lock.json` ルート版を同期 ([publish.md](./docs/publish.md))

## 0.5.2 - 2026-12-16

### Fixed

* **Xcode `spm-checkouts`:** `derivedDataRootFromAppPath` ([`derived-data.ts`](./src/application/xcode/derived-data.ts)) — リポ内 `build/DerivedData/Build/Products/…/*.app` から `…/build/DerivedData` を返す (従来は `…/DerivedData/Build` となり `SourcePackages/checkouts` を見つけられず `.build/checkouts` にフォールバックしうる)。`~/Library/…/DerivedData/<hash>/Build/…` は従来どおり `<hash>` フォルダー
* **`resolveMacAppPath`:** 明示パス / `xcodebuild` / DerivedData 探索の `derivedDataFolder` を上記関数に一本化 (重複ロジック削除、[`resolve-app.ts`](./src/application/xcode/resolve-app.ts))

### Added

* **テスト:** Vitest — リポローカル `build/DerivedData` 経路 ([`derived-data.test.ts`](./src/application/xcode/derived-data.test.ts))

### Changed

* **docs:** [xcode-target-resolution.md](./docs/xcode-target-resolution.md) § DerivedData ルート / SPM checkouts、[pipeline.md](./docs/pipeline.md)、[presets.md](./docs/presets.md)、[implementation.md](./docs/implementation.md) P3-04、[config-schema.md](./docs/config-schema.md)、[ios-app-preset.md](./docs/ios-app-preset.md)
* **dependencies:** `plist` **5.2.2**
* **devDependencies:** ESLint / Prettier / Vite / `typescript-eslint` / `@s2j/docs-linter` 等の更新 (CLI 配布物の挙動変更なし)

## 0.5.1 - 2026-12-14

### Added

* **Notice 表 (focus #8):** `collapseSpdxCopyrightTextForNoticeTables` — SPDX 前処理8、`packageOverrides` の後、Feluda/oss-notice の直前で `packages[].copyrightText` の改行を **`; `** に折りたたみ (Components パイプ表のセル分裂対策)。`PrepareSpdxResult.copyrightTextCollapsedRows`、`generate --verbose` に `copyright collapsed N row(s)`
* **テスト:** Vitest — multiline `copyrightText` の折りたたみ ([`spdx-anonymize.test.ts`](./src/domain/spdx-anonymize.test.ts))

### Changed

* **docs:** [pipeline.md](./docs/pipeline.md) § SPDX 前処理8、[ack-sbom-license-trace.md](./docs/ack-sbom-license-trace.md) §二層、focus #8対応表、[status.md](./docs/status.md) focus **#8** (GPL/表崩れは [stein2nd/syft](https://github.com/stein2nd/syft) fork と Acknowledgements の二層。案 C `textual`→ MIT は未)

### Verified

* **Cozy Brew (macos-app):** fork Syft + **v0.5.1** 再 `generate` — Notice Components の **Copyright 列パイプ表分裂を解消** (`swiftui-math` は `; ` 1セル、`textual` は期待どおり)。`s2j-*` は **1行/パッケージ** だが Copyright 文言は FSF + GPL プレースホルダ ([ack-sbom-license-trace.md](./docs/ack-sbom-license-trace.md#ack-051--fork--notice-表-focus-8-再生成-2026-12-14-ack-sbom-license-trace-s-ack-051-focus8)、[test-results.md](./docs/test-results.md) `Cozy Brew-focus8-notice-copyright-051`)

## 0.5.0 - 2026-12-13

### Added

* **`tools.syftPath`:** `ack.config.json` の `tools.syftPath` で Syft 実行ファイルを指定。未設定時は PATH の `syft`。指定パスがないときはフォールバックせず失敗。解決は [`syft-path.ts`](./src/lib/syft-path.ts) (`doctor` は `config:` / `path:`、`generate` / `runSyftScan` で利用)
* **schema:** `ack.config.schema.json` — `tools.syftPath`
* **テスト:** Vitest [`syft-path.test.ts`](./src/lib/syft-path.test.ts)、`validate-ack-config` の `tools` 例
* **開発補助:** [`s2j-acknowledgements.code-workspace`](./s2j-acknowledgements.code-workspace)、[`scripts/bootstrap-syft-docs-mod.mjs`](./scripts/bootstrap-syft-docs-mod.mjs) (隣接 syft fork の `docs_mod` テンプレート)

### Changed

* **`syft.extraArgs`:** fork の Notice enrichment (`--notice-filesystem-enrichment` 等) はホスト設定のみ。Acknowledgements は自動付与しない ([pipeline.md](./docs/pipeline.md))
* **`generate --dry-run`:** Syft 行はプレースホルダ `syft` のまま (実パスは `--verbose` 本実行または `doctor`)
* **docs:** `tools.syftPath` と [stein2nd/syft](https://github.com/stein2nd/syft) ブランチ連携 — **ADR-008** (案 F / 3バケツ / 決定方針)、[sbom-license-copyright-trace.md](./docs/sbom-license-copyright-trace.md) § fork、[test-results.md](./docs/test-results.md) 横断行、仕様正本、README、[examples/cozy-brew](./examples/cozy-brew/)
* **CI:** `npm-publish.yml` — publish 前に `npm run build`、`--ignore-scripts`、同一 version が registry にあるときはスキップ
* **examples/cozy-brew:** `textual` の pin **0.5.0**、fork と `packageOverrides` の併用メモ

## 0.4.0 - 2026-12-11

### Added

* **[ADR-008](./docs/decisions/008-spm-sbom-license-and-copyright.md) 案 C:** `pipeline.packageOverrides[]` — SPDX `packages[]` の `licenseDeclared` / `copyrightText` を `match.name` + `match.version` で補完 (`fill-unknown` デフォルト、`force` 可)。`prepareSpdxFile` 内で denylist、ホスト License の後、Feluda 前に適用 ([issue-package-overrides-adr-008.md](./docs/issue-package-overrides-adr-008.md)、P8)
* **`src/domain/package-overrides.ts`:** `applyPackageOverridesToSpdx`、`isBlankOrUnknownSpdxCopyrightText` ([`host-package-license.ts`](./src/domain/host-package-license.ts))
* **`doctor`:** `ack.config validation` 行 (Ajv + `packageOverrides` 重複 `name@version`)
* **`generate`:** 未マッチルール WARN、`--verbose` で patch 件数、`info: packageOverrides patched …`
* **examples/cozy-brew:** `ack.package-overrides.example.json`、README § P8チェックリスト

### Changed

* **schema:** `ack.config.schema.json` — `pipeline.packageOverrides` (`match.version` 必須、license/copyright いずれか必須)
* **docs:** `config-schema.md` / `pipeline.md` / `implementation.md` (P8)、`sbom-license-copyright-trace.md` § P8受け入れ手順、`status.md`、`specs.md`、ADR-008案 C 採用、`docs_mod/` 昇格リダイレクト

## 0.3.1 - 2026-12-10

### Added

* **examples/cozy-brew:** `ack.config.notice-ref.example.json` (`noticeProductNameRef`: `xcodegen-display-name`)、README に Display Name 手順

### Changed

* **SPDX 前処理:** 製品名と同じ `packages[].name` の重複行を折りたたみ (`UNKNOWN` 等の弱い `versionInfo` を除去) — Notice Components の二重表示を抑止
* **README:** Features / Usage / CLI Reference に ADR-007 (製品名解決、`noticeProductNameRef`、doctor、`dry-run`)
* **docs:** v0.3.0実装に追随 — `config-schema.md` § Notice 製品名 (表整形)、`domain.md`、`usage.md`、`cli.md` `generate` WARN、`pipeline.md`、`layout.md` (`yaml` / `plist` 依存)、`e2e.md`、`status.md` (P7節)、`issue-notice-product-name-resolution.md` 受け入れ [x]、`xcode-target-resolution.md`、ADR-007 / `decisions/README.md`

## 0.3.0 - 2026-12-10

### Added

* **[ADR-007](./docs/decisions/007-notice-product-name-resolution.md):** `pipeline.noticeProductNameRef` — `from: xcodegen-display-name` (`project.yml` の `type: application` → `CFBundleDisplayName`) / `from: plist` (`path`、省略時 `key`: `CFBundleDisplayName`)。`macos-app` / `ios-app` のみ ([issue-notice-product-name-resolution.md](./docs/issue-notice-product-name-resolution.md))
* **Notice 製品名解決:** `resolveNoticeDocumentName(config, { hostRoot })` — 優先順はリテラル `noticeProductName` → Ref → `xcode.productName` → `host-sbom`。解決 `source` を返す ([implementation.md](./docs/implementation.md) P7完了)
* **dependencies:** `yaml`、`plist` (XcodeGen / plist 読取)

### Changed

* **`generate`:** SPDX 前処理で上記解決を使用。**ADR-007** WARN 表に沿って `stderr` に `warn:` 出力 (Ref 失敗、generic、リテラル併記時 Ref 無視)
* **`doctor`:** OSS Notice title に effective 名と `source` を表示。Ref 失敗、generic、Ref 無視時は `WARN`
* **docs:** `config-schema.md`、`pipeline.md`、`cli.md`、`specs.md` 正本表、`xcode-target-resolution.md`、`presets.md`、`ios-app-preset.md`、`status.md`、`implementation.md`
* **schema:** `ack.config.schema.json` — `noticeProductNameRef`、`wordpress` / `dir` で Ref 拒否

## 0.2.3 - 2026-12-09

### Changed

* **devDependencies:** Vite **8.4.2** (Rolldown)、ESLint v10.16、Prettier v3.10.2、`typescript-eslint` 8.75、`@s2j/docs-linter` 1.0.39など — CLI 配布物の挙動変更なし
* **README:** Vite v8 / Rolldown バッジ (`vite build` による `dist/bin/cli.js` 生成は従来どおり)
* **docs:** [status.md](./docs/status.md) registry **0.2.3**

## 0.2.2 - 2026-12-08

### Changed

* **docs:** `status.md`、`usage.md`、`install.md`、`cli.md`、`config-schema.md`、`implementation.md`、ADR-001/002を v0.2.1 / ADR-006 / `oss-notice` デフォルトに同期

## 0.2.1 - 2026-12-07

### Added

* **[ADR-006](./docs/decisions/006-onot-yaml-sync.md):** `onot.yaml.example` 配布正本と `@s2j/oss-notice init --preset` バイト同期 (姉妹 ADR-006フェーズ C、Issue [#2](https://github.com/stein2nd/s2j-acknowledgements/issues/2))

### Changed

* **`presets/**/onot.yaml.example` (4ファイル):** `macos-app` / `ios-app` / `wordpress` / `shared` (`dir` は `shared` が正本) — S2J OSS Notice 向けコメント、`company:` スキーマ URL。`wordpress` に欠けていた `company:` ブロックを追加
* **docs:** [presets.md](./docs/presets.md) `{@presets:s-onot-yaml-sync}`、`specs.md` 正本表、`decisions/README.md`、`status.md` (registry **0.2.1**、Issue *#2* Acknowledgements 側完了)

## 0.2.0 - 2026-12-07

### Breaking changes

* **0.1.x からのアップグレード:** `presets/*/defaults.json` に `pipeline.engine: "oss-notice"` を載せたため、ホストの `ack.config.json` で `engine` を書いていない場合、**マージ後は oss-notice** になる (`doctor` / `generate` が `s2j-oss-notice` を要求)。venv + [ONOT](https://github.com/stein2nd/onot) のまま使うには `"pipeline": { "engine": "onot" }` を明示し、`npm i -D @s2j/oss-notice` は不要

### Changed

* **`init`:** `oss-notice` 時は venv / pip onot をスキップ。`.gitignore` 案内と完了メッセージを engine に応じて分岐
* **`doctor`:** `oss-notice` 時は Python 行なし。`.gitignore` は `build/oss-notice/` のみ必須
* **`presets`:** 4プリセットすべて `pipeline.engine: "oss-notice"` をデフォルト化
* **docs / README:** [S2J OSS Notice](https://github.com/stein2nd/s2j-oss-notice) 推奨と onot レガシーの二本立て ([install.md](./docs/install.md)、[cli.md](./docs/cli.md)、[specs.md](./docs/specs.md)、[ADR-001](./docs/decisions/001-venv-and-init.md)、README 主要節)

## 0.1.21 - 2026-12-06

### Fixed

* **SPDX 前処理 (`prepareSpdxFile`):** Syft が `.app` スキャンで出す匿名化ルート行 `{SCAN:app}` が、`prunePathLikePackages` で削除されていた問題。Notice 製品名 (`pipeline.noticeProductName` / `xcode.productName` → SPDX `documentName`) にリネームしてからパス型行を除去する (`renameAnonymizedAppRootPackages`)。ホスト `package.json` の License 補完と onot Components の製品行を維持 (iOS / macOS `.app` スキャン向け)

### Added

* **Vitest:** `{SCAN:app}` → 製品名リネーム後にパス型パッケージ行が落ちないこと

### Changed

* **docs:** [test-results.md](./docs/test-results.md) に [S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard) 手動 E2E 行 (`preset: ios-app`、`0.1.21`、`ack:generate:skip-build` → `sync-ack-host-from-package.mjs`)。[ios-app-preset.md](./docs/ios-app-preset.md) 残タスク完了、[status.md](./docs/status.md) ロードマップ (Issue #1の iOS 節)、次アクション更新

* **docs:** SPDX 前処理、`{SCAN:app}` 製品行を [pipeline.md](./docs/pipeline.md) 正本に同期 ([ADR-003](./docs/decisions/003-spdx-merge-and-syft.md)、[config-schema.md](./docs/config-schema.md)、[presets.md](./docs/presets.md)、[status.md](./docs/status.md))

## 0.1.20 - 2026-12-06

### Fixed

* **CI dist-zip:** `presets/ios-app/defaults.json` と Xcode `resolve-app` 系を Prettier 整形 (`format:check` 未通過で tag `v0.1.19` の zip workflow が Lint で停止していた問題)。CLI 挙動の変更なし

### Changed

* **`npm run lint`:** `format:check` を含め、ローカルで dist-zip と同型の整形検査を通す

## 0.1.19 - 2026-12-06

### Added

* **preset `ios-app`:** 同梱 `presets/ios-app/` (`Release-iphonesimulator`・`xcode.sdk: iphonesimulator`)、schema の `preset` enum と optional `xcode.sdk`。`init --preset ios-app` ([ios-app-preset.md](./docs/ios-app-preset.md)、[ADR004](./docs/decisions/004-ios-app-preset.md))
* **`doctor`:** `ios-app` で `sdk` 未設定、`macos-app` で `sdk` ありのとき `xcode.sdk` WARN
* **Vitest:** `-sdk` 付き `xcodebuild` 引数、DerivedData の `Release-iphonesimulator` glob、`ios-app` + `sdk` の schema 検証

### Changed

* **Xcode ターゲット解決:** `macos-app` / `ios-app` を `resolveXcodeAppTargets` で共有。`resolveMacAppPath(..., { preset })` が preset 別デフォルト configuration (iOS: `Release-iphonesimulator`) と失敗文言を出す。`macos-app` では `xcode.sdk` を **無視** (`xcodebuild` に `-sdk` なし)
* **docs / README:** 仕様一覧、Documentation 表を現行 doc に同期 (preset を4つ、`xcode.sdk`)。`status.md` ロードマップ、`docs/decisions/004-ios-app-preset.md`

## 0.1.18 - 2026-11-26

### Added

* **pipeline**: ホスト `package.json` の `license` を SPDX 製品行 (`noticeProductName` / `xcode.productName` と同名の `packages[].name`) の `licenseDeclared` に反映 (`applyHostPackageLicense` デフォルト `true`、`hostPackageJson` / `hostPackageLicense`)。macOS `.app` Syft スキャンで Components 表の License 列が空になる問題の対策 ([pipeline.md](./docs/pipeline.md))
* **pipeline.engine**: `onot` (デフォルト) | `oss-notice`。後者は `@s2j/oss-notice` を実行 (`tools.ossNoticePath` 任意)
* **`test:doctor` ACK-007**: サンドボックス `doctor` が `@s2j/oss-notice doctor` を案内すること

### Changed

* **`doctor` / `generate`**: Notice エンジンに応じて onot または `s2j-oss-notice` を解決・実行。`dry-run` ログは engine 名付き
* **`doctor`**: `tools.onotPath` を尊重。推奨インストール案内を stdout 末尾に統一
* **README**: [S2J About Window](https://github.com/stein2nd/s2j-about-window) / [S2J Source List](https://github.com/stein2nd/s2j-source-list) と同型の見出し・章立て
* **docs / schema**: `pipeline.engine`、ホスト License フィールド、`cli.md` ACK-007
* devDependencies 更新 (`@s2j/docs-linter`、`typescript-eslint`、Vite、Vitest)

## 0.1.17 - 2026-11-20

### Changed

* devDependencies: TypeScript を **6.0** 系 (`npm:@typescript/typescript6`) に更新。`typescript-eslint` peer 内に収めるためメインの `typescript` は7未満。ESLint 用 optional に `@typescript/native` (`npm:typescript@^7`) を追加 ([s2j-alliance-manager](https://github.com/stein2nd/s2j-alliance-manager) と同型)。`typecheck` は `tsc6` を使用

## 0.1.16 - 2026-11-20

### Changed

* devDependencies 更新 (`@s2j/docs-linter`、ESLint、Prettier、`typescript-eslint`、Vitest) と `package-lock.json` 再生成。コンパイラは **~5.8.3** 維持 (ESLint 連携の都合)。CLI 挙動の変更なし

## 0.1.15 - 2026-11-17

### Fixed

* CI dist-zip: `package.json` を Prettier 整形 (`format:check` 失敗を解消)。Git tag `v0.1.14` は当該 commit を指すよう更新 (npm **0.1.14** は初回 publish 済み)

## 0.1.14 - 2026-11-17

### Added

* `scripts/apply-heading-tags.py` と npm script `docs:heading-tags` — `docs/` 等の ATX 見出しに `{@<stem>:s…}` タグを付与

### Changed

* docs: 仕様書、ADR、examples 向け Markdown に見出しタグを追記 (s2j-source-list と同型の相互参照用)

## 0.1.13 - 2026-11-13

### Added

* examples: [examples/dir](../examples/dir/) (`dir` + `pipeline.noticeProductName`)、[examples/wordpress-plugin](../examples/wordpress-plugin/) に製品名例と README

### Changed

* docs: [implementation.md](./docs/implementation.md) / [status.md](./docs/status.md) を npm **0.1.13** に同期
* docs: [test-results.md](./docs/test-results.md) — [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 見出し **OSS Notice for CozyBrewApp** 確認行

## 0.1.12 - 2026-11-13

### Fixed

* npm: `package.json` の **0.1.11.1** は registry 上 **0.1.1-1.1** に自動変換され `latest` が崩れるため、正しい SemVer **0.1.12** で再公開 (内容は `v0.1.11.1` と同じ)

## 0.1.11.1 - 2026-11-13

### Fixed

* CI dist-zip: Prettier 整形 (`notice-document-name.ts`)。tag `v0.1.11` の dist-zip 失敗を解消

## 0.1.11 - 2026-11-13

### Added

* `pipeline.noticeProductName` — 全プリセット共通の Notice 製品名 (`xcode.productName` より優先)
* `doctor` / `generate`: 製品名の未設定で SPDX 名が `host-sbom` のとき WARN

### Changed

* SPDX 前処理のドキュメント名: `pipeline.noticeProductName` → `xcode.productName` (`.app` 除去) → `host-sbom`

## 0.1.10 - 2026-11-13

### Fixed

* macOS: `xcodebuild -showBuildSettings` 解決で `xcode.productName` を優先し、依存 framework の `WRAPPER_NAME` を `.app` と誤認しない (`parse-build-settings` / `resolve-app`)

### Changed

* `init` 用 `onot.yaml` ひな型を onot **1.2.x** の `company:` ネストに更新 (`presets/shared`・`presets/macos-app`)
* [examples/cozy-brew](./examples/cozy-brew/) — `scheme` / `productName` を **CozyBrewApp** に修正

### Added

* Vitest — `productName` 優先と非 `.app` `WRAPPER_NAME` の扱い
* docs: [config-schema.md](./docs/config-schema.md) に onot v1.2 `company:` 例とフラット YAML 不可の注記

## 0.1.9 - 2026-11-12

### Added

* `macos-app`: デフォルト `scan.exclude` (`.github` / `.git` / `node_modules`) と `pipeline.noticeDenylist` (CI Action 名など)
* SPDX 前処理: `pipeline.noticeDenylist` で glob 一致 package を除去

### Changed

* `macos-app`: デフォルト `pipeline.feluda: true` (配布用 Notice)。`dir` は従来どおり `false`
* docs / examples: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `ack.config.json` を上記デフォルトに同期

## 0.1.8 - 2026-11-12

### Fixed

* CI dist-zip: `test-doctor.sh` ACK-002を `generate` デフォルト設定 (`ack.config.json`) に合わせて更新
* docs: [cli.md](./docs/cli.md) に `generate` 設定解決と ACK-001〜006表を追記

## 0.1.7 - 2026-11-12

### Fixed

* CI dist-zip: `format:check` 未通過だった `pipeline` / `generate` / `spdx-anonymize` (+ test) を Prettier 整形

## 0.1.6 - 2026-11-12

### Added

* `prepareSpdxFile`: マージ後 SBOM を匿名化 (`{SCAN:*}` / `{HOST_ROOT}` / `{HOME}`) し、パス型 `packages[].name` を除去してから Feluda / onot に渡す
* Feluda 有効例: [examples/cozy-brew/ack.config.feluda.example.json](./examples/cozy-brew/ack.config.feluda.example.json)

### Fixed

* `generate`: `--config` 省略時は `{cwd}/ack.config.json` (`doctor` と同じ)

### Changed

* docs: [pipeline.md](./docs/pipeline.md) に前処理手順、macOS 実ホストでの Feluda 推奨
* docs: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `init` / `doctor` / `generate` 記録を [test-results.md](./docs/test-results.md) に追記

## 0.1.5 - 2026-11-12

### Changed

* docs: npm `latest` **0.1.4** 確定後の status / implementation (P5-04完了)
* docs: 公開直後の確認に `npm view … --prefer-online` を [publish.md](./docs/publish.md) に追記

## 0.1.4 - 2026-11-12

### Added

* CI: tag / 手動実行用 `npm-publish` workflow (Secret `NPM_TOKEN`)

### Changed

* docs: GitHub Release、dist-zip と npm registry は別途 publish が必要である旨を [publish.md](./docs/publish.md) に明記

### Release

* npm: `@s2j/acknowledgements@0.1.4` を registry の `latest` に反映 (Actions `npm-publish`)

## 0.1.3 - 2026-11-12

### Fixed

* CI: `upload-artifact@v7` (Action ランタイム node v24)、ランナー `ubuntu-24.04` 固定

## 0.1.2 - 2026-11-12

### Fixed

* `dist:zip`: archiver v8の `ZipArchive` 利用 (default export 廃止に追随)
* CI: dist-zip の Lint / Test / Build & zip がタグ push で通るよう調整

## 0.1.1 - 2026-11-12

### Fixed

* CI: TypeScript `~5.8.3` + `overrides` で TS v7混入を防止 (`typescript-eslint` 互換)
* CI: `checkout` / `setup-node` / `upload-artifact` を v5系に更新

### Changed

* Prettier によるソース・設定ファイルの整形

## 0.1.0 - 2026-11-12

初回 npm 公開。

* CLI `init` / `doctor` / `generate` (Vite バンドル、`dist/bin/cli.js`)
* パイプライン: Syft → SPDX マージ → (Feluda) → onot → `output` コピー
* macOS `.app` 解決 (明示 → xcodebuild → DerivedData)、SPM checkouts
* JSON Schema 検証、`scripts/test-doctor.sh`、CI dist-zip
* プリセット `macos-app` / `wordpress` / `dir`、`examples/`

### Fixed

* onot `generate -o` は出力ディレクトリ — `OSS_Notice_*.md` を `output` にコピー
