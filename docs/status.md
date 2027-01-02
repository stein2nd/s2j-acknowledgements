# S2J Acknowledgements - 実装状況

最終更新: 2027-01-02

索引は [specs.md](./specs.md) です。タスク ID の正本は [implementation.md](./implementation.md) です。

**npm:** `@s2j/acknowledgements` **0.7.0** (`latest`、tag `v0.7.0`、[Release](https://github.com/stein2nd/s2j-acknowledgements/releases/tag/v0.7.0))

**v1到達 (2026-11-13):** `dir` 手動 E2E、npm 公開、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) で `init` / `doctor` / `generate` / Resources 同梱 / [S2J About Window](https://github.com/stein2nd/s2j-about-window) の License、Acknowledgements 表示まで確認 ([test-results.md](./test-results.md))。

**ADR-007実ホスト (2026-12-10):** Cozy Brew で `noticeProductNameRef` (`xcodegen-display-name`) のみ — 見出し **OSS Notice for S2J Cozy Brew** ([test-results.md](./test-results.md) `Cozy Brew-notice-ref` 行、`@s2j/acknowledgements` **v0.3.1**)。

**ADR-008 / P8 (2026-12-11):** 案 C `pipeline.packageOverrides` — **npm0.4.0**、Cozy Brew で **`textual@0.5.0`** P8-07/08受け入れ済み ([test-results.md](./test-results.md) `Cozy Brew-packageOverrides-p807` / `p808`、ホスト [記録](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md#p8-受け入れ-packageoverrides-cozy-ack-trace-s-p8-packageoverrides))。

**ADR-008ホスト検証 (2026-12-13):** [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) で上流 vs fork **Acknowledgements 成果物 A/B**、cataloger / `extraArgs` まで完了 ([ack-sbom-license-trace.md](./ack-sbom-license-trace.md))。**focus #8 (2026-12-14):** fork + Acknowledgements **0.5.1** で Notice **Copyright 列の表分裂は解消** ([§ 再生成](./ack-sbom-license-trace.md#ack-051--fork--notice-表-focus-8-再生成-2026-12-14-acksbom-license-trace-s-ack-051-focus8))。**残:** `s2j-*` Copyright 文言、`textual` → **MIT** 一語 (案 C)。

**WordPress 実ホスト (2026-12-25〜26):** [ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md) + fork **P2-5** — Local Sites 上の [S2J Inquiry Destination](https://github.com/stein2nd/s2j-inquiry-destination) テストベッドで `preset: wordpress` + `tools.syftPath`、**npm `0.5.3+`**。**`s2j/wp-help-tab`** Notice Copyright 充足、ホスト **`S2J Inquiry Destination`** 1行 / **GPL-3.0-or-later** (`reconcileWordPressHostProductPackages`、二重行・`LicenseRef-GPL` 置換は **0.5.3**)。生成 `build/ACKNOWLEDGEMENTS.md` は [test-results.md](./test-results.md) `Inquiry-Destination-wordpress` 行。**2026-12-26:** [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) 経由の管理画面ヘルプ表示まで確認 ([wp-help-tab test-results](https://github.com/stein2nd/s2j-wp-help-tab/blob/main/docs/test-results.md) `Inquiry-Destination-help-ui`)。Notice 英文冒頭、Components 表は当時 **未翻訳**。固定文言の `ja` は **ADR-010** 以降 `.notice.json` + 表示層 l10n ([@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md))。License GPL 全文は表示専用 ([localization_spec](https://github.com/stein2nd/s2j-wp-help-tab/blob/main/docs/localization_spec.md) どおりホスト About のみ)。

**ADR-010 / 0.7.0 (2027-01-02):** `notice-json` + `{outputStem}.notice.json`、`noticeLocale` 非推奨 (P4-08)、P4-09 `collapseWeakDuplicatePackagesByName` — npm **0.7.0** / tag **`v0.7.0`** / [GitHub Release](https://github.com/stein2nd/s2j-acknowledgements/releases/tag/v0.7.0)。**手動 E2E:** [Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) **v1.4.0** + About Window — OS アプリ言語 JA/EN でボイラープレート追随 ([test-results](./test-results.md) `Cozy-Brew-about-l10n-adr010`)。**Inquiry Destination** — npm `file:` ([test-results](./test-results.md) `Inquiry-Destination-npm-file`)。

**直近リリース:** **0.7.0**。Vitest **82** 件。

## 仕様書 (参照元) `{@status:s-h001}`

* [specs.md](./specs.md) — 索引・正本マトリックス
* [cli.md](./cli.md) / [pipeline.md](./pipeline.md) / [config-schema.md](./config-schema.md) / [presets.md](./presets.md)
* [xcode-target-resolution.md](./xcode-target-resolution.md) — macOS `.app` 解決
* [install.md](./install.md) — Syft / `@s2j/oss-notice` / レガシー onot / Feluda
* [e2e.md](./e2e.md) / [test-results.md](./test-results.md) — 手動 E2E と記録
* [ack-sbom-license-trace.md](./ack-sbom-license-trace.md) — macos-app ホスト検証索引 (Cozy Brew A/B、Notice Copyright 表)
* [publish.md](./publish.md) — npm 公開手順
* [decisions/](./decisions/) — ADR-001–004、**ADR-006** 〜 **010** ([009 WordPress exclude](./decisions/009-wordpress-vendor-scan-exclude.md)、[010 Notice ペイロード](./decisions/010-notice-runtime-payload.md))。表示時 l10n は姉妹 [@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md)
* [README.md](../README.md) — Generation Pipeline (0.5.4+)、Features、クイックスタート
* [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md) — P8振る舞い正本
* [ios-app-preset.md](./ios-app-preset.md) — `ios-app` preset 実装チェックリスト
* [implementation.md](./implementation.md) — フェーズ別タスク ID

## 機能一覧 `{@status:s-h002}`

**完了条件列:** 100% 到達用チェックリスト。`[x]` = 満たし済み、`[ ]` = 未。詳細は各§のアンカーに。

**実装％** は、各§の **リポジトリ内で検証可能** な項 (`[x]` / その全数) のみとします。npm 公開実行、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 実機 smoke は [§v1 ゲート外・任意](#status-gates) に分離しますが、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) は [test-results.md](./test-results.md) で追跡済みです。

| 機能名 | 実装済み/未実装 | 実装％ | 完了条件 (100%) |
| --- | --- | --- | --- |
| 仕様 (`docs/`) | 確定 | — | [§仕様](#status-spec-docs) |
| リポジトリ骨格 (フェーズ0) | 実装済み | 100 | [§骨格](#status-skeleton) (8/8) |
| `doctor` (フェーズ1) | 実装済み | 100 | [§doctor](#status-doctor) (6/6) |
| 設定、`init` (フェーズ2) | 実装済み | 100 | [§設定、init](#status-config-init) (6/6) |
| macOS ターゲット解決 (フェーズ3) | 実装済み | 100 | [§Xcode 解決](#status-xcode) (5/5) |
| 生成パイプライン (フェーズ4) | 実装済み | 100 | [§パイプライン](#status-h012) (15/15) |
| Notice 製品名 Ref (フェーズ7 / ADR-007) | 実装済み | 100 | [§P7](#status-notice-ref-p7-adr-007) (2/2) |
| ホスト統合 (フェーズ5) | 実装済み | 100 | [§ホスト統合](#status-host) (4/4) |
| ドキュメント・リリース (フェーズ6) | 実装済み | 100 | [§ドキュメント](#status-docs-release) (3/3) |
| 品質、CI | 実装済み | 100 | [§品質・CI](#status-quality) (7/7) |
| `packageOverrides` (フェーズ8 / ADR-008) | 実装済み | 100 | [§P8](#status-s-packageoverrides-p8-adr-008) (8/8) |

**v1 (npm `0.7.0` / tag `v0.7.0`):** フェーズ0〜8は上表 **100%**。P4-08 / P4-09 (**ADR-010**) は **0.7.0** で公開済み。

## 100% 完了条件チェックリスト `{@status:s100}`

各§は **実装 → `npm run test` / 手動 smoke** の順。タスク ID は [implementation.md](./implementation.md) に対応。

### 仕様 `{@status:s-h004}`

* [x] 正本が `docs/`、`docs_mod/` はスナップショット ([decisions/002-canonical-sources.md](./decisions/002-canonical-sources.md))
* [x] ADR-001–003 (venv、`composer.lock` 非対象、SPDX マージ)、**ADR-006** ([Issue #2](https://github.com/stein2nd/s2j-acknowledgements/issues/2) / フェーズ C 正本)
* [x] `schema/ack.config.schema.json` + [config-schema.md](./config-schema.md) 同期 (`noticeDenylist`、`packageOverrides`、`tools.syftPath`、**`noticeLocale` (非推奨)** — ADR-010)
* [x] ADR-008案 C 仕様昇格 ([issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md)、[008-package-overrides-schema.md](./decisions/008-package-overrides-schema.md))
* [x] **ADR-009** WordPress `scan.exclude` と fork Composer Copyright ([009-wordpress-vendor-scan-exclude.md](./decisions/009-wordpress-vendor-scan-exclude.md)、`presets/wordpress/defaults.json`)
* [x] **ADR-010** Notice `.notice.json` 配布、`noticeLocale` 非推奨 ([010-notice-runtime-payload.md](./decisions/010-notice-runtime-payload.md)、oss-notice **ADR-008** 追随)

### 骨格 `{@status:s-h005}`

正本: [layout.md](./layout.md)

* [x] P0-01: `@s2j/acknowledgements`、`bin`、`engines` >= Node v22
* [x] P0-02: Vite SSR → `dist/bin/cli.js`
* [x] P0-03: `--help`、`init` / `doctor` / `generate` ルーティング
* [x] P0-04: `presets/` 4種 (`macos-app` / `ios-app` / `wordpress` / `dir`) + `onot.yaml.example` 正本4ファイル ([ADR-006](./decisions/006-onot-yaml-sync.md))
* [x] P0-05: `config/recommended-tools.json`、`doctor` 参照
* [x] P0-06: JSON Schema 同梱
* [x] P0-07: ESLint / Prettier / Vitest、`npm run lint` / `test`
* [x] P0-08: [`.github/workflows/dist-zip.yml`](../.github/workflows/dist-zip.yml)、`npm run dist`

### doctor `{@status:s-doctor}`

正本: [cli.md](./cli.md)

* [x] P1-01: `which` + バージョン (syft — `tools.syftPath` / PATH、`onot` / `s2j-oss-notice`; 推奨版 WARN は簡易)
* [x] P1-02: Python v3.11+ (`engine: onot` 時。`oss-notice` 時は行なし — v0.2.0)
* [x] P1-03: Feluda 任意 (`--config` / `ACK_CONFIG` ありの場合)
* [x] P1-06: `.gitignore` 行判定
* [x] P1-04: exit code 契約 (`test-doctor.sh` ACK-001〜006、[cli.md](./cli.md))
* [x] P1-05: [scripts/test-doctor.sh](../scripts/test-doctor.sh) + CI

#### Test `{@status:s-test}`

* [x] Vitest (gitignore 等)
* [x] `npm run test:doctor` を dist-zip CI に組込み

### 設定、init `{@status:s-init}`

正本: [config-schema.md](./config-schema.md)、[decisions/001-venv-and-init.md](./decisions/001-venv-and-init.md)

* [x] P2-02: プリセットマージ (`presets/<name>/defaults.json`)
* [x] P2-03: Schema 同梱
* [x] P2-04: `init`: `ack.config.json`、`onot.yaml` (onot **v1.2.x** は `company:` ネスト)。**v0.2.0:** `oss-notice` 時 venv スキップ。レガシー `engine: onot` 時のみ venv + pip
* [x] P2-05: `.gitignore` 案内、`--write-gitignore`
* [x] P2-06: onot 解決 (`venv/bin/onot` 優先) を `doctor` / `generate` で共有
* [x] P2-01: `generate` 前の JSON Schema 検証 (Ajv)

#### Test `{@status:s-test-2}`

* [x] `loadMergedAckConfig` / パイプライン dry-run fixture
* [x] 不正設定で exit `2` (ACK-005、`validate-ack-config` Vitest)

### Xcode 解決 `{@status:s-xcode}`

正本: [xcode-target-resolution.md](./xcode-target-resolution.md)

* [x] P3-01: 明示 `appPath` / `ACK_APP` / `--app`
* [x] P3-02: `xcodebuild -showBuildSettings` (`xcode.project` + `scheme`)
* [x] P3-03: DerivedData glob (`xcode.productName` 優先、mtime)
* [x] P3-04: SPM `SourcePackages/checkouts` (DerivedData ルート推定 — リポ内 `build/DerivedData/.../*.app` 対応は **0.5.2** [`derived-data.ts`](../src/application/xcode/derived-data.ts) → env → `.build/checkouts`)
* [x] P3-05: `project.yml` の `name:` (ベストエフォート)
* [x] **`ios-app`:** 同梱 defaults (`Release-iphonesimulator`、`xcode.sdk`)、`preset` 分岐共有、`xcodebuild -sdk` ([ios-app-preset.md](./ios-app-preset.md)、[ADR004](./decisions/004-ios-app-preset.md))

#### Test `{@status:s-test-3}`

* [x] Vitest: `parse-build-settings`、`derived-data` (`Release-iphonesimulator` glob)、`resolve-app` (明示 `.app` / `-sdk` 引数)、`project-yml`、SPDX ドキュメント名 (Xcode / SPDX 関連含む)
* [x] 実ホスト ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew)): Release ビルド後 `generate` (v0.1.9配布向け Components) + About UI — [test-results.md](./test-results.md) 2026-11-13
* [x] 実ホスト Cozy Brew: `noticeProductNameRef` / Display Name 見出し — [test-results.md](./test-results.md) 2026-12-10 (`^0.3.1`)

### パイプライン `{@status:s-h012}`

正本: [pipeline.md](./pipeline.md)、[decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md)

* [x] P4-01: Syft → SPDX JSON (`tools.syftPath` / PATH、[`syft-scan-args.ts`](../src/application/syft-scan-args.ts) — `scan.exclude` 正規化、空白パス、**0.5.3**、`syft.extraArgs`)
* [x] P4-02: SPDX マージ (`name@version`)
* [x] P4-03: Feluda `--sbom-input` / `--sbom-enriched` (`pipeline.feludaArgs` オーバーライト)
* [x] P4-04: Notice `generate` (md) — デフォルト **`s2j-oss-notice`**、レガシー `onot` ([`notice-generate.ts`](../src/application/notice-generate.ts))。`-o` は `{workDir}/onot-notice/` ディレクトリ
* [x] P4-05: 成果物を `output` にコピー (`OSS_Notice_*.md` を検出)、中間ファイル整理
* [x] P4-05b: `workDir` ポリシー (`output` 外はディレクトリ削除、内側は中間のみ)
* [x] P4-06: `--dry-run`、`--verbose`、`--keep-intermediate`、`--skip-feluda` (Syft / Notice 行は [`formatCommandLine`](../src/lib/shell-quote.ts) 相当、**0.5.3**)
* [x] P4-07: `pipeline.noticeLocale` → `--locale` (**0.6.0のみ**。ADR-010で **非推奨・無視**)
* [x] P4-08: **ADR-010** — `-f notice-json -f md`、`{outputStem}.notice.json`、レガシー `.md` (**0.7.0**)
* [x] P4-09: **`collapseWeakDuplicatePackagesByName`** (npm `file:` / `UNKNOWN`、**0.7.0**)
* [x] スキャン対象解決 (`dir` / `wordpress` / `macos-app` / `ios-app` + [§Xcode 解決](#status-xcode))
* [x] SPDX 前処理 (`prepareSpdxFile`): パス匿名化、`resolveNoticeDocumentName` + **`noticeProductNameRef`**、**`{SCAN:app}` リネーム**、`collapseHostProductPackages`、**`collapseWeakDuplicatePackagesByName`** (npm `file:` + `UNKNOWN`、**0.7.0**)、**WordPress** `reconcileWordPressHostProductPackages` (**0.5.3**)、パス型行除去、ホスト License (`isReplaceableHostPackageLicense` / `hostLicenseMatchingRows`)、denylist、**`packageOverrides`**、**Copyright 表向け折りたたみ** (**0.5.1** focus #8)、**ADR-007** WARN — [pipeline.md](./pipeline.md)
* [x] `generate` デフォルト設定 `{cwd}/ack.config.json` (`doctor` と同型、ACK-002)
* [x] プリセットデフォルト: `macos-app` / `wordpress` — `feluda`、`noticeDenylist` (CI)。`wordpress` — **`vendor/**` を exclude しない** ([ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md))

#### Test `{@status:s-test-4}`

* [x] Vitest (**82** 件 / 20ファイル): `onot-output`、`spdx-anonymize` (`collapseWeakDuplicatePackagesByName`)、`notice-engine` 等
* [x] onot あり E2E (`dir`): [e2e.md](./e2e.md)、記録 [test-results.md](./test-results.md) 2026-11-12

### Notice 製品名 Ref (P7 / ADR-007) `{@status:s-notice-ref-p7-adr-007}`

正本: [ADR-007](./decisions/007-notice-product-name-resolution.md)、[implementation.md](./implementation.md) フェーズ7

* [x] P7-01〜 P7-06: schema、`resolveNoticeDocumentName` + `hostRoot`、`project-yml-target.ts`、plist (**ランタイム依存 `plist` 6.x** は npm **0.5.5+**)、`doctor` / `generate` WARN — **v0.3.0**
* [x] 実ホスト: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) で `noticeProductNameRef` (`xcodegen-display-name`) — **2026-12-10**、[test-results.md](./test-results.md) `Cozy Brew-notice-ref`、Acknowledgements **v0.3.1**

### packageOverrides (P8 / ADR-008) `{@status:s-packageoverrides-p8-adr-008}`

正本: [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md)、[implementation.md](./implementation.md) フェーズ8

* [x] P8-01: `schema/ack.config.schema.json` + `ack-config.ts`
* [x] P8-02: `applyPackageOverridesToSpdx` + Vitest (`package-overrides.test.ts`)
* [x] P8-03: `prepareSpdxFile` 順序 (denylist → ホスト License → overrides) / `pipeline.ts` WARN、verbose
* [x] P8-04: `doctor` — `ack.config validation` (Ajv + 重複 `name@version`)
* [x] P8-05: [config-schema.md](./config-schema.md)、[pipeline.md](./pipeline.md)、[ADR-008](./decisions/008-spm-sbom-license-and-copyright.md)
* [x] P8-06: [examples/cozy-brew/ack.package-overrides.example.json](../examples/cozy-brew/ack.package-overrides.example.json)
* [x] P8-07: Cozy Brew 実ホスト — `textual@0.5.0` → Notice **MIT** ([test-results.md](./test-results.md) 2026-12-11)
* [x] P8-08: Feluda ON で overrides 行が Notice / SBOM まで残る (同上)

#### Test `{@status:s-test-5}`

* [x] Vitest: `package-overrides`、`prepareSpdxFile` 統合、`validateAckConfig` 重複ルール
* [x] 手動: Cozy Brew `generate` + `ack.package-overrides` マージ (P8-07/08、2026-12-11)

### ホスト統合 `{@status:s-h017}`

* [x] P5-01: [examples/cozy-brew](../examples/cozy-brew/) 他、WordPress / `dir` 例。`generate` 成果物は **`oss-notice` 時 `.notice.json` + `.md`** ([ADR-010](./decisions/010-notice-runtime-payload.md))
* [x] P5-02: `package.json.scripts.example` (`ack:*`)
* [x] P5-03: [examples/wordpress-plugin](../examples/wordpress-plugin/) README 付き例
* [x] P5-04: npm 公開 ([publish.md](./publish.md)、registry **`latest` `0.7.0`**、tag `v0.7.0`。`version:check:lock` / `version:sync:lock` — **0.5.3+**)

### ドキュメント・リリース `{@status:s-h018}`

* [x] P6-01: `docs_mod/` 確定版を `docs/` に移行
* [x] P6-02: README クイックスタート + **Generation Pipeline** 節 (**0.5.4**)
* [x] P6-03: CHANGELOG / Git tag **v0.1.0… `v0.7.0`**

### 品質、CI `{@status:s-ci}`

* [x] `npm run lint`: ESLint + `tsc --noEmit`
* [x] `npm run test`: Vitest **80** 件 (パイプライン、SPDX / WordPress ホスト行、Notice 名 / locale、Xcode、`ios-app` schema 等)
* [x] `npm run test:doctor`: ACK-001〜006
* [x] `npm run build` / `prepare` → 配布可能 `dist/bin/cli.js`
* [x] `npm run dist` + CI dist-zip (Lint → Test → Build & zip → artifact)
* [x] [`.github/workflows/npm-publish.yml`](../.github/workflows/npm-publish.yml): tag `v*` で lint / test / build / publish (**`v0.7.0`** 含む、ローカル `npm publish` は任意)
* [x] Node v22 `engines` と workflow 整合 (`ubuntu-24.04`)

## v1ゲート外・任意 `{@status:s-v1}`

**100% 分母外** (完了しても機能一覧の％は変えない場合あり)。

| # | 内容 | 備考 |
| --- | --- | --- |
| G1 | `mdfind` による `.app` 最終手段 | [xcode-target-resolution.md](./xcode-target-resolution.md) |
| G2 | `docs-lint` CI | 姉妹 Docs Linter 同型 (任意) |
| G3 | Windows ターゲット解決 | v1非目標 |
| G4 | 実ホスト ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) / WP) で `macos-app` / `wordpress` generate | **macOS generate + About 表示時 l10n 済** (2027-01-02: [test-results](./test-results.md) `Cozy-Brew-about-l10n-adr010`、tag **`v1.4.0`**)。**WP** は generate + ヘルプ UI 済。**WP `.notice.json` 表示時 l10n** は未 |
| G5 | npm 公開の実コマンド実行 | **済** — registry `latest` **0.7.0** (tag `v0.7.0`、[Release](https://github.com/stein2nd/s2j-acknowledgements/releases/tag/v0.7.0)) |

## 補足 `{@status:s-h021}`

* **実装％** は各§チェックリストの `[x]` 比率 (仕様行・ゲート外を除く)。
* タスクの粒度、ID は [implementation.md](./implementation.md) を正本とし、本ファイルは集計と完了条件のみを持つ。implementation の個別バージョン表記が古い場合は本ファイルと [CHANGELOG.md](../CHANGELOG.md) を優先。
* [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 検証で判明した **ホスト側前提:** Release 構成で `.app` を DerivedData に置くこと、`ack.config.json` の `xcode.scheme` / `productName` が実ターゲットと一致すること、`onot.yaml` が onot v1.2の `company:` 形であること。`noticeProductNameRef` 利用時はホストルートに XcodeGen `project.yml` と `xcode.scheme` 一致の `type: application` ターゲットがあること ([ADR-007](./decisions/007-notice-product-name-resolution.md))。

## 実装ロードマップ (到達順) `{@status:s-h022}`

1. **骨格 + 品質 + パイプライン + Xcode**: 済
2. **Schema 検証、Feluda、workDir、test-doctor、onot 出力ディレクトリ**: 済
3. **ホスト例、README、publish 手順**: 済
4. **手動 E2E (dir) 記録**: 済 ([test-results.md](./test-results.md))
5. **npm 公開**: 済 (tag + `npm-publish` + dist-zip、`NPM_TOKEN`)
6. **[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 配布向け Notice + About UI**: 済 (generate → Resources 同梱、About Window で License / Acknowledgements 表示確認。[test-results.md](./test-results.md) 2026-11-13に UI 行)
7. **status / test-results の整備**: 済 (2026-11-13)
8. **0.1.10**: 済 (Xcode `productName`、onot `company:` 例、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 検証記録)
9. **0.1.11**: 済 (`noticeProductName`、SPDX 見出し、generic WARN)
10. **0.1.11.1**: 済 (dist-zip / Prettier、Git tag のみ)
11. **0.1.12**: 済 (npm `latest` 是正、`0.1.1-1.1` 回避)
12. **0.1.13**: 済 (examples / docs、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 見出し記録)
13. **0.1.14**: 済 (`docs:heading-tags`、仕様書見出しタグ)
14. **0.1.15**: 済 (dist-zip / `package.json` Prettier、CHANGELOG)
15. **0.1.16**: 済 (devDependencies 更新)
16. **0.1.17**: 済 (TypeScript6 / `@typescript/native`)
17. **0.1.18**: 済 (Notice エンジン、ホスト License 補完)
18. **0.1.19**: 済 (`ios-app` preset、[ios-app-preset.md](./ios-app-preset.md)、[ADR004](./decisions/004-ios-app-preset.md))
19. **0.1.20**: 済 (dist-zip Prettier、`npm run lint` に `format:check`)
20. **0.1.21**: 済 (SPDX `{SCAN:app}` 製品行、[pipeline.md](./pipeline.md))
21. **Issue #1 (iOS 節)**: 済 (`ios-app` preset v0.1.19〜 v0.1.21、[S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard) 手動 `generate` 記録 [test-results.md](./test-results.md) 2026-12-06)
22. **0.2.0**: 済 (`pipeline.engine: oss-notice` デフォルト、`init` / `doctor` / install、README 二本立て、[ADR-001](./decisions/001-venv-and-init.md) 改訂)
23. **Issue #2 (ADR-006: Acknowledgements 側)**: 済 (**v0.2.1**: `presets/**/onot.yaml.example`、[ADR-006](./decisions/006-onot-yaml-sync.md)、[presets.md](./presets.md) `{@presets:s-onot-yaml-sync}`)
24. **0.2.2**: 済 (仕様書を v0.2.1 / ADR-006 / `oss-notice` デフォルトに同期、`usage.md` トラブル分岐)
25. **0.2.3**: 済 (Vite v8.4、`devDependencies` 更新、README バッジ — CLI 挙動変更なし)
26. **ADR-007**: 仕様採用 + **実装 P7完了** (`resolveNoticeDocumentName` + `hostRoot`、XcodeGen / plist Ref、[007-notice-product-name-resolution.md](./decisions/007-notice-product-name-resolution.md))
27. **0.3.0**: 済 (**ADR-007** ランタイム、`noticeProductNameRef`、`yaml` / `plist` 依存、tag `v0.3.0`)
28. **0.3.1**: 済 (仕様、README 追随、Cozy Brew Ref 例、SPDX ホスト製品行の重複折りたたみ、tag `v0.3.1`)
29. **ADR-007実ホスト**: 済 ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `noticeProductNameRef`、見出し Display Name。[test-results.md](./test-results.md) 2026-12-10)
30. **ADR-008P8**: **完了** (2026-12-11): npm **0.4.0**、Cozy Brew `textual@0.5.0` P8-07/08 ([test-results.md](./test-results.md))
31. **0.5.0**: 済 (`tools.syftPath`、tag `v0.5.0`)
32. **ADR-008ホスト検証**: **完了** (2026-12-13): Cozy Brew 上流 vs fork A/B、cataloger / extraArgs ([ack-sbom-license-trace.md](./ack-sbom-license-trace.md))
33. **0.5.1**: 済 (Notice 表 `copyrightText` 折りたたみ、focus **#8** Acknowledgements 側、tag `v0.5.1`)
34. **0.5.2**: 済 (リポ内 `build/DerivedData` から `spm-checkouts` 推定、tag `v0.5.2`、npm `latest`)
35. **ADR-009 + WordPress E2E**: **済** (**0.5.3**、2026-12-25): `wordpress` exclude 撤回、Syft argv / 空白パス、ホスト行統合、Inquiry Destination Local Sites — [test-results.md](./test-results.md)
36. **0.5.4**: 済 (README Generation Pipeline、WP Help Tab 表示 E2E 記録、tag `v0.5.4`)
37. **0.5.5**: 済 (LICENSE 著作権、`plist` 6 / `ajv` 8.21、tag `v0.5.5`)
38. **`pipeline.noticeLocale`**: **済** (P4-07、**0.6.0**)。**ADR-010** で非推奨 (**0.7.0**)
39. **ADR-010 (P4-08) / P4-09**: **済** — **0.7.0**、Cozy Brew About l10n E2E **2027-01-02** ([test-results](./test-results.md))

## 連携待ち: oss-notice ADR-006フェーズ C (姉妹 CLI) `{@status:s-oss-notice-adr-006-c-cli}`

Acknowledgements 正本は npm **v0.2.1** (`presets/**/onot.yaml.example`)。姉妹 [oss-notice Issue #1](https://github.com/stein2nd/s2j-oss-notice/issues/1): `init --preset` + `sync:presets` 追随・バイト契約テスト。**順序:** Acknowledgements tag → 姉妹 `sync:presets` → oss-notice リリース ([ADR-006](./decisions/006-onot-yaml-sync.md) §姉妹同期)。

## Backlog: `preset: android-app` 着手前に確定すること `{@status:s-backlog-preset-android-app}`

Issue [提案: preset に ios-app / android-app を追加し、Xcode / Gradle ホストの Acknowledgements 生成を正規化する](https://github.com/stein2nd/s2j-acknowledgements/issues/1) の Android 節については、`ios-app` と **同時に実装しません**。

iOS の課題は **同じ Syft パイプライン上の Products パス差** であるのに対し、Android は **パイプライン設計** の検討が先になります。

| 軸 | Xcode / iOS | Gradle / Android |
| --- | --- | --- |
| 成果物 | `.app` バンドル | APK / AAB / AAR / `build/` 中間物 |
| SBOM 入力 | `syft scan dir:` が主力 | Gradle プラグイン、ディレクトリスキャン戦略が異なる |
| ローカルキャッシュ | DerivedData | `~/.gradle/caches`、モジュール `build/` |
| ホスト慣習 | Scheme / Configuration | flavor / buildType / variant |

### 着手前に決めること (未確定) `{@status:s-h025}`

* preset 名: `android-app` vs `gradle-app`
* スキャン対象: リリース APK 展開ディレクトリ vs `app/build/outputs` vs 依存 JAR/AAR 解凍
* Feluda / Notice エンジンは SPDX マージ以降は共通化可能か
* CI: `assembleRelease` 後のパスを `ACK_*` 相当で明示するか
* 別 ADR の要否と、第一ホスト候補

## フォーカス (優先実装・課題) `{@status:s-h026}`

| # | 課題 | 状態 | メモ |
| ---: | --- | --- | --- |
| **8** | GPL 著作権 **文言** / `textual` 複合 SPDX / ~~Notice Copyright 列の表分裂~~ | **P1 (表分裂は完了)** | **表分裂:** Cozy Brew **2026-12-14** fork + **0.5.1** 受け入れ済 ([§ 再生成](./ack-sbom-license-trace.md#ack-051--fork--notice-表-focus-8-再生成-2026-12-14-acksbom-license-trace-s-ack-051-focus8))。**残:** `s2j-*` を FSF/プレースホルダ以外に (fork / overrides)、案 C (`textual` → **MIT** 一語)。**固定文言の `ja`:** `.notice.json` + 表示層 l10n — **macOS Cozy Brew 済** (2027-01-02)。**WP** E2E は未 |

## 次のアクション (推奨) `{@status:s-h027}`

| 優先 | 内容 |
| --- | --- |
| **高** | **focus #8残:** `s2j-*` Copyright 文言 (fork / 案 C)、`textual` → **MIT** 一語 (案 C) |
| **中** | **案 D** (`Package.resolved` ノイズ、バケツ3) — overrides と独立 ([ADR-008](./decisions/008-spm-sbom-license-and-copyright.md)) |
| **低** | 上流 Syft のみホスト向け `packageOverrides` (fork 未使用時のバケツ2) — fork 本番では多くが Syft 先充足 ([Cozy Brew A/B](./ack-sbom-license-trace.md#上流-syft-vs-fork-cozy-brew-ab2026-12-13-ack-sbom-license-trace-s-upstream-vs-fork-ab)) |
| **高** | **Issue #1 (Android 節):** `android-app` / Gradle preset の ADR とスパイク ([Backlog](#status-backlog-preset-android-app)) |
| **高** | [oss-notice Issue #1](https://github.com/stein2nd/s2j-oss-notice/issues/1): `init --preset` + `sync:presets` (正本 **v0.2.1**)。[#2](https://github.com/stein2nd/s2j-acknowledgements/issues/2) クローズ |
| 中 | ホスト移行: 既存 onot ホストは `ack.config.json` に `"pipeline": { "engine": "onot" }` 明示 ( [CHANGELOG](../CHANGELOG.md) **v0.2.0** Breaking) |
| 中 | [S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard): oss-notice 移行、`@s2j/oss-notice doctor` 任意 |
| **中** | **ADR-010** Acknowledgements tag + npm (main)。姉妹 **WP Help Tab** の `.notice.json` 表示時 l10n (D3) |
| 低 | [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew): About の **Version** 表記を tag **v1.4.0** とそろえる (`Info.plist` / build) |
| 低 | Inquiry Destination で **`.notice.json` + ヘルプ** 表示時 l10n E2E ([wp-help-tab test-results](https://github.com/stein2nd/s2j-wp-help-tab/blob/main/docs/test-results.md)) |
