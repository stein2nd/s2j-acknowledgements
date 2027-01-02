# S2J Acknowledgements - プリセット

ホスト種別ごとのデフォルトスキャン方針です。
[S2J Docs Linter](https://github.com/stein2nd/docs-linter) の `presets/swift` / `presets/wordpress` と同様、**パッケージ同梱** を正本とします。

## 一覧 `{@presets:s-h001}`

| 名前 | 用途 | v1 |
| --- | --- | --- |
| `macos-app` | Xcode / XcodeGen の macOS アプリケーション ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 等) | **必須** |
| `ios-app` | Xcode / XcodeGen の iOS アプリケーション (シミュレーター/デバイス `.app`) | **必須** ([ios-app-preset.md](./ios-app-preset.md)、[ADR004](./decisions/004-ios-app-preset.md)) |
| `wordpress` | WordPress プラグイン (Composer / npm 混在) | **推奨** |
| `dir` | 任意ディレクトリスキャン | **必須** |

## `macos-app` `{@presets:s-macos-app}`

### 目的 `{@presets:s-h003}`

Release ビルド済み `.app` と、Swift Package Manager の checkouts などを組み合わせ、実行時・ビルド時依存を SBOM に反映します。

### ターゲット解決 `{@presets:s-h004}`

[xcode-target-resolution.md](./xcode-target-resolution.md) に従い、スキャン対象 `.app` を決定します。

### スキャン (デフォルト) `{@presets:s-h005}`

| 設定 | 値 (`presets/macos-app/defaults.json`) |
| --- | --- |
| `scan.exclude` | `**/.github/**`、`**/.git/**`、`**/node_modules/**` (各 Syft `dir:` に `--exclude`) |
| `pipeline.noticeDenylist` | `actions/*`、`codecov/*`、`maxim-lobanov/*` (SPDX 前処理) |
| `pipeline.feluda` | `true` (配布用 Notice。未導入時は `doctor` が誘導) |

| `xcode.merge` 要素 | スキャン対象 |
| --- | --- |
| `app` | 解決された `*.app` バンドル |
| `spm-checkouts` | 解決済み `.app` から推定した DerivedData 配下の `SourcePackages/checkouts` (未検出時は `ACK_SPM_CHECKOUTS` → `.build/checkouts` — [xcode-target-resolution.md](./xcode-target-resolution.md) § SPM checkouts) |

### 出力デフォルト (Cozy Brew 例) `{@presets:s-cozy-brew}`

| 項目 | 値 (例) |
| --- | --- |
| `output` | `CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md` |
| `xcode.scheme` | `CozyBrewApp` |
| `xcode.productName` | `CozyBrewApp.app` |

### 既知の制約 `{@presets:s-h007}`

* `.app` のみの Syft スキャンではエントリーが少なすぎる場合がある → **マージ必須** とドキュメント化済み
* CI では `xcode.appPath` または `ACK_APP` の明示を推奨
* Notice のホスト行・見出し: `pipeline.noticeProductName`、または `macos-app` / `ios-app` では `pipeline.noticeProductNameRef` (XcodeGen / plist、[ADR-007](./decisions/007-notice-product-name-resolution.md))。未設定時は `xcode.productName` → `host-sbom` — [pipeline.md](./pipeline.md)

## `ios-app` `{@presets:s-ios-app}`

### 目的 `{@presets:s-h009}`

[Xcode iOS](https://github.com/stein2nd/s2j-package-dashboard) ホスト向け。`macos-app` と **同じ Syft → Feluda → Notice パイプライン** を使い、ターゲット解決と同梱 defaults だけ iOS 向けにする ([ADR004](./decisions/004-ios-app-preset.md))。

### スキャン (デフォルト) `{@presets:s-h010}`

| 設定 | 値 (`presets/ios-app/defaults.json`) |
| --- | --- |
| `xcode.configuration` | `Release-iphonesimulator` (実機ビルド時はホストが `Release-iphoneos` に変更) |
| `xcode.sdk` | `iphonesimulator` (`macos-app` defaults には **キーなし**) |
| その他 `scan` / `pipeline` | `macos-app` と同型 |

### ターゲット解決 `{@presets:s-h011}`

[xcode-target-resolution.md](./xcode-target-resolution.md) の iOS 節。DerivedData は `Build/Products/Release-iphonesimulator/*.app` 等、`configuration` 文字列をそのまま使う。

### 実装・手順の正本 `{@presets:s-h012}`

背景、コードタッチ一覧、テスト計画: [ios-app-preset.md](./ios-app-preset.md) (Issue [提案: preset に ios-app / android-app を追加し、Xcode / Gradle ホストの Acknowledgements 生成を正規化する](https://github.com/stein2nd/s2j-acknowledgements/issues/1))。

## `wordpress` `{@presets:s-wordpress}`

### 目的 `{@presets:s-h014}`

**配布物に含まれる** サードパーティーコンポーネントを SBOM に反映します。
典型例は `composer install` 後の **`vendor/`** (推移依存含む) と、同梱するビルド成果物・手動同梱ライブラリです。
`node_modules/` や `package.json` の開発依存は、ユーザーに渡らないため **デフォルトでは対象外** とします。

`composer.json` の `require` だけ、または `package.json` の `dependencies` / `devDependencies` 列挙だけでは、配布 zip の実体とずれたり、推移依存・各パッケージの LICENSE が漏れたりするため、**v1デフォルトには使いません**。
軽量化したい場合は、下記「Composer」の `composer.lock` を検討し、マニフェストのみモードは将来拡張または `scanPaths` 明示にとどめます。

### スキャン (デフォルト) `{@presets:s-h015}`

デフォルトの `scanPaths` (プリセット同梱 `defaults.json` 案): `[".", "vendor"]`。
ルート `.` スキャンでは **`vendor/` ツリーも索引** します (`scan.exclude` に `vendor/**` は **載せない** — [ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md))。`node_modules`、`.github`、`tests`、`build/oss-notice` 等は除外。2本目の `vendor` スキャンは nested `composer.lock` 行の補完用 (マージは `name@version` **後勝ち**)。

| 対象 | デフォルト | 備考 |
| --- | --- | --- |
| プラグインルート `.` | 含める | `composer.lock` 由来行 + **`vendor/` 配下ファイル** (fork **P2-5** の Copyright 補完に必要) |
| `vendor/` | **含める** (2本目) | PHPUnit 配下 lock 等。ルート直依存は **partial-0** 側 enrichment が主 |
| `composer.lock` | **v1非対象** | `vendor/` スキャンを正とする。lock のみは v1.1候補 ([軽量オプション](#軽量オプション-composer)) |
| `node_modules/` | **含めない** | ビルド専用。同梱するなら `scanPaths` で明示 |
| `package.json` / `package-lock.json` | **列挙しない** | 埋め込み済み成果物は `.` 側で拾う想定。npm 全体を載せる場合のみ lock や `node_modules` を明示 |

### 軽量オプション (Composer) `{@presets:s-composer}`

`composer.json` の `require` のみを正本にする方式は、推移依存が配布物に含まれる場合に不十分なため **非推奨** です。

| 方式 | 向いている状況 |
| --- | --- |
| `dir:vendor` (デフォルト) | ローカル/CI で `composer install` 済み。配布物と一致させたい |
| `composer.lock` を Syft に渡す | **v1.1候補**。v1では未サポート ([decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md)) |

### npm / フロントエンド `{@presets:s-npm}`

| 項目 | 方針 |
| --- | --- |
| `devDependencies` | **原則** Notice に載せない (配布物に含まれない)。ルート lock 由来行が出ることはある |
| `devDependencies` + **`file:` / `link:`** | lock 行が `versionInfo: UNKNOWN` になりやすい。Notice に載せるなら `scanPaths` で `node_modules/<pkg>` を明示し、[pipeline.md § WordPress / npm `file:`](./pipeline.md#pipeline-s-wordpress-npm-file) と **`collapseWeakDuplicatePackagesByName`** (Acknowledgements **0.6.0+**) |
| `dependencies` | 同上。ランタイムに npm パッケージを丸ごと同梱するまれな構成のみ `scanPaths` で対応 |
| ビルド成果物 | 多くはプラグインルートまたは `assets/`、`build/` 等 — デフォルトの `.` スキャン+除外でカバー |

### Feluda `{@presets:s-feluda}`

PHP / Composer 主体ではライセンス穴が出やすいため、**`presets/wordpress/defaults.json` は `pipeline.feluda: true`** とします。`macos-app` も配布品質のため `true`。`dir` は `false`。
ホストの `ack.config.json` でオーバーライト可能です。

### 出力 `{@presets:s-h019}`

多くはプラグインルートの `ACKNOWLEDGEMENTS.md` です。配布 zip に同梱するかは、ホストのリリース手順に任せます。

### Local Sites / パス空白 `{@presets:s-local-sites}`

開発用にプラグインを `…/Local Sites/…/wp-content/plugins/…` に置くと、Syft の scan 先、`build/oss-notice` に空白が入ります。Acknowledgements は Syft を **シェル経由で分割せず** argv で起動します ([pipeline.md](./pipeline.md) § パスに空白)。**`tools.syftPath`: `../syft/bin/syft`** の正本は `~/GitHub/<plugin>` と `~/GitHub/syft` の兄弟配置です。Local Sites だけで fork を使うときは `plugins/syft` シンボリックリンク、または `~/GitHub` での `generate`、または手元専用 `ack.config.local.json`(コミットしない) で `syftPath` を上書きします。

**`plugins/syft` について:** `wp-content/plugins/syft` を `~/GitHub/syft` に symlink しても、**WordPress のプラグインヘッダー付き PHP がない** ため、管理画面の **プラグイン一覧にもサイトヘルスにも通常は載らない** (未インストール扱いで無視される挙動)。Acknowledgements 用の暫定配置であり、**リポジトリに commit しない** こと。配布 ZIP にも含めない。

## `dir` `{@presets:s-dir}`

### 目的 `{@presets:s-h022}`

汎用リポジトリ向けです。`scanPaths` で Syft に渡すディレクトリを列挙します。

### デフォルト `{@presets:s-h023}`

`scanPaths: ["./"]` — ホストが `vendor` / `node_modules` を含めるかは、明示的に `scanPaths` で制御します。

## プリセットの適用順序 `{@presets:s-h024}`

1. パッケージ内 `presets/<name>/defaults.json` (同梱・**機械可読の正本**)
2. ホストの `ack.config.json` でオーバーライト (詳細は [domain.md](./domain.md) のマージ規則)

## パッケージレイアウト `{@presets:s-h025}`

`onot.yaml.example` は各プリセット直下、または `presets/shared/` から **`init`** が未存在時のみ `onot.yaml` にコピーします (v1)。

```text
presets/
├── macos-app/
│   ├── defaults.json
│   └── onot.yaml.example
├── ios-app/
│   ├── defaults.json
│   └── onot.yaml.example
├── wordpress/
│   ├── defaults.json
│   └── onot.yaml.example
├── dir/
│   └── defaults.json
└── shared/
    └── onot.yaml.example   # dir 等のフォールバック
```

### `onot.yaml.example` と S2J OSS Notice (ADR-006フェーズ C) `{@presets:s-h026}`

`presets/**/onot.yaml.example` は **配布正本 (パス固定・バイト同期)** です。コメントはホスト向けの説明であり、同期の真値は file 内容です。決定の全文は [ADR-006](./decisions/006-onot-yaml-sync.md)。

* **Ack** `init --preset <name>` — `onot.yaml` がないときのみコピー ([cli.md](./cli.md))。既存 file は上書きしない
* **@s2j/oss-notice** `init --preset <name>` — 姉妹は `npm run sync:presets` + **手動コミット** で本パスから複製 (`prepack` 自動同期はしない)。`--force` で上書き可。Acknowledgements `init` の二重実装はしない ([oss-notice ADR-006 C1](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/006-onot-yaml-config-and-presets.md)、[ADR-004 G2](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/004-doctor-and-init-scope.md))

[Issue #2](https://github.com/stein2nd/s2j-acknowledgements/issues/2) の「4preset + shared」= preset ID4種をカバーする **次の4ファイル** (`dir` 専用 example なし):

| `--preset` | コピー元 (`onot.yaml.example`) |
| --- | --- |
| `macos-app` | `presets/macos-app/` |
| `ios-app` | `presets/ios-app/` |
| `wordpress` | `presets/wordpress/` |
| `dir` | `presets/shared/` |

パスまたは preset ID を変える場合は、姉妹契約テストと合わせ **CHANGELOG に破壊的変更** として記載する。
