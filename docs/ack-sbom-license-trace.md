# macos-app ホスト — Ack SBOM / Notice 検証 (索引)

Ack リポジトリ側の **検証記録の入口** です。CLI 手順・用語の正本は [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md)、設計は [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) です。

**実ホスト正本 (手順、再現コマンド、ADR-008チェックリスト):** [S2J Cozy Brew `docs/ack-sbom-license-trace.md`](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md)

## 記録の住み分け `{@ack-sbom-license-trace:s-h001}`

| ドキュメント | 役割 |
| --- | --- |
| 本ファイル (Ack) | 索引、Ack `test-results.md` との対応、Notice Copyright 表の **二層対策** ([status § focus #8](./status.md#status-focus)) |
| [test-results.md](./test-results.md) | Ack リポジトリ名義の1行サマリ |
| [Cozy Brew `ack-sbom-license-trace.md`](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md) | partial / A/B / `ack:*` スクリプト、**ADR-008ホスト完了** チェックリスト |

## 上流 Syft vs fork (Cozy Brew A/B、2026-12-13) `{@ack-sbom-license-trace:s-h002}`

同一 Release `.app` / `checkouts`、同一 `ack.config.json` 土台で **Syft 実行体だけ** 差し替え ([ホスト § A/B](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md#上流-syft-vs-fork--ack-成果物-ab-2026-12-13-cozy-ack-trace-s-h002))。

| 構成 | Syft | Notice `(unknown)` (24行表) | バケツ2MIT 化 |
| --- | --- | ---: | --- |
| **上流** (Homebrew **1.57.2**) | PATH、enrichment なし | **19** | `textual` のみ **案 C** で MIT |
| **fork** (`tools.syftPath` + 両 Notice フラグ、Ack **v0.5.0**) | `../syft/bin/syft` | **15** | `swift-concurrency-extras`×3、`swiftui-math`、`textual` 等 |

マージ SBOM の `NOASSERTION` 系: 上流 **19** → fork **15** (バケツ2改善)。バケツ3 (`swift-syntax` 等) は **両方 `(unknown)` のまま**。

**ADR-008:** 上流 cataloger / `extraArgs` A/B と fork 横断の **ホスト検証は完了** ([ホスト checklist](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md#検証チェックリスト-adr-008--cozy-brew-ホスト完了-ack-sbom-license-trace-s-adr008-checklist))。anchore への fork 取り込みのみ未完了 (fork P3)。

## 二層 (SPDX 品質 vs Notice 表) `{@ack-sbom-license-trace:s-two-layer}`

| 層 | 担当 | 目的 |
| --- | --- | --- |
| **1. Syft (fork)** | [stein2nd/syft](https://github.com/stein2nd/syft) `noticeenrichment` | SPDX `copyrightText` の **内容** — GPL 本文断片を載せない、正当な複数通知は **`; `** で1フィールド化 (unreleased) |
| **2. Ack** | `prepareSpdxFile` → oss-notice | Notice 用 Markdown への **最終整形** — 残った `\n` を **`; `** に折りたたみ (`collapseSpdxCopyrightTextForNoticeTables`、**npm0.5.1**)。上流 vs fork の Syft 差し替えに依存しない |

* **Syft だけ** だと GPL ノイズは減るが、fork が `\n` で連結する経路や他ツール由来の multiline では表が壊れ得る。
* **Ack だけ** だと Notice 表は直るが、SBOM 上の `copyrightText` がノイズのまま残る (Feluda 入力も汚れる)。
* **両方** が [status focus #8](./status.md#status-focus) の整理どおり。

## Notice `Components` 表 — Copyright 列と Markdown `{@ack-sbom-license-trace:s-notice-components-copyright-markdown}`

oss-notice が入力 SPDX をそのまま Components 表に写す。**GitHub 風パイプ表** では **セル内の改行 (`\n`) が新しい表行** になるため、プレビューで Copyright の続きが **Name 列** に見える。

### 再現例 (fork 生成、2026-12-13) `{@ack-sbom-license-trace:s-fork}`

1. **GPL `s2j-*` 行:** fork の `--notice-filesystem-enrichment-copyright` が LICENSE から **GPL 本文断片** を `copyrightText` に載せ、複数行になる。
2. **`swiftui-math`:** 複数の `Copyright (c) …` 行が **改行連結** される。

ソースの SPDX 上は1セル相当でも、**素の Markdown では表が壊れます** (About ウィンドウ等のレンダラでも同様になりえる)。

### 対策と focus #8 `{@ack-sbom-license-trace:s-h005}`

**`textual@0.5.0`:** fork では **`MIT AND LicenseRef-…`** (複合 SPDX)。Notice で **MIT** のみにそろえるのは **案 C** または表示層の整理課題 ([ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) 案 F と案 C の併用)。

| focus #8要素 | 実装先 | 状態 (2026-12-14) |
| --- | --- | --- |
| GPL 著作権ノイズ | **fork** (`looksLikeCopyrightLine` 厳格化) | 実装済 (fork unreleased、`build:go` 後に再生成) |
| 複数 Copyright / `swiftui-math` 型 | **fork** (`; ` 連結) **+** **Ack** (改行折りたたみ) | fork unreleased + Ack **0.5.1** |
| Notice 表の multiline | **Ack** (`collapseSpdxCopyrightTextForNoticeTables`) | 実装済 (手順は [pipeline.md](./pipeline.md) § SPDX 前処理8) |
| `textual` → **MIT** 一語 | **案 C** (`packageOverrides`) | **未** (fork は複合 SPDX を保持) |
| バケツ3ノイズ | **案 D** | 検討中 |

## 関連 `{@ack-sbom-license-trace:s-h006}`

* [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md) — Ack 共通トレース、§ fork、§ P8
* [decisions/008-spm-sbom-license-and-copyright.md](./decisions/008-spm-sbom-license-and-copyright.md) —3バケツ、決定方針
* [stein2nd/syft docs_mod](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment/docs_mod) — Notice enrichment 正本