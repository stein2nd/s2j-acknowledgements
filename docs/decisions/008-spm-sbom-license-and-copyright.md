# S2J Acknowledgements - 設計決定 ADR-008: SPM 依存の SPDX ライセンス・著作権 (提案)

**状態:** 提案 (ドラフト)。S2J スタック内の **バケツ2** 方針は [決定方針 (2026-12-13)](#008-spm-sboms-h015) で固定  
**日付:** 2026-12-10 (fork 反映: **2026-12-13**)  
**スコープ:** macOS / iOS ホストで Syft が SPM `checkouts` をスキャンした際、および **WordPress / Composer** ホストで Syft が `vendor/` を含むツリーをスキャンした際の SPDX `packages[]` と、oss-notice Notice 表の **License / Copyright** 列。製品名・見出しは [ADR-007](./007-notice-product-name-resolution.md) (本 ADR の対象外)。

**手順:** [sbom-license-copyright-trace.md](../sbom-license-copyright-trace.md) (macOS 主、WordPress は [§ WordPress / Composer](#008-spm-sbom-license-and-copyright-s-wp-composer))  
**fork (実装正本):** [stein2nd/syft `s2j/notice-filesystem-enrichment`](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment) — [ADR-001 (docs_mod)](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md) (Composer **P2-5** は [fork ADR-003](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md))

## 状況 `{@008-spm-sbom:s-h001}`

| 観察 (例: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew)) | 現行パイプライン |
| --- | --- |
| 直接依存の一部は SPDX ID 表示 | Syft → `licenseDeclared` が有効な行 |
| 多くの SPM 行が Notice 上 **`(unknown)`** (**上流 Syft**) | `licenseDeclared` 空 / `NOASSERTION` |
| **Copyright** 列はほぼ空 (**上流**) | `copyrightText` 等が SBOM にない |
| S2J 本番ホストではバケツ2が改善しうる | [fork Notice enrichment](#fork-notice-filesystem-enrichment-stein2ndsyft) + Acknowledgements (`tools.syftPath`、`syft.extraArgs`)。例: [Cozy Brew `ack.config.json`](https://github.com/stein2nd/s2j-cozy-brew/blob/main/ack.config.json) |
| ホストアプリケーション行だけ License が埋まる | `applyHostPackageLicense` ([pipeline.md](../pipeline.md) § SPDX 前処理6) |

v1は **Syft + 任意 Feluda + oss-notice** を正本とし、ScanCode 併用は採用していません ([ADR-003](./003-spdx-merge-and-syft.md))。

### 症状の切り分け (要約) `{@008-spm-sbom-license-and-copyright:s-h002}`

```text
upstream LICENSE ファイル
        ↓ Syft catalogers (dir: checkout / .app)
        ↓ [任意・fork のみ] Notice filesystem enrichment (catalog 後、CLI フラグ OFF デフォルト)
SPDX packages[].licenseDeclared / copyrightText
        ↓ Ack: SPDX マージ (2+ ターゲット時)
        ↓ prepareSpdxFile (匿名化、denylist、ホスト license、**packageOverrides**)
        ↓ Feluda (license 補完、in-place)
        ↓ oss-notice generate
ACKNOWLEDGEMENTS.md Components 表
```

「unknown」は **oss-notice の独自推測** ではなく、多くは **入力 SPDX に SPDX ID がない** ことの反映です。**公式 Syft のみ** のホストでは enrichment 行は実行されません ([pipeline.md](../pipeline.md))。

## 問題定義 `{@008-spm-sbom:s-h003}`

1. **ライセンス:** 配布物に含まれるサードパーティコンポーネントについて、Compliance 上は SPDX ID またはライセンス全文への道筋が欲しい。`(unknown)` のままが許容かはホストの法務判断。
2. **著作権:** Notice 表の Copyright 列を **自動で埋める** 期待と、SPDX / Syft の実データにギャップがある。
3. **スコープ:** Acknowledgements の責務は **SBOM 生成オーケストレーション** であり、全依存の法務上の正確性を保証しない ([domain.md](../domain.md) 非責務)。

## 非ゴール (v1 / 本 ADR ドラフト) `{@008-spm-sbom:s-v1-adr}`

* デフォルトで ScanCode / Trivy を Acknowledgements パイプラインに **必須** で組み込む
* Git 作者メールを Copyright として自動採用
* 全 SPM 依存の Copyright を **単一ツール** で100% 埋める (バケツ3やメタのみ行は fork でも自動不可)

## 選択肢と採用状況 `{@008-spm-sbom:s-h005}`

| ID | 案 | S2J (2026-12-13) | メリット | デメリット |
| --- | --- | --- | --- | --- |
| A | **現状維持** (公式 Syft のみ) + トレース | 公式 Syft のみのホスト | 変更なし | バケツ2unknown は残る |
| B | **Feluda** チューニング / バージョン追従 | 不採用 (デフォルト維持) | 既存フック | copyright は対象外の可能性 |
| C | **`pipeline.packageOverrides[]`** ([issue](../issue-package-overrides-adr-008.md)) | **採用** (監査層、P8済) | 確実、監査可能、複合 SPDX の表示寄せ | 運用、手動監査 |
| D | **スキャン範囲の絞り込み** (バケツ3) | 検討中 | 表のノイズ減 | 設定、Xcode 知識がいる |
| E | **姉妹ツール** SPDX マージ (将来) | 未着手 | 精度向上 | 二重メンテナンス・正本分割 |
| F | **[stein2nd/syft](https://github.com/stein2nd/syft) Notice filesystem enrichment** ([§ fork](#fork-notice-filesystem-enrichment-stein2ndsyft)) | **採用** (バケツ2自動補完、fork 実装済) | checkout の LICENSE / 著作権行を catalog 後に補完 | fork ビルド、`tools.syftPath` 配線。上流未マージ |

### 案 C: 設定形 (採用、P8) `{@008-spm-sbom:s-c-p8}`

**案 F** (fork) と **併用** — Syft が先に SPDX を載せた行は `fill-unknown` で `patched 0` でもよい。複合 SPDX を Notice で単純化するときやバケツ3の残差に使う。

振る舞い正本: [issue-package-overrides-adr-008.md](../issue-package-overrides-adr-008.md)。JSON Schema: [008-package-overrides-schema.md](./008-package-overrides-schema.md)、同梱 `schema/ack.config.schema.json`。

| 設定 | SPDX フィールド | v1 |
| --- | --- | --- |
| `match.name` + `match.version` (必須) | 照合: `packages[].name` / `versionInfo` | マージキー `name@version` と整合 |
| `license` | `licenseDeclared` | `mode` デフォルト `fill-unknown` |
| `copyright` | `copyrightText` | 空判定は license と同じ三値 (別ヘルパー) |
| `mode`: `fill-unknown` \| `force` | 書き換え条件 | Feluda **前** に `prepareSpdxFile` 内で適用 |

**調査 (2026-12-10済):** Cozy Brew で [トレース](../sbom-license-copyright-trace.md) **3件** 実施 ([test-results.md](../test-results.md) `Cozy Brew-sbom-trace`、ホスト [記録](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md#cozy-brew-3件トレース-2026-12-10))。`swift-syntax@602.0.0` は Feluda 不変、Syft `NOASSERTION` 寄り。`s2j-source-list` は SPDX ID 成功、Copyright 空は `copyrightText` 欠落。ホスト行は `applyHostPackageLicense` で期待どおり。**上流 (2026-12-11):** バージョン A/B、`extraArgs` — バケツ2 **改善なし**。**S2J (2026-12-12〜13):** fork Notice enrichment + Acknowledgements 横断でバケツ2の License / Copyright を改善 ([§ fork](#fork-notice-filesystem-enrichment-stein2ndsyft)、[決定方針](#008-spm-sboms-h015))。残りは **案 C** (監査)、**案 D** (バケツ3)。

## Syft バージョンと cataloger (検証メモ) `{@008-spm-sbom:s-syft-cataloger}`

Cozy Brew 実測では **上流 Syft** のマージ SPDX **24件中20件が `licenseDeclared` 欠落 / `NOASSERTION`** でした ([test-results.md](../test-results.md))。Feluda が典型 unknown を埋めないため、**SPDX に載る前段** は (1) **上流:** cataloger 改善の限界が確認済み、(2) **S2J:** [fork enrichment](#fork-notice-filesystem-enrichment-stein2ndsyft) がバケツ2の第一レバーです。ScanCode 併用は [非ゴール](#008-spm-sbom-s-v1-adr) のままです。

### Acknowledgements が Syft に渡しているもの (v1) `{@008-spm-sbom-license-and-copyright:s-acknowledgements-syft-v1}`

* `swift-syntax@602.0.0` のように **checkouts 直下にソースツリーがない** 行は、cataloger 改善だけでは不足しうる ([案 D](#008-spm-sbom-s-h005) スキャン対象、[トレース](../sbom-license-copyright-trace.md) §5)。
* **同一パッケージで checkout に LICENSE があるのに SBOM が `NOASSERTION`** のとき、**上流** では cataloger / バージョン疑いが強い。**S2J** では **案 F** ([fork](#fork-notice-filesystem-enrichment-stein2ndsyft)) が第一レバー (`s2j-source-list` は上流でも SPDX ID 成功の反例)。

| 項目 | 内容 |
| --- | --- |
| 入力 | `macos-app` では多くの場合 **2対象**: `dir:{Release/*.app}` と `dir:{SourcePackages/checkouts}` ([pipeline.md](../pipeline.md)、[ADR-003](./003-spdx-merge-and-syft.md))。**`wordpress`:** `scanPaths: [".", "vendor"]` (partial-0 = プラグインルート、partial-1 = `vendor/`)。**`scan.exclude` に `vendor/**` を載せない** — [ADR-009](./009-wordpress-vendor-scan-exclude.md) |
| 実行ファイル | **`tools.syftPath`** (存在するファイル) → 未設定時 PATH の `syft` ([`syft-path.ts`](../../src/lib/syft-path.ts)、[pipeline.md](../pipeline.md)) |
| CLI 形 | `{syft} scan {path} -o spdx-json={out} -q` + `scan.exclude` 各 `--exclude` + `syft.extraArgs` ([`syft-scan-args.ts`](../../src/application/syft-scan-args.ts)、空白パスは [pipeline.md](../pipeline.md) § パスに空白) |
| cataloger | **Acknowledgements は指定しない**。Syft の directory デフォルトセット (`--override-default-catalogers` / `--select-catalogers` 未使用。`swift` 限定は **採用不可** — [extraArgs 実験](#008-spm-sbom-license-and-copyrights-extraargs)) |
| fork フラグ | **`syft.extraArgs`** のみ。`--notice-filesystem-enrichment`、Copyright は `--notice-filesystem-enrichment-copyright` ([fork integration](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md)) |
| ライセンス / 著作権 | **Syft 出力** (catalog + 任意 enrichment) の `licenseDeclared` / `copyrightText` が、Acknowledgements 前処理の **入力上限** (以降 **案 C** で監査補完) |

### `NOASSERTION` の切り分け (3バケツ) `{@008-spm-sbom-license-and-copyright:s-noassertion}`

partial 帰属、1パッケージ trace のあと、**どの行にどのレバーを当てるか** を分ける表です。Syft バージョン A/B は **バケツ2** の効果測定であり、「checkouts に集中」そのもの (バケツ1) の再確認ではありません。

| バケツ | 観察 | 例 (Cozy Brew) | 優先レバー |
| --- | --- | --- | --- |
| **1. 帰属済み** | `NOASSERTION` は **partial-1 (checkouts)** に集中。`.app` 側は件数が少ない | partial-0: 2/2、partial-1: 31/34 ([`Cozy Brew-sbom-cataloger`](../test-results.md))。**`wordpress` では partial ラベルの意味が異なる** (ルート / `vendor/`) — [ADR-009](./009-wordpress-vendor-scan-exclude.md) | **macOS:** partial-1 / マージ前 JSON を正本 (手順1完了)。**WordPress:** lock 専用行は partial-0 + vendor 索引が論点 |
| **2. ツリーあり・改善対象** | `SourcePackages/checkouts/{name}` に **ソースがあり**、upstream に LICENSE があるのに **上流 Syft** が `NOASSERTION` | partial-1 **9行** (実ディレクトリ6)。SPDX 化 **3** (`s2j-*`、GitHub checkout)。**6行** は MIT 等 LICENSE ありで `NOASSERTION` (`textual`、`swift-concurrency-extras` 等) | **上流:** バージョン A/B と `extraArgs` **効果なし** (2026-12-11)。**S2J:** [fork enrichment](#fork-notice-filesystem-enrichment-stein2ndsyft) (2026-12-12横断でバケツ2の MIT 化と Copyright 付与)。残差と表示正規化は **案 C** |
| **3. ツリーなし** | checkouts 直下に **リポディレクトリがない** (purl / lock、埋め込みメタ由来) | partial-1 **25行** (`swift-syntax` 等) | バージョン A/B **変化なし** (2026-12-11)。[案 D](#008-spm-sbom-s-h005)、[案 C](#008-spm-sbom-s-h005) |

**Copyright 列:** **上流** では License を直しても `copyrightText` が空のままになりえます ([`s2j-source-list`](../test-results.md))。**fork** の copyright フラグでバケツ2の LICENSE 行頭から `copyrightText` を載せられる ([fork §P2](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md#docs_mod_test-results-s-cozy-brew-p2))。**案 C** は License 残差・バケツ3・表示正規化と Copyright 残差の双方に使います。

### バージョンの固定 (現状と方針) `{@008-spm-sbom-license-and-copyright:s-h010}`

| 層 | 現状 | 方針 (本 ADR ドラフト) |
| --- | --- | --- |
| [`config/recommended-tools.json`](../../config/recommended-tools.json) | `syft`: `>=1.18.0` | **下限** のみ。`doctor` が semver 比較で WARN ([cli.md](../cli.md)) |
| リポジトリ内の実測 | [E2E](../test-results.md) **v1.57.1**、Cozy Brew cataloger 検証 **v1.57.2** (2026-12-11) | 新規 trace では **`syft version` を `test-results.md` に併記** ([`Cozy Brew-sbom-cataloger`](../test-results.md)) |
| Acknowledgements コード | Syft バイナリを同梱しない | **`tools.syftPath`** で fork を指す。`recommended-tools.json` のレンジ狭化は **上流検証とセット** |
| S2J fork (参考) | [stein2nd/syft](https://github.com/stein2nd/syft) ブランチビルド | バージョンは `syft version` で都度記録。本番は [Cozy Brew](../sbom-license-copyright-trace.md) が `../syft/bin/syft` |

**検証済みスナップショット (追記用テンプレート):**

| 日付 | ホスト | `syft` | 対象 | `packages[]` 件数 | `NOASSERTION` 系 | メモ |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-11 | Cozy Brew v1.2.0 | anchore **1.57.2** | partial-0 (.app) | 2 | 2 | `ack:trace-sbom:partials`。ホストバンドル由来で件数は少ない |
| 2026-12-11 | Cozy Brew v1.2.0 | anchore **1.57.2** | partial-1 (checkouts) | 34 | 31 | NOASSERTION 集中。論点は SPM checkout スキャン ([test-results](../test-results.md) `Cozy Brew-sbom-cataloger`) |
| 2026-12-11 | Cozy Brew v1.2.0 | anchore **1.57.2** | マージ SBOM (+ Feluda) | 24 | 20 | `GPL-3.0-or-later` 4。2026-12-10の3件トレースと整合 |
| 2026-12-12 | Cozy Brew v1.2.0 | **fork** (`s2j/notice-filesystem-enrichment`、横断時ビルド) | partial-1 + 両 Notice フラグ | 34 | **25** (他 MIT 等 **9**) | Acknowledgements `generate` 横断。[fork test-results §横断](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md#docs_mod_test-results-s-h003)。`swift-concurrency-extras` 全バージョン `MIT` + Copyright |

### Syft バージョン A/B ([Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 2026-12-11) `{@008-spm-sbom-license-and-copyright:s-h011}`

手順 **4–5**。パッチ差 (v1.57.1↔ v1.57.2) ではなく、[v1.20.0](https://github.com/anchore/syft/releases/tag/v1.20.0) など **license / SPDX 修正があるバージョン** を含めて比較 ([`Cozy Brew-sbom-syft-ab`](../test-results.md)、ホスト `ack:syft-ab-checkouts`)。

| `syft version` | 選定理由 | partial-1件数 | `NOASSERTION` 系 | バケツ2 (ツリー + LICENSE なのに `NOASSERTION`) |
| --- | --- | ---: | ---: | --- |
| **1.18.0** | [`recommended-tools`](../../config/recommended-tools.json) 下限付近 | 34 | 31 | 5種6行、全バージョン同一 |
| **1.20.0** | license file / SPDX 修正リリース | 34 | 31 | 同上 |
| **1.57.2** | 実運用 (Homebrew) | 34 | 31 | 同上 |

**結論:** 全 `name@version` の `licenseDeclared` **差分0**。本ホストでは **Syft バージョン上げでは `NOASSERTION` は減らない** ([`extraArgs` 実験](#008-spm-sbom-license-and-copyrights-extraargs) も同様)。

### `syft.extraArgs` / cataloger 実験 ([Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 2026-12-11) `{@008-spm-sbom-license-and-copyright:s-h012}`

手順 **3**。**syft1.57.2**、`dir:checkouts` + Acknowledgements と同じ `scan.exclude` ([`Cozy Brew-sbom-extraargs`](../test-results.md)、`ack:syft-extraargs-experiments`)。

| 実験 (`syft.extraArgs` 等) | partial-1 `NOASSERTION` (34件中) | baseline 差分 | 備考 |
| --- | ---: | ---: | --- |
| なし (baseline) | **31** | — | |
| `+file-content-cataloger` / `+binary-classifier` / `override-directory` / `--enrich all` / `SYFT_LICENSE_CONTENT=all` | 31 | 0 | バケツ2 **6行**不変 |
| Acknowledgements 経路 `["--enrich","all"]` + `generate --keep-intermediate` | 31 | 0 | verbose に `--enrich all` 付与を確認 |
| `--select-catalogers swift` | 31 (packages **31件**) | 3GPL 脱落 | **`s2j-*` の SPDX ID が落ちる → preset 採用不可** |

単体 `dir:{checkout}/textual` 等でも **MIT LICENSE 直下あり・当該行は `NOASSERTION` のまま**。`s2j-source-list` 単体は `GPL-3.0-or-later` を再現。

**結論 (上流 Syft のみ):** 本ホストでは **cataloger / enrich デフォルト追加はしない**。バケツ2の自動補完は **[stein2nd/syft](https://github.com/stein2nd/syft) fork** ([§ fork](#fork-notice-filesystem-enrichment-stein2ndsyft))。**案 C** は監査・複合 SPDX の表示寄せ、**案 D** はバケツ3 (`Package.resolved` 由来25行の整理)。

### cataloger / Syft バージョンの検証手順 (ホスト) `{@008-spm-sbom-license-and-copyright:s-cataloger-syft}`

Acknowledgements の自動化は v1にありません。**手動で SPDX を比較** し、結果を本節または [test-results.md](../test-results.md) に残します。

1. **部分 SPDX で帰属**: `generate --keep-intermediate` (Cozy Brew: `ack:generate:intermediate`) で `sbom.partial-0.spdx.json` (.app) と `sbom.partial-1.spdx.json` (checkouts) を保存。集計は Cozy Brew `ack:trace-sbom:partials` ([ホスト記録](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md))。`NOASSERTION` が **checkouts 側に集中** していれば app cataloger ではなく SPM パスが論点 (2026-12-11に実測)。
2. **Acknowledgements と同じコマンドの再現**: `generate --verbose` の `syft scan dir:…` 行をコピーし、出力先だけ変えて再実行。
3. **cataloger の実験 (上級)**: Syft の `--select-catalogers` / `--enrich` は **`syft.extraArgs` 経由** ([config-schema.md](../config-schema.md))。Cozy Brew 実測 → [extraArgs 結果](#008-spm-sbom-license-and-copyrights-extraargs)。効果がある場合のみ **マージ前 JSON** で確認してから preset に入れる。
4. **バージョンの A/B**: 同一 `dir:{checkouts}` で Syft **旧バージョン / 新バージョン** を切り替え。リリースノートで license 修正があるバージョンを選ぶ (Cozy Brew: **1.18.0 / 1.20.0 / 1.57.2** → [結果](#008-spm-sbom-license-and-copyrights-syft-ab))。3で減らない **ツリーあり** 行を中心に histogram を比較。
5. **Syft リリースノート**: [anchore/syft releases](https://github.com/anchore/syft/releases) で Swift / SPM / license cataloger 関連を確認し、上記 A/B の候補バージョンを選ぶ。
6. **fork Notice enrichment (S2J):** fork を `bin/syft` にビルドし、`tools.syftPath` + 両フラグを `ack.config.json` に載せて **手順1と同じ partial-1** を比較。[トレース § fork](../sbom-license-copyright-trace.md#fork-notice-enrichment-stein2ndsyft)、[fork integration](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md)。

```zsh
# 例: checkouts 単体 (パスは verbose 出力を正本に)
syft version
syft scan dir:/path/to/SourcePackages/checkouts \
  -o spdx-json=/tmp/checkouts-only.spdx.json -vv

jq '[.packages[] | .licenseDeclared
  | if . == null or . == "" or . == "NOASSERTION" then "missing_or_noassertion" else . end]
  | group_by(.) | map({key: .[0], count: length})' /tmp/checkouts-only.spdx.json
```

### 未検証チェックリスト (ADR 更新トリガー) `{@008-spm-sbom-license-and-copyright:s-adr}`

* [x] Cozy Brew `partial-1` 単体の `syft version` 記録付き histogram (2026-12-11、`syft` **1.57.2**)
* [x] `swift-syntax@602.0.0`: verbose の scan パス直下に checkout ディレクトリ **なし**
* [x] Syft バージョン A/B (**1.18.0 / 1.20.0 / 1.57.2**、2026-12-11): partial-1 **減少なし**、`licenseDeclared` 差分 **0**
* [x] `syft.extraArgs` / enrich (**2026-12-11**、**上流**): **31/34** のまま、バケツ2不変。`swift` cataloger は **採用不可**
* [ ] anchore/syft への fork 取り込み (fork **P3** — [upstream-pr/001](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/upstream-pr/001-notice-filesystem-enrichment.md))
* [x] **案 C** (`packageOverrides`) P8完了 — Cozy Brew `textual@0.5.0` ([test-results.md](../test-results.md) `Cozy Brew-packageOverrides-p807` / `p808`、npm **0.4.0**)
* [x] **fork** Notice enrichment — Cozy Brew 横断 (2026-12-12): **P1** License ([fork test-results §P1-5](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md#docs_mod_test-results-s-cozy-brew-p1-5))、**P2** Copyright (§ P2)、Acknowledgements × fork (§横断)
* [x] Acknowledgements **`tools.syftPath`** — [`syft-path.ts`](../../src/lib/syft-path.ts) (fork [ADR-001 決定 #11](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md#001-notice-filesystem-enrichment-s-h001))

### fork Notice filesystem enrichment (stein2nd/syft) `{@008-spm-sbom-license-and-copyright:s-h015}`

**2026-12-13時点:** 上流 anchore/syft と `syft.extraArgs` (`--enrich all` 等) ではバケツ2を埋められない前提は維持。**下流** [stein2nd/syft](https://github.com/stein2nd/syft) ブランチ [`s2j/notice-filesystem-enrichment`](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment) で **catalog 後** の filesystem 補完 (License **フェーズ1**、Copyright **フェーズ2**、**デフォルト OFF**) が実装済みです ([fork ADR-001](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md)、[status](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/status.md))。

| 項目 | 内容 |
| --- | --- |
| CLI (Acknowledgements が渡す) | `--notice-filesystem-enrichment`、Copyright は `--notice-filesystem-enrichment-copyright` (**両方** `syft.extraArgs`)。`copyright` は License 側 `enabled` が true のときのみ |
| 挿入タイミング | 全 catalog task 完了後、`CreateSBOM` 直前 (言語非依存、`checkouts/<name>/` ヒント等) |
| 補完対象 | 空 / `NOASSERTION` の `licenseDeclared`、誤帰属疑い。すでに有効 SPDX がある行は上書きしない |
| 複合 SPDX | `MIT AND LicenseRef-…` を enricher で **MIT 一語に潰さない** — Notice で単純表記が必要なら **案 C** |
| フラグ OFF 回帰 | SPDX 要約、tag-value のゴールデン ([fork ADR-001 決定 #8](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md#001-notice-filesystem-enrichment-s-h001)) |

| 層 | Acknowledgements の責務 |
| --- | --- |
| Syft バイナリ | **`tools.syftPath`** または PATH ([`syft-path.ts`](../../src/lib/syft-path.ts))。未設定時は **PATH = 多くの場合公式 Syft** |
| fork フラグ | **`syft.extraArgs`** のみ (プリセットに含めない) |
| SPDX 以降 | 従来どおりマージ・`prepareSpdxFile`・任意 Feluda。**`packageOverrides` は監査層** (Syft 先充足時 `patched 0` でも可 — [fork §横断](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md#docs_mod_test-results-s-h003)) |

**Cozy Brew 横断 (参考):** partial-1で `MIT` **5件**、`swift-concurrency-extras` 全バージョン **MIT** + `copyrightText`； Notice 表で `(unknown)` → **MIT** (+ Copyright)。`textual` は Syft 補完後 **MIT AND LicenseRef-…** (P8の override は patch 不要だった事例)。

手順・実測: [sbom-license-copyright-trace.md](../sbom-license-copyright-trace.md) § fork、[integration/s2j-acknowledgements.md](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md)。

### WordPress / Composer (fork P2-5) `{@008-spm-sbom-license-and-copyright:s-wordpress-composer-fork-p2-5}`

**主戦場:** ルート `composer.lock` 由来の `s2j/wp-help-tab` 等: LICENSE 実体は `vendor/<name>/` にあるのに、SPDX evidence が lock のみになりやすい問題 ([fork ADR-003](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md))。

| 層 | 方針 |
| --- | --- |
| **fork P2-5** | `enrichmentCheckoutDirs` に `vendor/<composer-name>`。両 Notice フラグ必須 |
| **Acknowledgements `scan.exclude`** | **`vendor/**` を exclude しない** (exclude 下では filesystem enrichment が LICENSE を読めない): [ADR-009](./009-wordpress-vendor-scan-exclude.md) |
| **案 C** | fork 未使用・公式 Syft のみ、または **ADR-009** 適用前の古い `ack.config` では **Copyright 残差** に `packageOverrides` |
| **案 F と併用** | Syft が `copyrightText` を載せた行は override `fill-unknown` で patched **0** でもよい (macOS と同型) |

検証手順: [fork integration § WordPress](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/integration/s2j-acknowledgements.md#s2j-acknowledgements-s-h002-wp)、[sbom-license-copyright-trace § WordPress](../sbom-license-copyright-trace.md#008-spm-sbom-license-and-copyright-trace-s-wp-composer)。

## 仮の決定方針 (S2J スタック、2026-12-13更新) `{@008-spm-sbom:s-s2j}`

本 ADR 全体は **提案 (ドラフト)** のままですが、**バケツ2** については fork 実装と [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 横断検証まで進んだため、S2J エコシステム内の **運用方針** をここに固定します。上流 anchore/syft への取り込み (fork P3) は未完了です。

| 層 | 方針 |
| --- | --- |
| **ドキュメント** | Ack: 本 ADR + [トレース](../sbom-license-copyright-trace.md)。fork: [ADR-001](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md)、[test-results](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md)。**上流 Syft 検証** は [上節](#008-spm-sbom-s-syft-cataloger) |
| **バケツ2 (ツリー + LICENSE)** | **自動補完:** fork + `tools.syftPath` + `syft.extraArgs` (両 Notice フラグ)。**WordPress** は [ADR-009](./009-wordpress-vendor-scan-exclude.md) で vendor 索引を確保。**監査・残差:** **案 C** (`packageOverrides`) |
| **バケツ3 (ツリーなし)** | **案 D** (スキャン絞り込み) + **案 C**。fork だけでは不足 |
| **Acknowledgements v1.x** | 製品行は `applyHostPackageLicense` のみ。プリセットは **公式 Syft 想定** (fork フラグなし)。`doctor` / `generate` は **`tools.syftPath` 実装済み** |
| **Syft (上流)** | Cozy Brew: バージョン A/B、`extraArgs` **効果なし** (2026-12-11)。Acknowledgements preset に `--enrich all` 等は **入れない** |
| **Syft (fork)** | ブランチ `s2j/notice-filesystem-enrichment` — P1/P2/横断 **実装・手動受け入れ済み** ([fork status §横断](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/status.md#docs_mod_status-cross))。**[Cozy Brew 本番](https://github.com/stein2nd/s2j-cozy-brew/blob/main/ack.config.json):** `tools.syftPath`: `../syft/bin/syft` + 両フラグを **`ack.config.json` 恒久** ([fork ADR-001 #12](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md#001-notice-filesystem-enrichment-s-h001)) |
| **Feluda** | 全面チューニングはしない (`pipeline.feluda` デフォルト維持)。Copyright 欠落の主レバーは **fork の copyright フラグ** → 足りない行のみ **案 C** |
| **未決 (ゲート外)** | anchore/syft への PR (fork P3)。全 SPM 依存の License/Copyright **100%** は非ゴール。ADR-008の「Accepted」化は別途 |

**ホストが公式 Syft のみ使う場合:** `tools.syftPath` / fork 用 `extraArgs` を載せず、バケツ2は **2026-12-11以前と同様** (案 C/D、トレース)。fork を試す最小手順は [トレース § fork](../sbom-license-copyright-trace.md#fork-notice-enrichment-stein2ndsyft)。

## 影響 `{@008-spm-sbom:s-h018}`

| 成果物 | 内容 |
| --- | --- |
| [pipeline.md](../pipeline.md) | `tools.syftPath`、fork `extraArgs` 例、SPDX 前処理・トレースリンク |
| [config-schema.md](../config-schema.md) | `tools.syftPath`、`pipeline.packageOverrides`、`syft.extraArgs` |
| [`syft-path.ts`](../../src/lib/syft-path.ts) | Syft 実行ファイル解決 (fork [ADR-001 #11](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md#001-notice-filesystem-enrichment-s-h001)) |
| [implementation.md](../implementation.md) | P4-01 (Syft 呼び出し)、P8 (`packageOverrides`) |
| [sbom-license-copyright-trace.md](../sbom-license-copyright-trace.md) | § fork、§ P8、§ WordPress Composer |
| [009-wordpress-vendor-scan-exclude.md](./009-wordpress-vendor-scan-exclude.md) | `wordpress` `scan.exclude` と fork **P2-5** の接続 |
| oss-notice | 入力 SPDX 契約が変わらない限り変更不要 |
| **fork (docs_mod)** | 挙動、CLI、受け入れは [ADR-001](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md)、[roadmap](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/implementation-roadmap.md)、[status](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/status.md) が正本 |

## 関連 `{@008-spm-sbom:s-h019}`

* [FOSSA: license scanners](https://fossa.com/blog/how-open-source-license-scanners-work/) (一般論)
* [anchore/syft](https://github.com/anchore/syft) (上流) / [stein2nd/syft `s2j/notice-filesystem-enrichment`](https://github.com/stein2nd/syft/tree/s2j/notice-filesystem-enrichment) (S2J fork)
* [Feluda SBOM ingest](https://feluda.readthedocs.io/en/stable/sbom/ingest/)
* Acknowledgements 記録: [test-results.md](../test-results.md) (2026-12-11上流検証、`packageOverrides` P8)
* fork 記録: [docs_mod/test-results.md](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md) (P1-5、P2、横断)
* ホスト: [Cozy Brew ack-sbom-license-trace](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md)、[本番 `ack.config.json`](https://github.com/stein2nd/s2j-cozy-brew/blob/main/ack.config.json)