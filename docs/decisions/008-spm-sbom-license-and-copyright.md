# S2J Acknowledgements - 設計決定 ADR-008: SPM 依存の SPDX ライセンス・著作権 (提案)

**状態:** 提案 (ドラフト)  
**日付:** 2026-12-10  
**スコープ:** macOS / iOS ホストで Syft が SPM `checkouts` をスキャンしたときの SPDX `packages[]` と、oss-notice Notice 表の **License / Copyright** 列。製品名・見出しは [ADR-007](./007-notice-product-name-resolution.md) (本 ADR の対象外)。

**手順:** [sbom-license-copyright-trace.md](../sbom-license-copyright-trace.md)

## 状況 `{@008-spm-sbom:s-h001}`

| 観察 (例: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew)) | 現行パイプライン |
| --- | --- |
| 直接依存の一部は SPDX ID 表示 | Syft → `licenseDeclared` が有効な行 |
| 多くの SPM 行が Notice 上 **`(unknown)`** | `licenseDeclared` 空 / `NOASSERTION` |
| **Copyright** 列はほぼ空 | `copyrightText` 等が SBOM にない |
| ホストアプリケーション行だけ License が埋まる | `applyHostPackageLicense` ([pipeline.md](../pipeline.md) § SPDX 前処理6) |

v1は **Syft + 任意 Feluda + oss-notice** を正本とし、ScanCode 併用は採用していません ([ADR-003](./003-spdx-merge-and-syft.md))。

### 症状の切り分け (要約) `{@008-spm-sbom-license-and-copyright:s-h002}`

```text
upstream LICENSE ファイル
        ↓ Syft catalogers (dir: checkout / .app)
SPDX packages[].licenseDeclared / copyrightText
        ↓ prepareSpdxFile (匿名化、denylist、ホスト license、**packageOverrides**)
        ↓ Feluda (license 補完、in-place)
        ↓ oss-notice generate
ACKNOWLEDGEMENTS.md Components 表
```

「unknown」は **oss-notice の独自推測** ではなく、多くは **入力 SPDX に SPDX ID がない** ことの反映です。

## 問題定義 `{@008-spm-sbom:s-h003}`

1. **ライセンス:** 配布物に含まれるサードパーティコンポーネントについて、Compliance 上は SPDX ID またはライセンス全文への道筋が欲しい。`(unknown)` のままが許容かはホストの法務判断。
2. **著作権:** Notice 表の Copyright 列を **自動で埋める** 期待と、SPDX / Syft の実データにギャップがある。
3. **スコープ:** Ack の責務は **SBOM 生成オーケストレーション** であり、全依存の法務上の正確性を保証しない ([domain.md](../domain.md) 非責務)。

## 非ゴール (v1 / 本 ADR ドラフト) `{@008-spm-sbom:s-v1-adr}`

* デフォルトで ScanCode / Trivy を Ack パイプラインに **必須** で組み込む
* Git 作者メールを Copyright として自動採用
* 全 SPM 依存の Copyright を Feluda なしで100% 埋める

## 選択肢 (未決定) `{@008-spm-sbom:s-h005}`

| ID | 案 | メリット | デメリット |
| --- | --- | --- | --- |
| A | **現状維持** + トレース手順・ホスト手動 | 変更なし | unknown は残る |
| B | **Feluda** チューニング / バージョン追従 | 既存フック | copyright は対象外の可能性 |
| C | **`ack.config` オーバーライド** `pipeline.packageOverrides[]` (**採用**、[issue](../issue-package-overrides-adr-008.md)) | 確実、監査可能 | 運用、schema 追加 |
| D | **スキャン範囲の絞り込み** (Shipping 以外の checkout 除外) | 表のノイズ減 | 設定、Xcode 知識がいる |
| E | **姉妹ツール** 出力の SPDX マージ (将来) | 精度向上 | 二重メンテナンス・正本分割 |

### 案 C: 設定形 (採用、P8) `{@008-spm-sbom:s-c-p8}`

振る舞い正本: [issue-package-overrides-adr-008.md](../issue-package-overrides-adr-008.md)。JSON Schema: [008-package-overrides-schema.md](./008-package-overrides-schema.md)、同梱 `schema/ack.config.schema.json`。

| 設定 | SPDX フィールド | v1 |
| --- | --- | --- |
| `match.name` + `match.version` (必須) | 照合: `packages[].name` / `versionInfo` | マージキー `name@version` と整合 |
| `license` | `licenseDeclared` | `mode` デフォルト `fill-unknown` |
| `copyright` | `copyrightText` | 空判定は license と同じ三値 (別ヘルパー) |
| `mode`: `fill-unknown` \| `force` | 書き換え条件 | Feluda **前** に `prepareSpdxFile` 内で適用 |

**調査 (2026-12-10済):** Cozy Brew で [トレース](../sbom-license-copyright-trace.md) **3件** 実施 ([test-results.md](../test-results.md) `Cozy Brew-sbom-trace`、ホスト [記録](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md#cozy-brew-3件トレース-2026-12-10))。`swift-syntax@602.0.0` は Feluda 不変、Syft `NOASSERTION` 寄り。`s2j-source-list` は SPDX ID 成功、Copyright 空は `copyrightText` 欠落。ホスト行は `applyHostPackageLicense` で期待どおり。**次 (2026-12-11時点):** Syft バージョン A/B、`extraArgs` まで実施 — バケツ2は **改善なし**。**案 C** (`packageOverrides`)、**案 D** (`Package.resolved` 由来ノイズ)。

## Syft バージョンと cataloger (検証メモ) `{@008-spm-sbom:s-syft-cataloger}`

Cozy Brew 実測ではマージ SPDX **24件中20件が `licenseDeclared` 欠落 / `NOASSERTION`** でした ([test-results.md](../test-results.md))。Feluda が典型 unknown を埋めないため、**SPDX に載る前段 (Syft の dir スキャンと cataloger)** を v1.y の **第一候補** とします。ScanCode 併用は [非ゴール](#008-spm-sbom-s-non-goals) のままです。

### Ack が Syft に渡しているもの (v1) `{@008-spm-sbom-license-and-copyright:s-ack-syft-v1}`

* `swift-syntax@602.0.0` のように **checkouts 直下にソースツリーがない** 行は、cataloger 改善だけでは不足しうる ([案 D](#008-spm-sbom-s-options) スキャン対象、[トレース](../sbom-license-copyright-trace.md) §5)。
* **同一パッケージで checkout に LICENSE があるのに SBOM が `NOASSERTION`** のときは cataloger / Syft バージョンの疑いが強い (`s2j-source-list` は反例で成功)。

| 項目 | 内容 |
| --- | --- |
| 入力 | `macos-app` では多くの場合 **2対象**: `dir:{Release/*.app}` と `dir:{SourcePackages/checkouts}` ([pipeline.md](../pipeline.md)、[ADR-003](./003-spdx-merge-and-syft.md)) |
| CLI 形 | `syft scan dir:{path} -o spdx-json={out} -q` + `scan.exclude` 各 `--exclude` + `syft.extraArgs` ([`syft.ts`](../../src/application/syft.ts)) |
| cataloger | **Ack は指定しない**。Syft の directory デフォルトセット (`--override-default-catalogers` / `--select-catalogers` 未使用) |
| ライセンス | Syft が SPDX に書く `licenseDeclared` / `copyrightText` が oss-notice 入力の上限 |

### `NOASSERTION` の切り分け (3バケツ) `{@008-spm-sbom-license-and-copyright:s-noassertion}`

partial 帰属、1パッケージ trace のあと、**どの行にどのレバーを当てるか** を分ける表です。Syft バージョン A/B は **バケツ2** の効果測定であり、「checkouts に集中」そのもの (バケツ1) の再確認ではありません。

| バケツ | 観察 | 例 (Cozy Brew) | 優先レバー |
| --- | --- | --- | --- |
| **1. 帰属済み** | `NOASSERTION` は **partial-1 (checkouts)** に集中。`.app` 側は件数が少ない | partial-0: 2/2、partial-1: 31/34 ([`Cozy Brew-sbom-cataloger`](../test-results.md)) | **以降の実験は partial-1 / マージ前 JSON を正本** にする (手順の1は完了) |
| **2. ツリーあり・改善対象** | `SourcePackages/checkouts/{name}` に **ソースがあり**、upstream に LICENSE があるのに SBOM が `NOASSERTION` | partial-1 **9行** (実ディレクトリ6)。SPDX 化 **3** (`s2j-*`、GitHub checkout)。**6行**は MIT 等 LICENSE ありで `NOASSERTION` (`textual`、`swift-concurrency-extras` 等) | バージョン A/B、**extraArgs とも効果なし** (2026-12-11)。**案 C** |
| **3. ツリーなし** | checkouts 直下に **リポディレクトリがない** (purl / lock、埋め込みメタ由来) | partial-1 **25行** (`swift-syntax` 等) | バージョン A/B **変化なし** (2026-12-11)。[案 D](#008-spm-sbom-s-options)、[案 C](#008-spm-sbom-s-options) |

**Copyright 列** は、バケツにかかわらず `copyrightText` 欠落が多く、License を直しても空のままになりえます ([`s2j-source-list`](../test-results.md))。**案 C** は、License 残差と Copyright を別評価します。

### バージョンの固定 (現状と方針) `{@008-spm-sbom-license-and-copyright:s-h010}`

| 層 | 現状 | 方針 (本 ADR ドラフト) |
| --- | --- | --- |
| [`config/recommended-tools.json`](../../config/recommended-tools.json) | `syft`: `>=1.18.0` | **下限** のみ。`doctor` が semver 比較で WARN ([cli.md](../cli.md)) |
| リポジトリ内の実測 | [E2E](../test-results.md) **v1.57.1**、Cozy Brew cataloger 検証 **v1.57.2** (2026-12-11) | 新規 trace では **`syft version` を `test-results.md` に併記** ([`Cozy Brew-sbom-cataloger`](../test-results.md)) |
| Ack コード | Syft バイナリを同梱しない | v1.y で `recommended-tools.json` のレンジ狭化は **検証マトリックス更新とセット** (単独変更しない) |

**検証済みスナップショット (追記用テンプレート):**

| 日付 | ホスト | `syft version` | 対象 | `packages[]` 件数 | `NOASSERTION` 系 | メモ |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-11 | Cozy Brew v1.2.0 | 1.57.2 | partial-0 (.app) | 2 | 2 | `ack:trace-sbom:partials`。ホストバンドル由来で件数は少ない |
| 2026-12-11 | Cozy Brew v1.2.0 | 1.57.2 | partial-1 (checkouts) | 34 | 31 | NOASSERTION 集中。論点は SPM checkout スキャン ([test-results](../test-results.md) `Cozy Brew-sbom-cataloger`) |
| 2026-12-11 | Cozy Brew v1.2.0 | 1.57.2 | マージ SBOM (+ Feluda) | 24 | 20 | `GPL-3.0-or-later` 4。2026-12-10の3件トレースと整合 |

### Syft バージョン A/B ([Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 2026-12-11) `{@008-spm-sbom-license-and-copyright:s-h011}`

手順 **4–5**。パッチ差 (v1.57.1↔ v1.57.2) ではなく、[v1.20.0](https://github.com/anchore/syft/releases/tag/v1.20.0) など **license / SPDX 修正があるバージョン** を含めて比較 ([`Cozy Brew-sbom-syft-ab`](../test-results.md)、ホスト `ack:syft-ab-checkouts`)。

| `syft version` | 選定理由 | partial-1件数 | `NOASSERTION` 系 | バケツ2 (ツリー + LICENSE なのに `NOASSERTION`) |
| --- | --- | ---: | ---: | --- |
| **1.18.0** | [`recommended-tools`](../../config/recommended-tools.json) 下限付近 | 34 | 31 | 5種6行、全バージョン同一 |
| **1.20.0** | license file / SPDX 修正リリース | 34 | 31 | 同上 |
| **1.57.2** | 実運用 (Homebrew) | 34 | 31 | 同上 |

**結論:** 全 `name@version` の `licenseDeclared` **差分0**。本ホストでは **Syft バージョン上げでは `NOASSERTION` は減らない** ([`extraArgs` 実験](#008-spm-sbom-license-and-copyrights-extraargs) も同様)。

### `syft.extraArgs` / cataloger 実験 ([Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 2026-12-11) `{@008-spm-sbom-license-and-copyright:s-h012}`

手順 **3**。**syft1.57.2**、`dir:checkouts` + Ack と同じ `scan.exclude` ([`Cozy Brew-sbom-extraargs`](../test-results.md)、`ack:syft-extraargs-experiments`)。

| 実験 (`syft.extraArgs` 等) | partial-1 `NOASSERTION` (34件中) | baseline 差分 | 備考 |
| --- | ---: | ---: | --- |
| なし (baseline) | **31** | — | |
| `+file-content-cataloger` / `+binary-classifier` / `override-directory` / `--enrich all` / `SYFT_LICENSE_CONTENT=all` | 31 | 0 | バケツ2 **6行**不変 |
| Ack 経路 `["--enrich","all"]` + `generate --keep-intermediate` | 31 | 0 | verbose に `--enrich all` 付与を確認 |
| `--select-catalogers swift` | 31 (packages **31件**) | 3GPL 脱落 | **`s2j-*` の SPDX ID が落ちる → preset 採用不可** |

単体 `dir:{checkout}/textual` 等でも **MIT LICENSE 直下あり・当該行は `NOASSERTION` のまま**。`s2j-source-list` 単体は `GPL-3.0-or-later` を再現。

**結論:** 本ホストでは **cataloger / enrich デフォルト追加はしない**。残りは **案 C** (MIT 等の監査確定)、**案 D** (バケツ3、`Package.resolved` 由来25行の整理)。

### cataloger / Syft バージョンの検証手順 (ホスト) `{@008-spm-sbom-license-and-copyright:s-cataloger-syft}`

Ack の自動化は v1にありません。**手動で SPDX を比較** し、結果を本節または [test-results.md](../test-results.md) に残します。

1. **部分 SPDX で帰属**: `generate --keep-intermediate` (Cozy Brew: `ack:generate:intermediate`) で `sbom.partial-0.spdx.json` (.app) と `sbom.partial-1.spdx.json` (checkouts) を保存。集計は Cozy Brew `ack:trace-sbom:partials` ([ホスト記録](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md))。`NOASSERTION` が **checkouts 側に集中** していれば app cataloger ではなく SPM パスが論点 (2026-12-11に実測)。
2. **Ack と同じコマンドの再現**: `generate --verbose` の `syft scan dir:…` 行をコピーし、出力先だけ変えて再実行。
3. **cataloger の実験 (上級)**: Syft の `--select-catalogers` / `--enrich` は **`syft.extraArgs` 経由** ([config-schema.md](../config-schema.md))。Cozy Brew 実測 → [extraArgs 結果](#008-spm-sbom-license-and-copyrights-extraargs)。効果がある場合のみ **マージ前 JSON** で確認してから preset に入れる。
4. **バージョンの A/B**: 同一 `dir:{checkouts}` で Syft **旧バージョン / 新バージョン** を切り替え。リリースノートで license 修正があるバージョンを選ぶ (Cozy Brew: **1.18.0 / 1.20.0 / 1.57.2** → [結果](#008-spm-sbom-license-and-copyrights-syft-ab))。3で減らない **ツリーあり** 行を中心に histogram を比較。
5. **Syft リリースノート**: [anchore/syft releases](https://github.com/anchore/syft/releases) で Swift / SPM / license cataloger 関連を確認し、上記 A/B の候補バージョンを選ぶ。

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
* [x] `syft.extraArgs` / enrich (**2026-12-11**): **31/34** のまま、バケツ2不変。`swift` cataloger は **採用不可** → **案 C/D**
* [x] **案 C** (`packageOverrides`) P8完了 — Cozy Brew `textual@0.5.0` ([test-results.md](../test-results.md) `Cozy Brew-packageOverrides-p807` / `p808`、npm **0.4.0**)

## 仮の決定方針 (採用前の作業メモ) `{@008-spm-sbom:s-h015}`

| 層 | 方針案 |
| --- | --- |
| **ドキュメント** | 本 ADR + トレース手順を正本。**Syft バージョンと cataloger 検証** は [上節](#008-spm-sbom-s-syft-verify) に蓄積 |
| **Ack v1.x** | ホスト license 補完は製品行のみ継続。依存 unknown は **トレース → Syft 検証メモ** ([test-results.md](../test-results.md)) |
| **Syft (先行)** | Cozy Brew でバージョン A/B、**extraArgs とも効果なし** (2026-12-11)。Feluda 全面投入はしない |
| **v1.y** | **案 C** 実装済み (未リリース tag)。**案 D** は独立検討 |

## 影響 `{@008-spm-sbom:s-h016}`

* [pipeline.md](../pipeline.md): SPDX 前処理の説明にトレース文書へのリンク追加可
* [config-schema.md](../config-schema.md): `pipeline.packageOverrides` 反映済み
* [implementation.md](../implementation.md): フェーズ8 (P8)
* oss-notice: 入力 SPDX 契約が変わらない限り変更不要

## 関連 `{@008-spm-sbom:s-h017}`

* [FOSSA: license scanners](https://fossa.com/blog/how-open-source-license-scanners-work/) (一般論)
* [Syft](https://github.com/anchore/syft) / [Feluda SBOM ingest](https://feluda.readthedocs.io/en/stable/sbom/ingest/)
* ホスト記録: [test-results.md](../test-results.md) (`Cozy Brew-sbom-extraargs` 含む2026-12-11)、[Cozy Brew 手順・表](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md)