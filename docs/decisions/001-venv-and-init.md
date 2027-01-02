# S2J Acknowledgements - 設計決定 ADR-001: ホスト `./venv/` と `init`

## 状況 `{@001-venv-and-init:s-h001}`

onot は Python 製。pipx だけに依存すると CI と新人の再現性が弱い。

## 決定 `{@001-venv-and-init:s-h002}`

1. ホスト標準はルート直下 **`venv/`** (Acknowledgements venv)。アプリケーション開発用 **`.venv/`** とは別。
2. **`npm install` では venv を作らない**。作成は **`s2j-acknowledgements init`** のみ。
3. `init` の pip は **`onot[spdx,cyclonedx]` をピン留め**し、**`openpyxl` も同時にインストール**する (import 回避を常時カバー)。
4. **`init` は冪等**: 既存 `ack.config.json` はデフォルトでスキップ (WARN、`exit 0`)。オーバーライトは `--force` のみ。
5. **`.gitignore`**: ないときは案内。作成は `--write-gitignore` のみ。既存ファイルへの自動追記は v1では行わない。
6. `doctor` / `generate` の onot 解決順は [cli.md](../cli.md) が正本。

## 影響 `{@001-venv-and-init:s-h003}`

* [install.md](../install.md)、[cli.md](../cli.md)、[usage.md](../usage.md)

## 改訂 (2026-12): `pipeline.engine: "oss-notice"` `{@001-venv-and-init:s-pipeline-engine-oss-notice}`

S2J ホストの標準 Notice エンジンは [@s2j/oss-notice](https://github.com/stein2nd/s2j-oss-notice) (`engine: oss-notice`) です。`presets/*/defaults.json` はこの engine をデフォルトにします。

| 経路 | `init` の venv + pip onot | `generate` の Notice |
| --- | --- | --- |
| **`oss-notice` (推奨)** | **スキップ** | `s2j-oss-notice` (Node) |
| **`onot` (レガシー)** | 従来どおり §決定1–3 | `./venv/bin/onot` |

`onot.yaml` のひな型コピーは **`init` が継続** します (配布正本・姉妹同期は [ADR-006](./006-onot-yaml-sync.md))。カタログ診断は Acknowledgements `doctor` ではなく **`npx @s2j/oss-notice doctor`** です ([pipeline.md](../pipeline.md) § Notice エンジン)。
