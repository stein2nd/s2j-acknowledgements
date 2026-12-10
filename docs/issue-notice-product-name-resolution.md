# S2J Acknowledgements - Issue: Notice 製品名の宣言的解決 (`noticeProductNameRef`)

**状態:** 実装完了 (2026-12-10) — [implementation.md](./implementation.md) P7  
**ADR:** [decisions/007-notice-product-name-resolution.md](./decisions/007-notice-product-name-resolution.md)

## 背景

`macos-app` ホストで `pipeline.engine` のみ、`xcode` / `noticeProductName` 未設定のとき、見出しが `onot.yaml` の `company.organization` になりえます ([ADR-007](./decisions/007-notice-product-name-resolution.md) 症状マトリックス)。[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) では Display Name とそろえるため **`pipeline.noticeProductName`** または **`noticeProductNameRef`** を使います。

## 受け入れ条件 (実装)

[implementation.md](./implementation.md) フェーズ7 (P7) を正本とします。要約:

* `schema/ack.config.schema.json` に `noticeProductNameRef` (`wordpress` / `dir` 拒否)
* `resolveNoticeDocumentName(config, { hostRoot })` 統合方式
* XcodeGen / plist fixture テスト、WARN 表、doctor 表示
* oss-notice 側変更は必須としない

## 移行 (Cozy Brew)

* 短期: `pipeline.noticeProductName`: 正式表示名
* 中期: `noticeProductNameRef: { "from": "xcodegen-display-name" }` + `xcode.productName` 維持