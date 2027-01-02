# S2J Cozy Brew — Acknowledgements 例

ホストリポジトリにコピーする `ack.config.json` のドラフトです。プロジェクト名、Scheme は実リポジトリに合わせて調整してください。

1. `npm install -D @s2j/acknowledgements`
2. 本 `ack.config.json` をリポジトリルートに
3. `npm run ack:init` (または `s2j-acknowledgements init --preset macos-app`)
4. Release ビルド後 `npm run ack:generate` (`--config ack.config.json`)
5. 生成された **`{outputStem}.notice.json`** ([ADR-010](../../docs/decisions/010-notice-runtime-payload.md)) と移行期の `ACKNOWLEDGEMENTS.md` をアプリケーションに同梱 (About / 謝辞 UI は表示時 l10n — [@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md))

### スキャン除外、Notice denylist、Feluda

`macos-app` デフォルト (本 `ack.config.json`) では次を含みます ([pipeline.md](../../docs/pipeline.md)、[presets.md](../../docs/presets.md))。

* `scan.exclude`: `**/.github/**` 等 (Syft)
* `pipeline.noticeDenylist`: CI Action 名など配布物に含めない SPDX 行
* `pipeline.feluda: true`: マージ後 SBOM のライセンス補完

Feluda は [install.md](../../docs/install.md) のとおり PATH に用意し、`doctor` で Feluda 行が OK であることを確認してから `generate` します。Feluda だけに頼らず、除外と denylist も併用します。

`ack.config.feluda.example.json` は本例と同型の参考です。

### SPM 依存の License 補完 (Syft fork / `packageOverrides`)

公式 Syft だけでは checkout の `licenseDeclared` が `NOASSERTION` のまま残る行があります。**先に** [stein2nd/syft](https://github.com/stein2nd/syft) fork `s2j/notice-filesystem-enrichment` を **`tools.syftPath` + `syft.extraArgs`** で試すか ([sbom-license-copyright-trace.md § fork](../../docs/sbom-license-copyright-trace.md#fork-notice-enrichment-stein2ndsyft))、**監査層** として [ADR-008](../../docs/decisions/008-spm-sbom-license-and-copyright.md) 案 C の `pipeline.packageOverrides` を使います (両方併用可)。

| ファイル | 用途 |
| --- | --- |
| `ack.package-overrides.example.json` | ルールの形サンプル (そのままコピーしない) |
| [sbom-license-copyright-trace.md § P8](../../docs/sbom-license-copyright-trace.md#p8受け入れ-packageoverrides-cozy-brew) | **P8-07 / P8-08手順正本** (`^0.4.0`、`version` pin、マージ、検証) |

**最短チェックリスト:**

1. `npm install -D @s2j/acknowledgements@^0.4.0` (Acknowledgements 開発時のみ `npm link` 可)
2. `ack:generate:intermediate` → `partial-1` または `ack:trace-sbom` で `match.version` を pin
3. `ack.package-overrides.json` を編集 → `jq` で `ack.config.json` に `packageOverrides` をマージ
4. `doctor` → `generate --verbose` → Notice 表で `(unknown)` が SPDX ID に変わること (P8-07)、Feluda ON で維持 (P8-08)

### Notice 見出し (Display Name)

`xcode.productName` だけでは Notice 見出しがバンドル stem になります。**Marketing / Display Name** とそろえるには `pipeline.noticeProductName` (リテラル) か [ADR-007](../../docs/decisions/007-notice-product-name-resolution.md) の `noticeProductNameRef` を使います。XcodeGen ホストの例は `ack.config.notice-ref.example.json` (`from: xcodegen-display-name`)。`doctor` の **OSS Notice title** で effective 名を確認してください。

`package.json.scripts.example` の `scripts` をホスト `package.json` にマージしてください。

詳細: [docs/usage.md](../../docs/usage.md)、[docs/xcode-target-resolution.md](../../docs/xcode-target-resolution.md)