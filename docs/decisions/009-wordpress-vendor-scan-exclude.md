# S2J Acknowledgements — ADR-009: WordPress `scan.exclude` と Composer Copyright (fork P2-5)

**状態:** 採用 (**`wordpress` プリセット defaults 反映**)  
**日付:** 2026-12-25  
**関連:** [pipeline.md](../pipeline.md) § WordPress / Composer P2-5、[presets.md](../presets.md)、[stein2nd/syft ADR-003 §Syft exclude](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md#003-composer-vendor-license-copyright-s-syft-exclude)、[ADR-003](./003-spdx-merge-and-syft.md)

## 状況 `{@009-wordpress-vendor-scan-exclude:s-h001}`

stein2nd/syft **P2-5** 以降、Composer パッケージは `vendor/<name>/LICENSE` から `copyrightText` を補完し得ます。ただし Syft の `--exclude` で `vendor/**` を外すと **vendor 配下が索引されず** enrichment も失敗します ([fork ADR-003 §Syft exclude](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md#003-composer-vendor-license-copyright-s-syft-exclude))。

従来の `wordpress` プリセットは、次の組み合わせでした。

| 設定 | 効果 |
| --- | --- |
| `scanPaths: [".", "vendor"]` | ルート **partial-0** と `vendor/` **partial-1** をマージ ([ADR-003](./003-spdx-merge-and-syft.md)) |
| `scan.exclude` に `**/vendor/**` | **各** `syft scan` に `--exclude ./vendor/**` 相当 → **partial-0** で lock 由来行 (例: `s2j/wp-help-tab`) が **Copyright 空のまま** |
| partial-1 | PHPUnit nested `composer.lock` 行 (例: `doctrine/instantiator`) は Copyright 付きになりやすい **非対称** |

## 検討した案 `{@009-wordpress-vendor-scan-exclude:s-h002}`

`scan.exclude` は **全 scan 対象で共有** (per-target exclude は v1では schema なし)。

| 案 | 内容 | メリット | デメリット |
| --- | --- | --- | --- |
| **A** | `scan.exclude` から **`vendor/**` を削除** (他 exclude は維持・拡張) | fork **P2-5** が **partial-0** の lock 行に届く。**プリセット alone** で E2E 改善 | **partial-0** が vendor も読むため **Syft 時間増**。`[".", "vendor"]` では vendor を **二重スキャン** |
| **B** | `scanPaths: ["."]` のみ (案 A + 2本目廃止) | 単純・二重スキャン解消。実測1本で `s2j/wp-help-tab` Copyright 付与 | nested lock 専用行の挙動は **1本 scan に集約** (要ホスト検証)。ドキュメントの「vendor 正本」叙述の更新 |
| **C** | マージ時に `copyrightText` 等が充実した行を **優先** (`mergeSpdxDocuments` 拡張) | 現行 exclude を維持したまま理論上は可能 | **実装コスト**。exclude 下では **partial-0** 自体が LICENSE を読めないため **単独では不十分** |
| **D** | Syft cataloger で `installed.json` の `install-path` を Location に (fork C) | **partial-1** だけでルート直依存を救済 | fork / upstream 待ち。Acknowledgements 単独では閉じない |
| **E** | 現状維持 + `packageOverrides` のみ | 変更なし | fork **P2-5** の利益が Notice に載らない |

### マージ (`name@version` 後勝ち) `{@009-wordpress-vendor-scan-exclude:s-name-version}`

実装は [spdx-merge.ts](../../src/application/spdx-merge.ts): **入力順の後勝ち** (**partial-1** が **partial-0** を上書き)。

**案 A 採用後の実測 (Inquiry Destination、2026-12-25):** **partial-0** (ルート、`vendor/**` exclude **なし**) + **partial-1** (`vendor/`)、マージ後:

| パッケージ | マージ後 `copyrightText` |
| --- | --- |
| `s2j/wp-help-tab` | `Copyright (C) 2026  Koutarou ISHIKAWA` (**partial-0** のみに載る行) |
| `doctrine/instantiator` | `Copyright (c) 2014 Doctrine Project` (両 partial にあり **partial-1** 勝ち: 従来どおり) |

ルート lock **のみ** の依存は **partial-0** 側の enrichment がマージ後も残ります。両方に載る行は **partial-1** 優先で **回帰なし** です。

## 決定 `{@009-wordpress-vendor-scan-exclude:s-h004}`

1. **v1採用 (フェーズ1) — 案 A:** `presets/wordpress/defaults.json` の `scan.exclude` から **`**/vendor/**` を削除** する。
2. **併せて exclude 追加 (配布・開発ノイズ):** `**/.github/**`、`**/tests/**`、`**/build/oss-notice/**` をプリセットデフォルトに含める (CI Action 等を Syft 索引から外す。`pipeline.noticeDenylist` は macOS より WordPress ではデフォルトではないので **先に exclude**)。
3. **`scanPaths`:** v1では **`[".", "vendor"]` を維持** ([presets.md](../presets.md) の「vendor 正本」叙述と、nested lock 行の実績)。二重スキャンのコストは許容し、案 B は **フェーズ2 (任意)** とする。
4. **fork 利用:** Composer Copyright 補完は引き続き **`tools.syftPath` + 両 Notice フラグ**が前提 ([ADR-008](./008-spm-sbom-license-and-copyright.md))。
5. **ホスト既存 `ack.config.json`:** `init` 済みホストは **手動で `scan.exclude` を更新** するか `init` 再実行で defaults を取り込む (`vendor/**` 行を削除)。

### フェーズ2 (任意・未着手) `{@009-wordpress-vendor-scan-exclude:s-h005}`

* `scanPaths: ["."]` のみへの簡略化 (Syft の1回化)。採用前に代表ホストでパッケージ数、Copyright 列、所要時間を [test-results.md](../test-results.md) に記録する。
* マージ **品質** 改善 (案 C): 同一 `name@version` で `copyrightText` / `licenseDeclared` がより充実した行を残す。後勝ち固定を緩める場合は [ADR-003](./003-spdx-merge-and-syft.md) を改訂。

## 影響 `{@009-wordpress-vendor-scan-exclude:s-h006}`

* [presets/wordpress/defaults.json](../../presets/wordpress/defaults.json)
* [presets.md](../presets.md) § スキャン、[config-schema.md](../config-schema.md) § WordPress 例
* [pipeline.md](../pipeline.md) § WordPress / Composer P2-5
* [examples/wordpress-plugin/README.md](../../examples/wordpress-plugin/README.md)
* [ADR-003](./003-spdx-merge-and-syft.md) 決定 #8、[ADR-008](./008-spm-sbom-license-and-copyright.md) § WordPress / Composer、[008-package-overrides-schema](./008-package-overrides-schema.md)、[issue-package-overrides-adr-008.md](../issue-package-overrides-adr-008.md)、[sbom-license-copyright-trace.md](../sbom-license-copyright-trace.md) § WordPress、[specs.md](../specs.md) 正本表

## 受け入れ `{@009-wordpress-vendor-scan-exclude:s-h007}`

* fork **P2-5** ビルド済み `syft` + 更新後 `ack.config.json` で [S2J Inquiry Destination](https://github.com/stein2nd/s2j-inquiry-destination) (または同等) の `generate --keep-intermediate`。
* マージ SBOM の `s2j/wp-help-tab.copyrightText` が非空。
* `ACKNOWLEDGEMENTS.md` の `s2j/wp-help-tab` Copyright 列に著者行。