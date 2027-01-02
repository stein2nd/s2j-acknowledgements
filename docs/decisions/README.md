# S2J Acknowledgements - 設計決定 (ADR)

仕様本文に散らばりやすい **決定事項** を短文で残します。議論の経緯はここに、手順の詳細は各専門仕様に委譲します。

| ID | タイトル | 状態 |
| --- | --- | --- |
| [001](./001-venv-and-init.md) | ホスト `./venv/` と `init` | 採用 (v1) |
| [002](./002-canonical-sources.md) | 仕様正本マトリックス | 採用 |
| [003](./003-spdx-merge-and-syft.md) | SPDX マージと Syft 入力 | 採用 (v1) |
| [004](./004-ios-app-preset.md) | 独立 preset `ios-app` の追加 | 採用 (実装済み) |
| [006](./006-onot-yaml-sync.md) | `onot.yaml.example` 正本と oss-notice 同期 (ADR-006フェーズ C) | 採用 |
| [007](./007-notice-product-name-resolution.md) | Notice 製品名の宣言的解決 (`noticeProductNameRef`) | 採用 (**v0.3.0** 実装済み) |
| [008](./008-spm-sbom-license-and-copyright.md) | SPM / SBOM の `licenseDeclared`、`copyrightText` と Notice 表 (案 C `packageOverrides` 採用) | **採用** (P8コード済み、[トレース](../sbom-license-copyright-trace.md)) |
| [008 補足](./008-package-overrides-schema.md) | `pipeline.packageOverrides` の schema | **採用** |
| [009](./009-wordpress-vendor-scan-exclude.md) | WordPress `scan.exclude` と Composer Copyright (fork P2-5) | **採用** (プリセット defaults) |
| [010](./010-notice-runtime-payload.md) | Notice `.notice.json` 配布、`noticeLocale` 廃止 (oss-notice **ADR-008** 追随) | **採用** (D2) |

新規決定は連番で追加し、[specs.md](../specs.md) の正本表からリンクします。
