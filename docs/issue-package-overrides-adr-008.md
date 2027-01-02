# Issue (起草): `pipeline.packageOverrides` — ADR-008案 C

**状態:** **P8受け入れ完了** (2026-12-11) — Cozy Brew `textual@0.5.0`、[test-results.md](./test-results.md) `Cozy Brew-packageOverrides-p807` / `p808`  
**親 ADR:** [decisions/008-spm-sbom-license-and-copyright.md](./decisions/008-spm-sbom-license-and-copyright.md) 案 C **採用**  
**根拠:** [test-results.md](./test-results.md) `Cozy Brew-sbom-extraargs` (2026-12-11) — **上流** Syft バージョン A/B、`extraArgs` ではバケツ2を改善できず (fork Notice enrichment は [ADR-008 § fork](./decisions/008-spm-sbom-license-and-copyright.md#fork-notice-filesystem-enrichment-stein2ndsyft)、`packageOverrides` と併用可)。**WordPress:** fork **P2-5** と [ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md) を適用すれば Composer Copyright の多くは Syft 先充足になりうる — 未適用時のみ override を第一手段にしない。

## 背景 `{@issue-package-overrides:s-h001}`

`macos-app` で Syft が `dir:SourcePackages/checkouts` をスキャンした SPDX には、upstream に LICENSE があるのに `licenseDeclared` が `NOASSERTION` の行が残ります ([ADR-008 § 3バケツ](./decisions/008-spm-sbom-license-and-copyright.md))。oss-notice の Notice 表は入力 SPDX を写すため、**ホストが監査した SPDX ID / Copyright を SPDX に載せる** 層が必要です。

現状 Acknowledgements が依存行に触れるのは **`pipeline.applyHostPackageLicense`** — 製品 `name` 1行のみ — に限られます ([`host-package-license.ts`](../src/domain/host-package-license.ts))。

## 目標 `{@issue-package-overrides:s-h002}`

| 目標 | 内容 |
| --- | --- |
| G1 | **サードパーティコンポーネント行** (主に SPM checkouts 由来) の `licenseDeclared` / `copyrightText` を補完。**preset 制限なし** (`wordpress` 等でも可) |
| G2 | マージキー **`name` + `versionInfo`** ([ADR-003](./decisions/003-spdx-merge-and-syft.md)) と整合した照合 |
| G3 | **`prepareSpdxFile` 内** で Feluda / oss-notice の直前に適用。Syft 正本は維持、監査差分は設定で明示 |
| G4 | **`doctor`** で静的検証。動的な未マッチは **`generate` 本実行** 時に WARN |

## 非目標 (v1案) `{@issue-package-overrides:s-v1}`

* checkout 上の LICENSE ファイルを自動解析して overrides を生成する
* glob / 正規表現マッチ。v1は **完全一致** のみ
* ScanCode / 別 SBOM とのマージ
* ホスト製品行の License を overrides で置き換える (製品は既存 `applyHostPackageLicense` 経路のまま)

## 実装決定 (v1固定) `{@issue-package-overrides:s-v1-2}`

| 項目 | 決定 |
| --- | --- |
| `match.version` | **v1必須**。同名で複数 `versionInfo` がある場合は **配列エントリを複数** 書く |
| 挿入位置 | [`prepareSpdxFile`](../src/domain/spdx-anonymize.ts): WordPress 統合 / `collapseHostProductPackages` / **`collapseWeakDuplicatePackagesByName`** → `prunePathLikePackages` → `pruneNoticeDenylistPackages` → `applyHostPackageLicense` → **`applyPackageOverrides`** → Copyright 折りたたみ → `writeFileSync` ([pipeline.md](./pipeline.md) § SPDX 前処理) |
| denylist | **除去後** の `packages[]` にのみ適用 (denylist 行に override は無効) |
| Copyright `fill-unknown` | `isBlankOrUnknownSpdxCopyrightText` (空 / `NOASSERTION` / `NONE`。license と同三値) |
| Feluda | **デフォルトは overrides の後** (Feluda 前)。P8-08で1件 trace。上書き確認時のみ post-Feluda 移行を ADR 化 |
| SPDX 監査メタ | ルール出所は SPDX に書かない。`verbose` でルール index / 件数 (将来 `generate --explain-spdx`) |
| ドキュメント役割 | 振る舞いは **本ファイル**、**JSON Schema は** [008-package-overrides-schema.md](./decisions/008-package-overrides-schema.md) を実装の正 |

## 配置: パイプライン `{@issue-package-overrides:s-h005}`

```text
Syft (partial → merge)
        ↓ prepareSpdxFile
           匿名化 → 製品リネーム / ホスト重複折りたたみ
           → prunePathLikePackages
           → pruneNoticeDenylistPackages
           → applyHostPackageLicense (製品行)
           → applyPackageOverrides (新規)
        ↓ Feluda (任意、デフォルトは overrides 済み SBOM を入力)
        ↓ oss-notice
```

* **理由:** 製品 License は `package.json` 正本。リネーム、denylist **後** でないと `name` 照合がずれる。

## Schema 草案 `{@issue-package-overrides:s-schema}`

### `pipeline.packageOverrides` `{@issue-package-overrides-adr-008:s-pipeline-packageoverrides}`

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `pipeline.packageOverrides` | array | いいえ | 未設定・空配列は no-op |
| `[]..match` | object | **はい** | 照合キー |
| `[]..match.name` | string | **はい** | SPDX `packages[].name` と **完全一致** (trim 後) |
| `[]..match.version` | string | **はい** | SPDX `versionInfo` と **完全一致** (trim 後)。v1.1で省略 + WARN を検討 |
| `[]..license` | string | いいえ | 設定時は `licenseDeclared` に反映。SPDX license 式または SPDX ID。v1は非空文字列のみ検証 |
| `[]..copyright` | string | いいえ | 設定時は `copyrightText` に反映 |
| `[]..mode` | string | いいえ | `fill-unknown` (**デフォルト**) または `force`。下記 |

### `mode` `{@issue-package-overrides-adr-008:s-mode}`

`license` と `copyright` の **少なくとも一方** は必須です。schema `minProperties` または `doctor` エラー。

| 値 | `license` / `copyright` の書き換え条件 |
| --- | --- |
| `fill-unknown` | **`license`:** [`isBlankOrUnknownSpdxLicense`](../src/domain/host-package-license.ts)。**`copyright`:** `isBlankOrUnknownSpdxCopyrightText` (同じ三値) |
| `force` | 照合行があれば **常に** 書き換え (法務が確定した監査用。`mode: force` は `generate` 時 INFO) |

### JSON 例 (Cozy Brew 向け、**バージョンは SBOM を正** にする) `{@issue-package-overrides-adr-008:s-json-cozy-brew-sbom}`

`version` は `ack:trace-sbom` / `partial-1` の `versionInfo` を正とします。**例のバージョンは形のサンプル** です。例ファイル: [examples/cozy-brew/ack.package-overrides.example.json](../examples/cozy-brew/ack.package-overrides.example.json) (trace してから pin)。`swift-concurrency-extras` のように **同一 name で複数 version** がある場合は、**エントリを複数** 書きます。

```json
{
  "pipeline": {
    "packageOverrides": [
      {
        "match": { "name": "textual", "version": "0.2.2" },
        "license": "MIT",
        "copyright": "Copyright (c) Textual contributors"
      },
      {
        "match": { "name": "swift-concurrency-extras", "version": "1.3.1" },
        "license": "MIT"
      },
      {
        "match": { "name": "swiftui-math", "version": "1.0.0" },
        "license": "MIT"
      }
    ]
  }
}
```

### v1.1案 (未実装) `{@issue-package-overrides:s-v1-3}`

* `pipeline.packageOverridesFile`: 監査リストの外部 JSON。**v1の schema には含めない**。
* `match.version` 省略時に同名全バージョンに適用 + WARN: 型は `version?: string` のまま残しやすい実装とする。

## 照合・適用アルゴリズム `{@issue-package-overrides:s-h011}`

1. 設定を正規化: `match.name` / `match.version` を trim。`mode` デフォルト `fill-unknown`。
2. `packages[]` を走査。`name` と `versionInfo` が `match` と一致する行を集める。
3. 一致0件 → **`generate` 本実行時に WARN** (ルール index 付き)。`doctor` では検出しない。
4. 一致2件以上 (同一 `name@version`) → **WARN** し、**全一致行に同じパッチ**。
5. `license` / `copyright` を `mode` に従い書き込み。`PrepareSpdxResult.packageOverridesPatched` を返す。

**製品行:** `match.name` が `resolveNoticeDocumentName` の `documentName` と一致する行は **スキップ** (ホスト License 経路を優先)。意図的に製品を overrides したい用途は、v1では非サポート。

## CLI / doctor `{@issue-package-overrides:s-cli-doctor}`

`generate --dry-run` は Syft を実行しないため、**未マッチ、version あいまいの検証には使いません** ([`pipeline.ts`](../src/application/pipeline.ts) dry-run)。

| 段階 | チェック | 深刻度 |
| --- | --- | --- |
| **静的 (`doctor`)** | 同一 `match.name` + `match.version` の重複ルール | ERROR |
| **静的** | `license` / `copyright` 両方欠落 | ERROR |
| **静的** | JSON Schema (`packageOverrides`) | ERROR (Ajv) |
| **動的 (`generate` 本実行)** | ルールごとにマッチ0件 | WARN |
| **動的** | 同一 `name@version` で複数行ヒット | WARN |
| **動的** | `generate --verbose` | `packageOverrides: patched N row(s) from M rule(s)` |

## 受け入れ条件 (実装 P8案) `{@issue-package-overrides:s-p8}`

| ID | 内容 | 状態 |
| --- | --- | --- |
| P8-01 | `schema/ack.config.schema.json` + [`ack-config.ts`](../src/domain/ack-config.ts) 型 | **完了** |
| P8-02 | `applyPackageOverridesToSpdx` (`src/domain/package-overrides.ts`) + Vitest | **完了** |
| P8-03 | `prepareSpdxFile` / [`pipeline.ts`](../src/application/pipeline.ts) 配線 | **完了** |
| P8-04 | `doctor` (`ack.config validation` 行) | **完了** |
| P8-05 | `config-schema.md` / `pipeline.md`、[ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) | **完了** |
| P8-06 | `examples/cozy-brew/ack.package-overrides.example.json` | **完了** |
| P8-07 | Cozy Brew 実ホスト: `textual@0.5.0` → Notice **MIT** → [test-results.md](./test-results.md) | **完了** |
| P8-08 | Feluda ON で overrides が Notice / SBOM まで残る (同上 generate) | **完了** |

**手順正本:** [sbom-license-copyright-trace.md § P8](./sbom-license-copyright-trace.md#sbom-trace-s-package-overrides-p8) (npm link、`version` pin、設定マージ、`generate` 判定、記録テンプレート)。

## 未決定事項 `{@issue-package-overrides:s-h014}`

| # | 論点 | 推奨 (起草) |
| --- | --- | --- |
| O1 | Feluda 順序 | **決定:** 適用は Feluda **前** (P8-08で検証) |
| O2 | `copyright` の法務フォーマット | v1は自由文字列を `copyrightText` にそのまま |
| O3 | `match.version` 省略 | **決定:** v1 **必須**。v1.1で省略 + WARN ([§ v1.1案](#issue-package-overrides-s-v11)) |
| O4 | 案 D: resolved ノイズとの併用 | overrides と独立。denylist / スキャン範囲は別 ADR |

## 関連 `{@issue-package-overrides:s-h015}`

* [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md)
* [Cozy Brew 検証手順](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md)