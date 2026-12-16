# S2J Acknowledgements - ios-app preset (Issue #1)

**状態:** 仕様確定・**リポジトリ実装済み** (npm 公開は **0.1.19** 想定)  
**Issue:** [提案: preset に ios-app / android-app を追加し、Xcode / Gradle ホストの Acknowledgements 生成を正規化する](https://github.com/stein2nd/s2j-acknowledgements/issues/1)  
**採用方針:** `ios-app` を独立 preset として追加 ([ADR004](./decisions/004-ios-app-preset.md))  
**第一ホスト:** [S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard)

ユーザー向け要約は [presets.md](./presets.md) の `ios-app` 節を参照してください。ターゲット解決の共通手順は [xcode-target-resolution.md](./xcode-target-resolution.md) を参照してください。

## 背景 (Package Dashboard で起きたこと) `{@ios-app-preset:s-package-dashboard}`

| 症状 | 原因 (要約) |
| --- | --- |
| About がプレースホルダのまま | `generate` がスキーマ検証、`.app` 未解決で起動できず |
| `ack.config.json` 検証失敗 | スキーマにない `xcode.sdk` を記載 (現行 schema は `additionalProperties: false`) |
| 製品名ずれ | `xcode.productName` が `PackageDashboardApp.app` だが、実体は `PackageDashboard.app` (`PRODUCT_NAME`) |
| 自動探索が空振り | DerivedData が `Build/Products/Release-iphonesimulator/*.app`。`macos-app` は `Release/*.app` のみ |

**ホスト短期回避 (済):** `ACK_APP` + `scripts/ack-generate-ios.sh` + `npm run ack:generate`。パイプライン本体は問題なく、**ターゲット解決と preset の意味** が iOS と噛み合っていない。

## ゴール `{@ios-app-preset:s-h002}`

1. `init --preset ios-app` で、iOS Xcode アプリケーション向けの **意図が読める** デフォルト `ack.config.json` を出す。
2. Release シミュレーター/デバイス向け `.app` を **[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) に近い優先順位** (明示 → `xcodebuild` → DerivedData) で解決する。
3. SPM `checkouts` マージ、Feluda / Notice パイプラインは **`macos-app` と共有** (二重実装しない)。
4. Package Dashboard の `ack-generate-ios.sh` を **ビルド + `ACK_APP` 以外は薄く** できる。

## 非ゴール (本イニシアチブ) `{@ios-app-preset:s-h003}`

* **`android-app` / Gradle preset:** [status.md](./status.md) の Backlog ( `preset: android-app` 着手前の確定事項)。
* **`generate` 内の自動 `xcodebuild build`:** v1ではホストの `npm run build:*` または既存ビルドを前提。CLI は `-showBuildSettings` と DerivedData のみ。
* **`xcode-app` への preset 名統合:** ADR004で見送り。共有は **実装モジュール** で行う。

## 設計概要 `{@ios-app-preset:s-h004}`

### preset の差分 (ユーザーが見る差) `{@ios-app-preset:s-preset}`

| 項目 | `macos-app` | `ios-app` |
| --- | --- | --- |
| 用途表示 | macOS `.app` | iOS `.app` (シミュレーター/デバイス) |
| デフォルト `xcode.configuration` | `Release` | `Release-iphonesimulator` (デバイス向けは `Release-iphoneos` に上書き可) |
| `xcode.sdk` | defaults に **キーなし** | defaults に **`iphonesimulator`** |
| DerivedData の Products 子 | `Products/Release/` | `Products/${configuration}` |
| `pipeline.feluda` 等 | 既存 | **macos defaults をコピー** |

### 実装の共有 (コード) `{@ios-app-preset:s-h006}`

**シンボルリネームは必須にしません。** `resolveMacAppPath(hostRoot, xcode, { preset, verbose })` のように **preset を渡し**、先頭行の preset 名と Hint を共通化します。

```
resolveScanTargets
  ├─ preset === "ios-app"  ─┐
  └─ preset === "macos-app" ─┴→ resolveXcodeAppTargets(..., preset)
        └─ resolveMacAppPath(..., { preset })  // ios-app のときだけ -sdk
```

## ターゲット解決の変更点 `{@ios-app-preset:s-h007}`

### 1. DerivedData (`derived-data.ts`) `{@ios-app-preset:s1}`

* `ios-app` defaults で `configuration: "Release-iphonesimulator"` を正とする。
* glob ロジック自体は **変更不要**。
* **`configuration === "Release"` の救済フォールバックは v0.1.19では入れない**。
* **`derivedDataRootFromAppPath`:** `macos-app` と共有。リポ内 `build/DerivedData/Build/Products/…/*.app` でも checkouts 親を正しく推定 (**npm v0.5.2** — [xcode-target-resolution.md](./xcode-target-resolution.md) § DerivedData ルート)。

### 2. `xcode.sdk` と `xcodebuild -showBuildSettings` `{@ios-app-preset:s2}`

**v1では `-destination` は schema に載せません。** 不足時は `ACK_APP` / `xcode.appPath` を正とします。

[ADR004](./decisions/004-ios-app-preset.md) 決定3。

| 層 | `macos-app` | `ios-app` |
| --- | --- | --- |
| `presets/*/defaults.json` | `xcode.sdk` **なし** | `"sdk": "iphonesimulator"` |
| JSON Schema | `xcode.sdk` optional (共通) | 同左 |
| `generate` / `xcodebuild` | `sdk` を **付けない** (あっても無視) | `cfg.sdk` があるとき **`-sdk` を付与** |
| `doctor` | `sdk` あり → **WARN** | `sdk` なし → **WARN** |

### 3. 明示パス `{@ios-app-preset:s3}`

`xcode.appPath` / `ACK_APP` / `--app` は preset 共通です。

### 4. `xcode.productName` と Notice 見出し `{@ios-app-preset:s4}`

既存ルールを踏襲します。`pipeline.noticeProductName` は marketing 名です。XcodeGen ホストでは `noticeProductNameRef: { "from": "xcodegen-display-name" }` も可 ([ADR-007](./decisions/007-notice-product-name-resolution.md))。`onot.yaml` の `organization` は見出し用にしないでください。`.app` スキャン後の SPDX では、匿名化された `{SCAN:app}` 行をこの製品名にリネームしてからパス型行を落とすため、Components のホストアプリケーション行と [pipeline.md](./pipeline.md) のホスト License 補完が一致します (例: `PackageDashboard.app` / `S2J Package Dashboard`)。ホスト側 `sync-ack-host-from-package.mjs` 等は別レイヤです。

## 同梱ファイル (新規) `{@ios-app-preset:s-h012}`

```text
presets/ios-app/defaults.json
presets/ios-app/onot.yaml.example   # init がコピー (正本コメント — [ADR-006](./decisions/006-onot-yaml-sync.md))
```

## 1PR の最小スコープ (v0.1.19想定) `{@ios-app-preset:s1-2}`

* [x] `presets/ios-app/` + preset 列挙 + schema/types
* [x] `scan-targets` / `resolve-app` (preset、`sdk`、文言)
* [x] `doctor` の `sdk` WARN
* [x] ユニットテスト
* [x] **含めない:** configuration 救済フォールバック、シンボル全面リネーム、`xcode.destination`、`examples/`

## コード、schema タッチ一覧 `{@ios-app-preset:s-schema}`

| 領域 | ファイル | 内容 |
| --- | --- | --- |
| Preset 列挙 | `src/domain/presets.ts` | `"ios-app"` |
| Schema | `schema/ack.config.schema.json` | `preset` enum、`xcode.sdk` optional |
| 型 | `src/domain/ack-config.ts` | `XcodeConfig.sdk?` |
| スキャン | `src/application/scan-targets.ts` | ios-app → 共有 Xcode 分岐 |
| 解決 | `src/application/xcode/resolve-app.ts` | `-sdk`、エラーメッセージ |
| Init / CLI | `src/bin/init.ts`、`src/bin/doctor.ts` | preset 一覧、`sdk` WARN |
| テスト | `derived-data.test.ts`、`resolve-app.test.ts` | iOS configuration パス |

## 実装完了時の残タスク `{@ios-app-preset:s-h015}`

* [x] [cli.md](./cli.md): `init --preset ios-app`
* [x] [README.md](../README.md): Presets 表
* [x] [test-results.md](./test-results.md): Package Dashboard 手動 E2E 行 (`@s2j/acknowledgements` **0.1.21**、`ack:generate:skip-build`、2026-12-06)

## テスト計画 `{@ios-app-preset:s-h016}`

| 層 | 内容 |
| --- | --- |
| ユニット | `findAppsInDerivedData` + `Release-iphonesimulator` フィクスチャ |
| ユニット | `resolve-app` + `sdk` 付き `xcodebuild` 引数 |
| `test:doctor` | 変更不要 |
| 手動 E2E | Package Dashboard: `init --preset ios-app` → doctor → `ack:generate:skip-build` → About |
| 回帰 | [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `macos-app` / DerivedData `Release` |

## Package Dashboard への移行 (upstream リリース後) `{@ios-app-preset:s-package-dashboard-upstream}`

**済 (2026-12-06):** ホストで `preset: ios-app` + `@s2j/acknowledgements` **v0.1.21**、`npm run ack:generate:skip-build` で Notice 生成 → `sync-ack-host-from-package.mjs` で Resources に ([test-results.md](./test-results.md))。

**残 (ホストリポジトリ側):**

1. `ack-generate-ios.sh` をビルド専用に縮小するか、`ACK_APP` 依存を減らす
2. Release ビルド込みの `ack:generate` 一本化 (任意)
3. About で Acknowledgements 表表示の smoke (未記録なら [test-results.md](./test-results.md) に追記)

## 関連正本 `{@ios-app-preset:s-h018}`

| 文書 | 役割 |
| --- | --- |
| [decisions/004-ios-app-preset.md](./decisions/004-ios-app-preset.md) | ADR |
| [presets.md](./presets.md) | プリセット一覧、`ios-app` 要約 |
| [config-schema.md](./config-schema.md) | `xcode.sdk`、preset 列挙 |
| [xcode-target-resolution.md](./xcode-target-resolution.md) | iOS / `Release-*` パス |
| [status.md](./status.md) | ロードマップ、Android Backlog |