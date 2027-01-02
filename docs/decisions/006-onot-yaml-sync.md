# S2J Acknowledgements - 設計決定 ADR-006: `onot.yaml.example` 正本と oss-notice 同期

**状態:** 採用  
**日付:** 2026-12-07  
**スコープ:** [姉妹 S2J OSS Notice ADR-006](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/006-onot-yaml-config-and-presets.md) の **フェーズ C** に対応する **Acknowledgements 側** の決定 (フェーズ A/B/D の本文は姉妹 ADR が正本)

**注記:** 本リポジトリの [ADR-004](./004-ios-app-preset.md) は **`ios-app` preset** 用であり、下記の「Acknowledgements `init` を姉妹が再実装しない」方針とは **別 ADR** です。G2は [oss-notice ADR-004 (doctor / init scope)](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/004-doctor-and-init-scope.md) の用語です。

## 状況 `{@006-onot-yaml-sync:s-h001}`

* v0.2.0以降、Acknowledgements プリセットは `pipeline.engine: "oss-notice"` をデフォルトとし、`init` は venv を作らない。
* Notice 用 `onot.yaml` の **preset 別コメント付き例** は、引き続き **`s2j-acknowledgements init --preset`** がコピーする ([presets.md](../presets.md) § パッケージレイアウト)。
* 姉妹 [oss-notice ADR-004 G2](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/004-doctor-and-init-scope.md) および [ADR-006 フェーズ C](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/006-onot-yaml-config-and-presets.md) により、`@s2j/oss-notice` は **Acknowledgements `init` を二重実装せず**、`init --preset` で **本 repo と同じ file 内容** を配布する。

## Issue #2受け入れ語の定義 `{@006-onot-yaml-sync:s-issue}`

GitHub [#2](https://github.com/stein2nd/s2j-acknowledgements/issues/2) の「**4preset + shared**」は、preset ID4種をカバーする **`onot.yaml.example` 4ファイル** を指す (`dir` 専用 file は置かず `presets/shared/onot.yaml.example` が正本)。**5ファイルではない。**

## 決定 `{@006-onot-yaml-sync:s-h003}`

1. **配布正本 (パス固定):** `presets/macos-app|ios-app|wordpress/onot.yaml.example` および `presets/shared/onot.yaml.example`。ホストが編集するのはコピー先 `onot.yaml` のみ。コメント行は人間向け、同期の真値は **パスとバイト内容**。
2. **preset ID → file (安定):**

| `--preset` | コピー元 (`onot.yaml.example`) | バイト一致テスト対象 |
| --- | --- | --- |
| `macos-app` | `presets/macos-app/onot.yaml.example` | 同左 |
| `ios-app` | `presets/ios-app/onot.yaml.example` | 同左 |
| `wordpress` | `presets/wordpress/onot.yaml.example` | 同左 |
| `dir` | `presets/shared/onot.yaml.example` | **`shared` のみ** (`presets/dir/` 配下は期待しない) |

`shared` は **`dir` の正本** かつ、他 preset に専用 example がないときの **フォールバック** ([src/bin/init.ts](../../src/bin/init.ts) の解決順は変更しない)。

3. **コメント契約 (英語・6行固定、`shared` は7行):** (a) Host preset ID、(b) `@s2j/oss-notice` と `pipeline.engine: "oss-notice"`、(c) コピー元 CLI2行、(d) **YAML スキーマ** onot v1.2.x `company:` (URL は [config-schema.md](../config-schema.md))、(e) **レガシー実行体** [ONOT](https://github.com/stein2nd/onot) (`engine: onot` / venv)。テンプレート実体は `presets/**/onot.yaml.example`。
4. **姉妹同期 (C1):** oss-notice は **`npm run sync:presets` + Git コミット** で上記正本を複製する (`prepack` 自動同期はしない)。契約テストは **バイト完全一致** (改行正規化なし。[`preset-onot-parity.test.ts`](https://github.com/stein2nd/s2j-oss-notice/blob/main/test/preset-onot-parity.test.ts))。
5. **`init` と既存 `onot.yaml`:**

| CLI | 既存 `onot.yaml` |
| --- | --- |
| Acknowledgements `init` | **スキップ** (上書きしない) |
| `npx @s2j/oss-notice init --force` | **上書き** (姉妹 ADR-006運用注意) |

6. **リリース順:** **Acknowledgements patch 公開** (例 `0.2.1`) → 姉妹 oss-notice が clone / tag から `sync:presets` して `config/presets/` をコミット。同日反映を推奨。
7. **`android-app`:** Acknowledgements preset 実装 (Backlog) まで example を追加しない (oss-notice 単独先行もしない)。

## 用語 (本 ADR / presets で統一) `{@006-onot-yaml-sync:s-adr-presets}`

| 概念 | 表記 |
| --- | --- |
| preset ID | `` `macos-app` `` / `` `ios-app` `` / `` `wordpress` `` / `` `dir` `` (常に kebab) |
| 表示名 | WordPress 等 (ID とは別) |
| npm パッケージ | `@s2j/oss-notice` |
| CLI | `npx @s2j/oss-notice` |
| Acknowledgements engine | `` `oss-notice` `` (`ack.config.json` の `pipeline.engine`) |
| 散文 | S2J OSS Notice |
| YAML スキーマ | onot v1.2.x `company:` |
| レガシー Notice 実行体 | ONOT ([stein2nd/onot](https://github.com/stein2nd/onot)) |

## 影響 `{@006-onot-yaml-sync:s-h005}`

* [presets.md](../presets.md) § `onot.yaml.example` と S2J OSS Notice — 本 ADR と **同一の preset → file 表**
* `presets/**/onot.yaml.example` — コメント整備、`wordpress` に `company:` 追加
* [specs.md](../specs.md) 正本表、[decisions/README.md](./README.md) — ADR-006行
* [CHANGELOG.md](../../CHANGELOG.md) — 正本パス、preset ID 変更時は **Breaking changes**
* 姉妹: [oss-notice Issue #1](https://github.com/stein2nd/s2j-oss-notice/issues/1)

## 非目標 `{@006-onot-yaml-sync:s-h006}`

* Notice カタログ診断の Acknowledgements 統合 (`@s2j/oss-notice doctor` のまま)
* `ack.config.json` / Syft / Feluda の preset 定義変更
* `src/bin/init.ts` のコピー規則変更