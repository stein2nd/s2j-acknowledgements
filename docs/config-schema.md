# S2J Acknowledgements - 設定スキーマ

ホストプロジェクトが置く **`ack.config.json`** と、onot 用 **YAML** の草案です。
v1では JSON Schema ファイル (`schema/ack.config.schema.json`) の同梱を想定します。

## `ack.config.json` (最小例) `{@config-schema:s-ack-config-json}`

`init` が作成する **`./venv/`** を、`generate` / `doctor` が onot 解決に使います。変更する場合のみ `tools.venvPath` を指定します。Syft は **`tools.syftPath`** (未設定時 PATH の `syft`) — [pipeline.md](./pipeline.md) § 実行ファイルの解決。

```json
{
  "preset": "macos-app",
  "xcode": {
    "project": "CozyBrew.xcodeproj",
    "scheme": "CozyBrewApp",
    "configuration": "Release"
  },
  "pipeline": {
    "feluda": false,
    "onotFormat": "md",
    "onotConfig": "onot.yaml"
  },
  "output": "CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md",
  "workDir": "build/oss-notice",
  "tools": {
    "venvPath": "venv"
  }
}
```

## フィールド一覧 `{@config-schema:s-h002}`

未知キーは v1では **警告** を出し無視します (前方互換)。

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `preset` | string | 推奨 | `macos-app` / `ios-app` / `wordpress` / `dir` ([presets.md](./presets.md)) |
| `output` | string | **はい** | 最終成果物パス (ホストルート相対) |
| `workDir` | string | いいえ | 中間ファイル (デフォルト `build/oss-notice`) |
| `scanPaths` | string[] | いいえ | Syft に渡すパス列。未指定時はプリセットデフォルト (`wordpress`: `[".", "vendor"]` — [presets.md](./presets.md)) |
| `scan` | object | いいえ | スキャン補助 (`wordpress` では `exclude` を推奨。[ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md)) |
| `scan.exclude` | string[] | いいえ | Syft 除外パターン。**`wordpress` では `vendor/**` を載せない** (下記例は [presets/wordpress/defaults.json](../presets/wordpress/defaults.json) と同期) |
| `xcode` | object | 条件付き | `preset: macos-app` または `ios-app` で使用 |
| `xcode.project` | string | いいえ | `*.xcodeproj` ファイル名 |
| `xcode.scheme` | string | 推奨 | `xcodebuild -scheme` |
| `xcode.configuration` | string | いいえ | デフォルト `Release` (`ios-app` 同梱 defaults: `Release-iphonesimulator`) |
| `xcode.sdk` | string | いいえ | `ios-app` のみ `-showBuildSettings` に使用 (`macos-app` では無視、`doctor` WARN)。例 `iphonesimulator` / `iphoneos`。[ADR004](./decisions/004-ios-app-preset.md) |
| `xcode.appPath` | string | いいえ | `.app` 明示 (CI)。設定時は自動探索より優先 |
| `xcode.productName` | string | いいえ | DerivedData / `xcodebuild` 解決の `.app` 名 (`CozyBrewApp.app`)。**見出し** の優先順は [ADR-007](./decisions/007-notice-product-name-resolution.md) (Ref 未設定時は `.app` を除いた stem) |
| `xcode.merge` | string[] | いいえ | デフォルト `["app", "spm-checkouts"]` (`macos-app`)。`spm-checkouts` のパス規則は [xcode-target-resolution.md](./xcode-target-resolution.md) § SPM checkouts |
| `pipeline` | object | いいえ | パイプライン制御 |
| `pipeline.feluda` | boolean | いいえ | プリセットデフォルト: `macos-app` / `wordpress` `true`、`dir` `false` |
| `pipeline.feludaArgs` | string[] | いいえ | Feluda 引数。`{sbom}` はマージ後 SBOM パス。未指定時は `--sbom-input` / `--sbom-enriched` |
| `pipeline.noticeProductName` | string | いいえ | 製品の正式表示名 (SPDX / onot 見出し `OSS Notice for …`)。**最優先** (`trim` 後非空)。`onot.yaml` の `company.organization` は法人名用 ([ADR-007](./decisions/007-notice-product-name-resolution.md)) |
| `pipeline.noticeProductNameRef` | object | いいえ | 宣言的解決 (`from`: `xcodegen-display-name` \| `plist`)。**`macos-app` / `ios-app` のみ** (`wordpress` / `dir` は schema 拒否)。リテラル未設定時のみ評価。詳細は [ADR-007](./decisions/007-notice-product-name-resolution.md) `{@config-schema:s-pipeline-notice-product-name}` |
| `pipeline.noticeDenylist` | string[] | いいえ | Notice から省く SPDX `packages[].name` glob (`actions/*` 等)。[pipeline.md](./pipeline.md) |
| `pipeline.applyHostPackageLicense` | boolean | いいえ | デフォルト `true`。`false` でホスト `package.json` → SPDX ホスト行の License 補完を無効化 |
| `pipeline.hostPackageJson` | string | いいえ | デフォルト `package.json`。ホストルート相対。`license` フィールドを SPDX に反映 |
| `pipeline.hostPackageLicense` | string | いいえ | 明示 SPDX ID。設定時は `hostPackageJson` を読まない |
| `pipeline.packageOverrides` | array | いいえ | サードパーティコンポーネント行の `licenseDeclared` / `copyrightText` 補完 ([ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) 案 C、[issue](./issue-package-overrides-adr-008.md)) |
| `pipeline.packageOverrides[]..match.name` | string | **はい** | SPDX `packages[].name` と完全一致 (`trim` 後) |
| `pipeline.packageOverrides[]..match.version` | string | **はい** | SPDX `versionInfo` と完全一致。v1では省略不可 |
| `pipeline.packageOverrides[]..license` | string | 条件付き | `license` / `copyright` の少なくとも一方必須。SPDX license 式または ID |
| `pipeline.packageOverrides[]..copyright` | string | 条件付き | 同上。`copyrightText` に反映 |
| `pipeline.packageOverrides[]..mode` | string | いいえ | `fill-unknown` (デフォルト) または `force` |
| `pipeline.onotFormat` | string | いいえ | v1は `md` のみ |
| `pipeline.onotConfig` | string | いいえ | onot 設定 YAML へのパス |
| `pipeline.noticeLocale` | string | いいえ | **非推奨 (ADR-010)。** `engine: oss-notice` では **無視** (警告)。表示時 l10n は [@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md)。 |
| `syft` | object | いいえ | Syft 追加引数 (上級者向け) |
| `syft.extraArgs` | string[] | いいえ | 各 `syft scan` の末尾に追加。公式 Syft 向け例: `--enrich all`。**stein2nd/syft** fork 向け例: `--notice-filesystem-enrichment` (詳細 [install.md](./install.md) § fork) |
| `tools` | object | いいえ | 外部ツールのパス解決 |
| `tools.venvPath` | string | いいえ | ホストルート相対。デフォルト `venv` (`init` が作成) |
| `tools.onotPath` | string | いいえ | onot 実行ファイルを明示 (通常は `{venvPath}/bin/onot` を自動使用) |
| `tools.syftPath` | string | いいえ | Syft 実行ファイル (ホストルート相対または絶対)。未設定時は PATH 上の `syft` |

`macos-app` / `ios-app` で `.app` を Syft スキャンすると、SPDX 前処理で匿名化された **`{SCAN:app}`** 行を、[§Notice 製品名](#config-schema-s-pipeline-notice-product-name) で解決した表示名と同じ `packages[].name` にリネームしてからパス型行を除去します。License 補完の突き合わせキーもこの名前です ([pipeline.md](./pipeline.md) § SPDX 前処理)。

### Notice 製品名 (`pipeline`) `{@config-schema:s-notice-pipeline}`

正本の優先順、WARN、実装 API は [ADR-007](./decisions/007-notice-product-name-resolution.md) です。ランタイムは `resolveNoticeDocumentName(config, { hostRoot })` です ([`notice-document-name.ts`](../src/domain/notice-document-name.ts))。Ref 読取は [`project-yml-target.ts`](../src/application/xcode/project-yml-target.ts) (`yaml` / `plist` 依存、npm **v0.3.0+**) です。

| 設定 | 用途 |
| --- | --- |
| `noticeProductName` | リテラル表示名。**trim 後非空なら Ref は評価しない** (`doctor` WARN) |
| `noticeProductNameRef` | `macos-app` / `ios-app` のみ。リテラル未設定時に `hostRoot` 相対で評価 |

```json
"pipeline": {
  "noticeProductName": "S2J Cozy Brew"
}
```

```json
"pipeline": {
  "noticeProductNameRef": { "from": "xcodegen-display-name" }
}
```

`xcode.scheme` は `project.yml` の `targets` キーと一致する `type: application` を選びます。`application` が1件なら Scheme 省略可です。

```json
"pipeline": {
  "noticeProductNameRef": {
    "from": "plist",
    "path": "CozyBrewApp/Info.plist",
    "key": "CFBundleDisplayName"
  }
}
```

`key` 省略時は `CFBundleDisplayName` です。`$(PRODUCT_NAME)` 等の未解決マクロのみの値は Ref **失敗** です (フォールバックは [ADR-007](./decisions/007-notice-product-name-resolution.md) §3)。

## WordPress プリセット例 `{@config-schema:s-wordpress}`

`scan.exclude` は Syft に渡す除外パターンの抽象フィールドです。実フラグへのマッピングは、実装時に [presets.md](./presets.md) と同期します。

* **`scanPaths`**: 配布物に載る **`vendor/`** と、同梱ファイル用の **ルート `.`** (2本スキャン → マージ。[ADR-003](./decisions/003-spdx-merge-and-syft.md))。
* **`scan.exclude`**: `node_modules`、`.git`、`.github`、`tests`、`build/oss-notice` 等。**`vendor/**` は載せない** — fork **P2-5** の Copyright 補完と [ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md)。2本目の `vendor` スキャンとルート側の vendor 索引は **意図的に重複** しうる。
* **`node_modules`**: デフォルトでは `scanPaths` に含めない。同梱・監査が必要なときだけ **`node_modules/<pkg>` 単位** で明示する。`file:` / `link:` の devDependency は lock 行が `versionInfo: UNKNOWN` になりやすい — [pipeline.md](./pipeline.md) § WordPress / npm `file:`、`collapseWeakDuplicatePackagesByName` (Acknowledgements **0.6.0+**)。

```json
{
  "preset": "wordpress",
  "scanPaths": [".", "vendor"],
  "scan": {
    "exclude": [
      "**/node_modules/**",
      "**/node_modules/.cache/**",
      "**/.git/**",
      "**/.github/**",
      "**/tests/**",
      "**/build/oss-notice/**"
    ]
  },
  "pipeline": {
    "engine": "oss-notice",
    "feluda": true,
    "onotFormat": "md",
    "onotConfig": "onot.yaml"
  },
  "output": "ACKNOWLEDGEMENTS.md",
  "workDir": "build/oss-notice",
  "tools": { "venvPath": "venv" }
}
```

### WordPress と `composer.lock` (v1) `{@config-schema:s-wordpress-composer-lock-v1}`

`composer.lock` のみを Syft 入力にする例は **v1では非サポート** です。[presets.md](./presets.md) / [decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md)。v1では上記 `vendor/` 付き例を正とします。

## ディレクトリのみ (`dir`) `{@config-schema:s-dir}`

```json
{
  "preset": "dir",
  "scanPaths": ["."],
  "output": "ACKNOWLEDGEMENTS.md",
  "workDir": "build/oss-notice",
  "pipeline": {
    "onotConfig": "onot.yaml"
  }
}
```

## onot 設定 YAML `{@config-schema:s-onot-yaml}`

### 配置 `{@config-schema:s-h008}`

| 方式 | 説明 |
| --- | --- |
| ホストプロジェクト直下 | `onot.yaml` を `pipeline.onotConfig` で指定 |
| プリセット同梱 | `presets/.../onot.yaml.example` をコピー元として **`init`** がホストに生成 (`onot.yaml` 未存在時のみ)。正本4ファイル、`dir`→`shared` は [ADR-006](./decisions/006-onot-yaml-sync.md) / [presets.md](./presets.md) `{@presets:s-onot-yaml-sync}` |

### 内容 (概念) `{@config-schema:s-h009}`

**Notice テンプレートのメタデータ** を記述します (onot **1.2.x** は `company:` 配下)。
サードパーティーパッケージのライセンス本文そのものは SBOM / onot が解決します。

```yaml
company:
  organization: "Your Org"
  copyright_holder: "Your Org"
  copyright_year: 2026
  contact_email: "you@example.com"
  source_download_url: "https://github.com/you/repo"
```

トップレベルの `organization` 等は onot v1.2では **拒否** されます (`extra_forbidden`)。CLI `--help` のフラット列挙は `company` ネストと同義です。ひな型: 各 preset の [presets/](../presets/) 配下 `onot.yaml.example` (`dir` は [presets/shared/onot.yaml.example](../presets/shared/onot.yaml.example))。

## 環境変数 (オプション) `{@config-schema:s-h010}`

CLI 引数より優先度は低くします (CI でのオーバーライト用)。

| 変数 | 効果 |
| --- | --- |
| `ACK_APP` | `xcode.appPath` と同等 |
| `ACK_CONFIG` | デフォルト config パス |
| `ACK_WORK_DIR` | `workDir` オーバーライト |

`doctor` のフルモードは `ACK_CONFIG` または `--config` を参照します ([cli.md](./cli.md))。

## バリデーション `{@config-schema:s-h011}`

* `output` が空、または親ディレクトリが作成不能 → exit `2`
* `preset` 未知 → exit `2`
* `pipeline.onotFormat` が `md` 以外 (v1) → exit `2`
