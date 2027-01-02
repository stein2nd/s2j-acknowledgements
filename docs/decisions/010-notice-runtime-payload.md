# ADR-010: Notice 構造化ペイロード配布と `noticeLocale` 廃止

**状態:** 採用 (**D2** 実装済み)  
**日付:** 2026-01-01  
**関連:** [pipeline.md](../pipeline.md)、[config-schema.md](../config-schema.md)、[007-notice-product-name-resolution.md](./007-notice-product-name-resolution.md)、[@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md)

## 背景 `{@010-notice-runtime:s-h001}`

* oss-notice **ADR-008** により、S2J ホスト配布の正本は **`{outputStem}.notice.json`** (例: `ACKNOWLEDGEMENTS.notice.json`) となる。
* ボイラープレート (`notice.*`) は Help Tab / About Window が **表示時** に gettext / String Catalog で展開する。`pipeline.noticeLocale` はホスト表示言語を伝えないため **非推奨 → 無視** する。

## 決定 `{@010-notice-runtime:s-h002}`

| 項目 | 内容 |
| --- | --- |
| **L1** コピー先 | `config.output` の stem から **`{stem}.notice.json`** (`resolveNoticePayloadOutputPath`)。例: `build/ACKNOWLEDGEMENTS.md` → `build/ACKNOWLEDGEMENTS.notice.json`。 |
| **oss-notice 呼び出し** | `s2j-oss-notice generate -f notice-json -f md …`。**`--locale` は付与しない**。実装: [`oss-notice.ts`](../../src/application/oss-notice.ts)。 |
| **`pipeline.noticeLocale`** | **非推奨**。`engine: oss-notice` 時は **警告して無視** (schema は後方互換で残す)。 |
| **レガシー `.md`** | `engine: oss-notice` 時も **`output` に `.md` をコピー** (移行期)。ペイロードがないい場合は exit **1**。 |
| **製品名** | ペイロード `document.titleProductName` は oss-notice 側で SPDX / **ADR-007** 解決済み。 |

## 実装 `{@010-notice-runtime:s-h003}`

| 箇所 | 内容 |
| --- | --- |
| 検出 | [`findOnotNoticeJson`](../../src/application/onot-output.ts) — `OSS_Notice_*.notice.json` |
| コピー | [`pipeline.ts`](../../src/application/pipeline.ts) `runPipeline` |
| スキーマ正本 | [oss-notice `schemas/notice-payload.v1.schema.json`](https://github.com/stein2nd/s2j-oss-notice/blob/main/schemas/notice-payload.v1.schema.json) |

## 後続 `{@010-notice-runtime:s-h004}`

* **macOS (D3):** [S2J About Window](https://github.com/stein2nd/s2j-about-window) + [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) **v1.4.0** — 表示時 l10n 手動 E2E 済 ([test-results.md](../test-results.md) `Cozy-Brew-about-l10n-adr010`、2027-01-02)。
* **WordPress (D3):** [S2J WP Help Tab](https://github.com/stein2nd/s2j-wp-help-tab) の `.notice.json` 表示時レンダラ (未)。
* schema から `noticeLocale` プロパティ削除は次メジャーで検討。
