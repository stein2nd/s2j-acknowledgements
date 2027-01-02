# S2J Acknowledgements - 実装タスク

v1向けの実装 initiative タスクです。状態は [status.md](./status.md) で集計します。

## v1着手前の確定事項 (Must decide → 決定済み) `{@implementation:s-v1-must-decide}`

| 項目 | 決定 | 参照 |
| --- | --- | --- |
| ホスト venv / `init` 冪等 | 採用 | [decisions/001-venv-and-init.md](./decisions/001-venv-and-init.md) |
| 仕様正本 | マトリックス + 機械可読 | [decisions/002-canonical-sources.md](./decisions/002-canonical-sources.md)、[specs.md](./specs.md) |
| SPDX マージ / Syft exclude | 2+ 対象でマージ | [decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md)、[pipeline.md](./pipeline.md) |
| Feluda デフォルト | `macos-app` / `wordpress` `true`、`dir` `false` | `presets/*/defaults.json` |
| `onot.yaml.example` 正本 | Acknowledgements `presets/**`、姉妹 `sync:presets` 追随 | [ADR-006](./decisions/006-onot-yaml-sync.md) (v0.2.1+) |
| Notice 製品名 Ref | スキーマ B 案、統合 `resolveNoticeDocumentName` — **v0.3.0実装済み** | [ADR-007](./decisions/007-notice-product-name-resolution.md) |
| `composer.lock` のみ | v1非対象 | ADR-003 |

## 非目的 `{@implementation:s-h002}`

本ファイルは仕様本文の重複コピーを持ちません。各節の正本は `docs/*.md` です。

## フェーズ0: リポジトリ骨格 `{@implementation:s-h003}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P0-01 | `package.json` ひな型 (`@s2j/acknowledgements`, `bin`, `engines`) | **完了** |
| P0-02 | TypeScript ビルド (Vite) と `dist/bin/cli.js` | **完了** |
| P0-03 | CLI エントリ (`--help`, サブコマンドルーティング) | **完了** |
| P0-04 | `presets/` 4種 + `defaults.json` + `onot.yaml.example` 正本4ファイル ([ADR-006](./decisions/006-onot-yaml-sync.md)) | **完了** |
| P0-05 | `config/recommended-tools.json` 同梱、`doctor` 参照 | **完了** |
| P0-06 | `schema/ack.config.schema.json` 同梱 | **完了** |
| P0-07 | ESLint / Prettier / Vitest、`npm run lint` / `test` | **完了** |
| P0-08 | `.github/workflows/dist-zip.yml`、`npm run dist` → `release/*.zip` | **完了** |

## フェーズ1: doctor `{@implementation:s-doctor}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P1-01 | Syft / onot 解決 + バージョン (`tools.syftPath`、PATH `syft`、`venv/bin/onot` 等) | **完了** (推奨版 semver の WARN は簡易) |
| P1-02 | Python v3.11+ 検出 | **完了** |
| P1-03 | Feluda 任意チェック | **完了** (`--config` / `ACK_CONFIG` ありの場合) |
| P1-04 | exit code 契約 ([cli.md](./cli.md)) | **完了** (`scripts/test-doctor.sh` ACK-001〜006) |
| P1-05 | `scripts/test-doctor.sh` (docs-linter 同型) | **完了** (CI dist-zip に組込み) |
| P1-06 | `.gitignore` 行判定 ([cli.md](./cli.md)) | **完了** |

## フェーズ2: 設定、プリセット、`init` `{@implementation:s-init}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P2-01 | `ack.config.json` 読み込みとバリデーション | **完了** (マージ後 Ajv + `schema/ack.config.schema.json`) |
| P2-02 | プリセットマージ (`presets/<name>/defaults.json`) | **完了** (`doctor` で使用) |
| P2-03 | `schema/ack.config.schema.json` 同梱 | **完了** |
| P2-04 | `init`: 設定・`onot.yaml` ひな型、`python3 -m venv ./venv`、onot pip ピン | **完了** |
| P2-05 | `init`: `.gitignore` 案内・`--write-gitignore`・既存時 WARN | **完了** |
| P2-06 | onot 解決 (`venv/bin/onot` 優先) を generate / doctor で共有 | **完了** |

## フェーズ3: ターゲット解決 `{@implementation:s-h006}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P3-01 | 明示 `appPath` / `ACK_APP` | **完了** (`generate --app` / 設定 / env → `resolveMacAppPath`) |
| P3-02 | `xcodebuild -showBuildSettings` アダプタ | **完了** (`xcode.project` + `scheme` 時。`BUILT_PRODUCTS_DIR` 結合) |
| P3-03 | DerivedData glob + productName / mtime | **完了** (`<token>-*` 配下 `Build/Products/<configuration>`) |
| P3-04 | SPM `SourcePackages/checkouts` パス解決 | **完了** ([`resolve-spm.ts`](../src/application/xcode/resolve-spm.ts) — `.app` から `derivedDataRootFromAppPath` → `SourcePackages/checkouts`、`ACK_SPM_CHECKOUTS`、`.build/checkouts`。リポ内 `build/DerivedData` ルート推定は **0.5.2**) |
| P3-05 | `project.yml` 読み取り (任意) | **完了** (`name:` ベストエフォート、yaml 依存なし) |

## フェーズ4: パイプライン `{@implementation:s-h007}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P4-01 | Syft 呼び出し (SPDX JSON、`tools.syftPath` / PATH、`syft.extraArgs`) | **完了** ([`syft-path.ts`](../src/lib/syft-path.ts)) |
| P4-02 | SPDX マージ (Syft 対象2+ 汎用、[pipeline.md](./pipeline.md)) | **完了** |
| P4-03 | Feluda オプション呼び出し | **完了** (`--sbom-input` / `--sbom-enriched`、`pipeline.feludaArgs`) |
| P4-04 | onot 呼び出し (md 出力) | **完了** (`-o {workDir}/onot-notice/`、`OSS_Notice_*.md` → `output`) |
| P4-05 | 成果物コピーと `workDir` 清理 | **完了** (`output` 内外で削除ポリシー分岐) |
| P4-06 | `--dry-run`, `--verbose`, `--keep-intermediate` | **完了** |
| P4-07 | `pipeline.noticeLocale` → `--locale` (`engine: oss-notice`) | **完了** (npm **0.6.0**。※ **ADR-010** で非推奨・無視) |
| P4-08 | **ADR-010:** `notice-json` + `{stem}.notice.json` コピー、レガシー `.md` 移行期 | **完了** ([`pipeline.ts`](../src/application/pipeline.ts)、[`onot-output.ts`](../src/application/onot-output.ts)、[010-notice-runtime-payload.md](./decisions/010-notice-runtime-payload.md)) |
| P4-09 | `collapseWeakDuplicatePackagesByName` (npm `file:` / `UNKNOWN` と具体バージョンの重複) | **完了** ([`spdx-anonymize.ts`](../src/domain/spdx-anonymize.ts)、[pipeline.md](./pipeline.md) § WordPress / npm `file:`) |

## フェーズ5: ホスト統合 `{@implementation:s-h008}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P5-01 | [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 用 `ack.config.json` 例 | **完了** (`examples/cozy-brew/`) |
| P5-02 | [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `package.json` に `ack:*` scripts | **完了** (`package.json.scripts.example`) |
| P5-03 | WordPress プリセット README 例 | **完了** (`examples/wordpress-plugin/`、`pipeline.noticeProductName` 例) |
| P5-04 | npm 公開手順 (private → public) | **完了** (`@s2j/acknowledgements@0.1.18` npm `latest`) |

## フェーズ6: ドキュメント移行 `{@implementation:s-h009}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P6-01 | `docs_mod/` 確定版を `docs/` に移行 | **完了** |
| P6-02 | README クイックスタート | **完了** |
| P6-03 | CHANGELOG / Git tag リリース記載 | **完了** (`v0.1.0` … `v0.1.18`) |

## フェーズ7: Notice 製品名 Ref (ADR-007) `{@implementation:s-notice-ref-adr-007}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P7-01 | 仕様 `docs/` 昇格 (ADR-007、[issue-notice-product-name-resolution.md](./issue-notice-product-name-resolution.md)) | **完了** |
| P7-02 | `schema/ack.config.schema.json` — `noticeProductNameRef`、preset 制約 | **完了** |
| P7-03 | `resolveNoticeDocumentName(config, { hostRoot })` + `source` 型 | **完了** |
| P7-04 | `project-yml-target.ts`、`test/fixtures/xcodegen/` | **完了** |
| P7-05 | plist 読取、`from: "plist"` | **完了** |
| P7-06 | `pipeline.ts` / `doctor.ts` — WARN 表、effective 表示 | **完了** |

## フェーズ8: `packageOverrides` (ADR-008案 C) `{@implementation:s-packageoverrides-adr-008-c}`

| ID | タスク | 状態 |
| --- | --- | --- |
| P8-01 | `schema/ack.config.schema.json` + `ack-config.ts` | **完了** |
| P8-02 | `package-overrides.ts` + Vitest | **完了** |
| P8-03 | `prepareSpdxFile` / `pipeline.ts` | **完了** |
| P8-04 | `doctor` — `ack.config validation` | **完了** |
| P8-05 | `config-schema.md` / `pipeline.md` / ADR-008 | **完了** |
| P8-06 | `examples/cozy-brew/ack.package-overrides.example.json` | **完了** |
| P8-07 | Cozy Brew 実ホスト (`textual@0.5.0` → Notice MIT) | **完了** |
| P8-08 | Feluda ON で overrides が Notice / SBOM まで残る | **完了** |

正本: [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md)、[008-package-overrides-schema.md](./decisions/008-package-overrides-schema.md)。

## 将来 (v1スコープ外) `{@implementation:s-v1}`

| 項目 | 備考 |
| --- | --- |
| `init --repair-venv` | pip 再同期、破損 venv の修復 |
| 既存 `.gitignore` への安全な追記 | v1は案内のみ |
| Windows ターゲット解決 | `dir` / `wordpress` のみ先行 |
| TS サブセット Notice ジェネレータ | onot 代替 |
| Docker CI イメージ | WP 向け |
| HTML / PDF 出力 | onot 委譲 |
