# S2J Acknowledgements - 設計決定 ADR-007: Notice 製品名の宣言的解決

**状態:** 採用  
**日付:** 2026-12-10  
**スコープ:** `ack.config.json` の `pipeline` 層。SPDX `documentName` / oss-notice 見出し `OSS Notice for …` の **製品表示名** を、ホストの配布物メタデータから解決する。

**背景 (Issue):** [issue-notice-product-name-resolution.md](../issue-notice-product-name-resolution.md)

**用語:**

* 設定上の正本フィールドは **`pipeline.noticeProductName`** (リテラルまたは Ref 解決結果)。パイプライン / SPDX / Notice 見出しでは同じ文字列を **`documentName`** と呼ぶ。
* `CFBundleDisplayName` / marketing 名 / Display Name はホスト側の **意図する表示名** を指し、v1では上記フィールドに解決して載せる。
* **スキーマ B 案:** 構造化 `noticeProductNameRef` オブジェクト (ミニ DSL の **A 案** とは別)。
* **実装の統合方式:** `resolveNoticeDocumentName` を拡張して Ref を同関数内で評価する (メモリ上で config を書き換える **正規化方式** は使わない)。

**関連:** [config-schema.md](../config-schema.md)、[pipeline.md](../pipeline.md)、[xcode-target-resolution.md](../xcode-target-resolution.md)

**engine:** `pipeline.engine` が `oss-notice` / `onot` のどちらでも、製品名解決ルールは **同一** (Notice エンジン非依存)。

## 状況 `{@007-notice-product-name:s-h001}`

* `@s2j/oss-notice` は SPDX `documentName` が generic (`host-sbom` 等) の場合、見出しを **`onot.yaml` の `company.organization`** にフォールバックしうる。これは **Acknowledgements が非 generic な `documentName` を SPDX に載せられなかった場合** に起きやすい。
* macOS / iOS (XcodeGen) では **`project.yml` の `type: application`** から **`CFBundleDisplayName`** にたどれる (§4)。`project.yml` がないホストは Ref 失敗 → §3フォールバック。
* WordPress / `dir` は **`noticeProductName` 手書き**。Ref は schema 拒否。
* シェル風 **`$(…)` による任意コマンド実行** は v1非採用。

### 症状マトリックス (現行 Acknowledgements + oss-notice) `{@007-notice-product-name:s-acknowledgements-oss-notice}`

| `noticeProductName` (非空) | `noticeProductNameRef` | `xcode.productName` | Acknowledgements SPDX `documentName` (v0.3.0+) | 見出しが `organization` になりやすいか |
| --- | --- | --- | --- | --- |
| なし | なし | なし | `host-sbom` | **はい** |
| なし | なし | あり | バンドル stem | いいえ |
| あり | * | * | 明示名 | いいえ |

Ref 成功時 (**v0.3.0** 以降): 手順2で Display Name が `documentName` になる。

## 決定 (v1: スキーマ B 案) `{@007-notice-product-name:s-v1-b}`

### 1. 責務の境界 `{@007-notice-product-name-resolution:s1}`

| 層 | 役割 |
| --- | --- |
| **s2j-acknowledgements** | **統合方式:** [`resolveNoticeDocumentName`](../../src/domain/notice-document-name.ts) 内で Ref 評価・優先順・`source` を一本化 (§1.5) |
| **`onot.yaml` `company.organization`** | 法人・著作権主体。製品表示名の正本にしない |
| **`@s2j/oss-notice`** | 解決済み SPDX `documentName` を受け取る。姉妹変更は v1必須としない |

#### 1.5API `{@007-notice-product-name:s1-5}`

```ts
resolveNoticeDocumentName(
  config: AckConfig,
  ctx: { hostRoot: string },
): NoticeDocumentNameResolution;
```

* `ctx.hostRoot` — CLI `--cwd` と同じ正規化済み絶対パス ([cli.md](../cli.md))。
* **`NoticeDocumentNameSource`** に Ref 系を追加。
* domain から **`application/xcode`** の `readXcodegenDisplayName(hostRoot, config)` (仮称) と plist ヘルパを import。

### 2. 設定フィールド `{@007-notice-product-name-resolution:s2}`

* `pipeline.noticeProductName` — `trim()` 後非空なら **最優先** (Ref 未評価)。空白のみは未設定扱い。
* `pipeline.noticeProductNameRef` — object。未設定時のみ評価。リテラルと併記時は Ref 無視 (`doctor` WARN)。
* `from`: `xcodegen-display-name` | `plist`。**`macos-app` / `ios-app` のみ** ([config-schema.md](../config-schema.md)、schema `if` / `then`)。
* `plist`: `path` 必須、`key` 省略時 `CFBundleDisplayName`。

正本フィールド表: [config-schema.md](../config-schema.md) `{@config-schema:s-pipeline-notice-product-name}`。

### 3. 解決優先順 `{@007-notice-product-name:s3}`

1. `pipeline.noticeProductName`
2. `pipeline.noticeProductNameRef` 成功
3. `xcode.productName` (`.app` 除去)
4. `host-sbom`

パイプライン正本: [pipeline.md](../pipeline.md) § SPDX 前処理。

#### WARN 本数 (v1) `{@007-notice-product-name:s-warn-v1}`

| 終端 | WARN |
| --- | --- |
| Ref 失敗 → 手順3で解決 | Ref1行のみ |
| Ref 失敗 → `host-sbom` | Ref1行 + generic1行 |
| Ref 未設定 → `host-sbom` | generic1行のみ |

同種 generic を二重に出さない。

### 4. XcodeGen (`from: "xcodegen-display-name"`) `{@007-notice-product-name:s4}`

* ホストルート `project.yml`。
* `xcode.scheme` 設定時: `targets` キーと一致する `type: application`。
* `xcode.scheme` 未設定: `application` が1件ならそのキーを推論。2件以上は失敗。
* `info.properties.CFBundleDisplayName` → なければ `info.path` plist。
* `project.yml` 手がかりの他用途: [xcode-target-resolution.md](../xcode-target-resolution.md) `{@xcode-target-resolution:s-project-yml}`。

実装: `project-yml-target.ts` (新規)、fixture `test/fixtures/xcodegen/` ([implementation.md](../implementation.md) P7)。

### 5. 第2段階・非ゴール `{@007-notice-product-name:s5}`

ビルド済み `.app` 内 plist、案 β (`targets.*.scheme`)、スキーマ A 案ミニ DSL、`onot.yaml` からの製品名。

## 影響 `{@007-notice-product-name:s-h011}`

* 既存ホストは変更不要 (Ref はオプトイン)。
* Cozy Brew: **中期 Ref 採用済み** (2026-12-10、[test-results.md](../test-results.md) `Cozy Brew-notice-ref`)。リテラルは任意。**`xcode.productName` は `.app` 解決用に残す**。
* コード実装: [implementation.md](../implementation.md) フェーズ7 (P7) **完了** (tag **v0.3.0**)。