# S2J Acknowledgements - Issue: Notice 製品名の宣言的解決 (`noticeProductNameRef`)

**状態:** 実装・実ホスト受け入れ完了 (2026-12-10) — [implementation.md](./implementation.md) P7、[test-results.md](./test-results.md)  
**ADR:** [decisions/007-notice-product-name-resolution.md](./decisions/007-notice-product-name-resolution.md)

## 背景 `{@issue-notice-product-name-resolution:s-h001}`

`macos-app` ホストで `pipeline.engine` のみ、`xcode` / `noticeProductName` 未設定のとき、見出しが `onot.yaml` の `company.organization` になりえます ([ADR-007](./decisions/007-notice-product-name-resolution.md) 症状マトリックス)。[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) では Display Name とそろえるため **`pipeline.noticeProductName`** または **`noticeProductNameRef`** を使います。

## 受け入れ条件 (実装) `{@issue-notice-product-name-resolution:s-h002}`

[implementation.md](./implementation.md) フェーズ7 (P7) を正本とします (**v0.3.0** で充足):

* [x] `schema/ack.config.schema.json` に `noticeProductNameRef` (`wordpress` / `dir` 拒否)
* [x] `resolveNoticeDocumentName(config, { hostRoot })` 統合方式
* [x] XcodeGen / plist fixture テスト、WARN 表、`doctor` / `generate` 表示
* [x] oss-notice 側変更は必須としない
* [x] 実ホスト (Cozy Brew) で Ref 試行 → [test-results.md](./test-results.md) 2026-12-10 (`Cozy Brew-notice-ref`)

## 移行 (Cozy Brew) `{@issue-notice-product-name-resolution:s-cozy-brew}`

* ~~短期: `pipeline.noticeProductName` リテラル~~ — 任意 (Ref と併用時はリテラル優先)
* **採用済み (中期):** `noticeProductNameRef: { "from": "xcodegen-display-name" }` + `xcode.productName` 維持 — Acknowledgements **v0.3.1** 実ホストで確認