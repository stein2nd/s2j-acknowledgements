# S2J Acknowledgements - 設計決定 ADR-004: 独立 preset `ios-app` の追加

**状態:** 採用 (Issue #1方針1: 独立 `ios-app` preset に合意)  
**日付:** 2026-12-06  
**Issue:** [提案: preset に ios-app / android-app を追加し、Xcode / Gradle ホストの Acknowledgements 生成を正規化する](https://github.com/stein2nd/s2j-acknowledgements/issues/1)

## 状況 `{@004-ios-app-preset:s-h001}`

Xcode iOS ホスト (例: [S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard)) で `macos-app` preset を使うと、スキーマ外フィールドや DerivedData の `Release-*` 接尾辞差により `generate` が失敗しやすいです。ホストリポジトリのスクリプト (例: `scripts/ack-generate-ios.sh` が Release ビルド後に `ACK_APP` を渡す) で補完しています。

## 決定 `{@004-ios-app-preset:s-h002}`

1. **`ios-app` を第4プリセットとして追加** する (`macos-app` のエイリアスにしない)。
2. **スキャン、Notice パイプラインは `macos-app` と同一コードパス** を使う。差分は同梱 `defaults.json` とターゲット解決 (configuration / `-sdk` / ドキュメント) に限定する。
3. **`xcode.sdk` を JSON Schema の `xcode` 上の optional フィールドとして追加** する (`additionalProperties: false` は維持)。**実行時に `-sdk` を付けるのは `preset: ios-app` のときだけ**。`macos-app` で `sdk` が書かれていても検証は通るが **無視** し、`doctor` は WARN する。`presets/ios-app/defaults.json` にはデフォルトで `"sdk": "iphonesimulator"` を入れ、`macos-app` の defaults には **キー自体を置かない**。
4. **`xcode.destination` は v1では schema に載せない**。不足時はホストが `ACK_APP` / `xcode.appPath` を使う (将来候補)。
5. **`android-app` は本 ADR の範囲外** とし、[status.md](../status.md) の Backlog に記載する。

## 理由 `{@004-ios-app-preset:s-h003}`

* preset 名がホストの **意図 (iOS)** を表すと、README、`doctor`、Issue 議論の手戻りが減る ([S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard) フィードバック)。
* `xcode-app` 一般化は schema とドキュメントの抽象度が上がり、v1ホスト2種 (macOS / iOS) の実績がそろうまで早い。
* パイプライン二重実装を避け、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 回帰リスクを抑える。

## 結果 `{@004-ios-app-preset:s-h004}`

* `init --preset ios-app` が可能になる (実装後)。
* 実装手順の正本: [ios-app-preset.md](../ios-app-preset.md)。ユーザー向け要約: [presets.md](../presets.md) の `ios-app` 節。

## 却下した案 `{@004-ios-app-preset:s-h005}`

| 案 | 却下理由 |
| --- | --- |
| `macos-app` のみ拡張 (DerivedData を全部探す) | preset 名が iOS を示さず、ドキュメントとホスト設定があいまいなまま |
| `xcode-app` 単一 preset + `platform` | 同じくホストの可読性より抽象化が先行 |
| schema にない `sdk` を許容 (`additionalProperties: true`) | タイポ検知が弱く、[S2J Package Dashboard](https://github.com/stein2nd/s2j-package-dashboard) ですでに事故った |