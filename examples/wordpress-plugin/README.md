# WordPress プラグイン — Acknowledgements 例

プラグインルート (`composer.json` があるディレクトリ) 向けの `ack.config.json` です。

1. `npm install -D @s2j/acknowledgements`
2. 本ファイルを `ack.config.json` としてコピー
3. `composer install` のあと `s2j-acknowledgements init --preset wordpress`
4. Syft を導入し、`doctor --config ack.config.json`
5. `generate --config ack.config.json` (`pipeline.feluda: true` のため Feluda が PATH に必要)

`vendor/` とルートの `.` を Syft 対象にし、SPDX をマージします ([presets.md](../../docs/presets.md))。

### Syft fork (`tools.syftPath`)

Notice 生成は **開発・リリース用 CLI** であり、配布 ZIP に Syft は入れません。`tools.syftPath` は **ホストルート (`ack.config.json` があるディレクトリ) から見た Syft 実行ファイル** です ([pipeline.md](../../docs/pipeline.md) § fork)。

| 置き方 | 例 | メモ |
| --- | --- | --- |
| 兄弟 clone (推奨) | `../syft/bin/syft` | `~/GitHub/<plugin>` と `~/GitHub/syft` を並べる |
| 絶対パス | `/Users/you/GitHub/syft/bin/syft` | Local の `wp-content/plugins/…` と GitHub が別ツリーなら **`ack.config.local.json` (gitignore)** が扱いやすい |
| `plugins/syft` symlink | `../syft/bin/syft` | Local 上だけで動かす **暫定**。symlink 自体は **commit しない** (下記) |

`plugins/syft` は **プラグインではない** (ヘッダー付きのメイン PHP がない) ため、管理画面の **インストール済みプラグイン一覧やサイトヘルスには出ません**。WordPress が `plugins/` 配下を走査しても「プラグイン」として捕捉しない想定内です。リポジトリ外の fork バイナリに `tools.syftPath` を通すためのローカル専用トリックです。

未設定時は PATH の `syft` (多くは公式 anchore/syft)。fork **P2-5** の Copyright 補完には **`syft.extraArgs` の両 Notice フラグ** が必要です。

**Composer Copyright (fork P2-5):** enricher は `vendor/<package>/LICENSE` を読みます。**`scan.exclude` に `vendor/**` を入れない** こと ([ADR-009](../../docs/decisions/009-wordpress-vendor-scan-exclude.md) — `wordpress` プリセットデフォルト済み)。古い `ack.config.json` に `vendor/**` が残っていると `s2j/wp-help-tab` 等の Copyright 列が空のままです。fork 未使用時は `packageOverrides` で暫定可。

**Local Sites** のようにプラグイン絶対パスに空白がある場合、Acknowledgements は Syft を argv 配列で起動します ([pipeline.md](../../docs/pipeline.md) § パスに空白)。

### npm `file:` 開発依存を Notice に載せる場合

`package.json` の devDependencies を **`file:../…`** にしていると、ルート lock スキャンだけでは Components の **Version が `UNKNOWN`** になり得ます。載せたいパッケージごとに `scanPaths` に `node_modules/<scope>/<name>` を足し、Acknowledgements **0.6.0+** (unreleased 含む) で `generate` してください ([pipeline.md](../../docs/pipeline.md) § WordPress / npm `file:`、[sbom-license-copyright-trace.md](../../docs/sbom-license-copyright-trace.md))。実装例: [S2J Inquiry Destination](https://github.com/stein2nd/s2j-inquiry-destination/blob/main/docs/acknowledgements_spec.md)。

### OSS Notice 見出し

配布物向けには `pipeline.noticeProductName` に **プラグインの正式名**を入れます (onot 見出し `OSS Notice for …`)。未設定のまま `generate` すると `host-sbom` となり、`doctor` / `generate` が WARN します。macOS アプリケーションは代わりに `xcode.productName` でも可 ([config-schema.md](../../docs/config-schema.md))。
