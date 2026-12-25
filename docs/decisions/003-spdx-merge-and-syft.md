# S2J Acknowledgements - 設計決定 ADR-003: SPDX マージと Syft 入力

## 状況 `{@003-spdx-merge-and-syft:s-h001}`

`macos-app` の SPM マージと、`wordpress` の複数 `scanPaths` の関係が文書上あいまいだった。

## 決定 `{@003-spdx-merge-and-syft:s-h002}`

1. **マージ条件**: 解決後の Syft 対象が **2つ以上** のとき、各 SPDX JSON を生成し **1つにマージ**してから Feluda / onot に渡す (`xcode.merge` は macOS 向けの「何をスキャンするか」の定義)。
2. **マージキー**: パッケージ重複は `name@version` で一意化 ([pipeline.md](../pipeline.md))。
3. **`scan.exclude`**: 正本は [pipeline.md](../pipeline.md)。各パターンを Syft の `--exclude` に **1パターン1フラグ** で渡す。
4. **`scanPaths` 正規化**: ホストルート相対で解決し、`.` と `./` は同義。
5. **`composer.lock` 単体スキャン**: v1 **非対象**。必要なら `vendor/` スキャンか v1.1で検証後に追加。
6. **最終成果物**: onot が `{workDir}/onot-notice/` に出力した `.md` を `output` に **そのままコピー** (v1ではリネーム・加工なし。onot v1.2.x の `-o` はディレクトリ)。
7. **`.app` 製品行**: マージ後 SPDX の `{SCAN:app}` を製品名にリネームしてからパス型 `packages[]` を除去する (詳細は [pipeline.md](../pipeline.md) § SPDX 前処理)。ホスト License 補完と onot Components の製品行を維持する。
8. **`wordpress` と fork P2-5:** マージの **後勝ち** 規則は不変。Composer Copyright 補完には **ルート partial スキャンで `vendor/` を Syft に索引させる** 必要があるため、`scan.exclude` から `vendor/**` を外す: [ADR-009](./009-wordpress-vendor-scan-exclude.md) ([ADR-008 § WordPress / Composer](./008-spm-sbom-license-and-copyright.md#008-spm-sbom-license-and-copyright-s-wp-composer))。

## 影響 `{@003-spdx-merge-and-syft:s-h003}`

* [pipeline.md](../pipeline.md)、[presets.md](../presets.md)、[config-schema.md](../config-schema.md)
