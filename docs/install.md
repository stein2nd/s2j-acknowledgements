# S2J Acknowledgements - 外部ツールのインストール

本 npm パッケージは **Syft / Feluda / Notice エンジンを同梱しません**。
README と `doctor` が、下記の前提を案内します。

## Notice エンジン (2経路) `{@install:s-notice}`

| `pipeline.engine` | Notice 実体 | `init` が `./venv/` を作るか | `generate` |
| --- | --- | --- | --- |
| **`oss-notice`** (プリセットデフォルト) | [@s2j/oss-notice](https://github.com/stein2nd/s2j-oss-notice) | **いいえ** | `npm i -D @s2j/oss-notice` |
| **`onot`** (レガシー) | PyPI `onot` | **はい** (pip) | `./venv/bin/onot` 優先 |

`onot.yaml` のひな型は **`s2j-acknowledgements init --preset …`** が npm 同梱 `presets/**/onot.yaml.example` をコピーします (未存在時のみ。正本の定義は [presets.md](./presets.md) `{@presets:s-onot-yaml-sync}`)。同等の YAML だけ欲しいときは姉妹 **`npx @s2j/oss-notice init --preset …`** も可 (バイト同期契約 — [presets.md](./presets.md) `{@presets:s-onot-yaml-sync}`)。カタログ診断は **`npx @s2j/oss-notice doctor`** ([pipeline.md](./pipeline.md))。

### 推奨オンボーディング (`oss-notice`) `{@install:s-oss-notice}`

```zsh
npm install -D @s2j/acknowledgements @s2j/oss-notice
s2j-acknowledgements init --preset macos-app   # 例: ack.config.json + onot.yaml (venv なし)
npx @s2j/oss-notice doctor                     # 任意: onot.yaml / カタログ
s2j-acknowledgements doctor
s2j-acknowledgements generate
```

## 一覧 `{@install:s-h003}`

厳密には、「すべて `brew install`」は **Syft のみ** と言えます。
Python onot は brew 公式 formula 未定義を前提とします。

| ツール | 役割 | v1必須 | 推奨インストール |
| --- | --- | --- | --- |
| Node.js | CLI 本体 | はい | **v22 `LTS` 以上** を推奨 (`engines.node` は [layout.md](./layout.md)) |
| Syft | SBOM / SPDX | はい | Homebrew |
| `@s2j/oss-notice` | Notice (`oss-notice`) | `engine: oss-notice` のとき | `npm i -D @s2j/oss-notice` |
| onot (Python) | Notice (`onot`) | `engine: onot` のとき | **`init` が `./venv/` + pip** または pipx ([下記](#onot-s-onot)) |
| Feluda | 補完・監査 | いいえ | 配布元 README に従う |

## Node.js と GitHub Actions `{@install:s-node-js-github-actions}`

混同しやすい点が2つあります。

| 種別 | 何の Node か | v1方針 |
| --- | --- | --- |
| **Actions 上の JavaScript Action 実行ランタイム** | `action.yml` の `runs.using: node20` 等で指定される、Action 本体を動かす Node | Node v20は2025年から段階的に非推奨。**2026-09-23以降は Node v24のみ** ([GitHub Changelog](https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/))。利用・保守する Action は `node24` 対応版に更新する |
| **ワークフロー内のプロジェクト用 Node** | `actions/setup-node` で入れる、テスト・`npm run` 用の Node | 本 CLI の `engines` に合わせる。**Node v20は2026-04に EOL のため新規、CI とも v22 `LTS` 以上を推奨** |

本ツールは **TypeScript CLI** です。GitHub Actions でホストの `ack:generate` を回すときは、たとえば `setup-node` で **v22または v24** を指定し、サードパーティ Action は Node v24対応のタグ/SHA にそろえます。Node v20を `setup-node` に固定したままにしても、**Action ランタイム廃止**とは別問題ですが、EOL ランタイムでの CI は避けてください。

## Syft `{@install:s-syft}`

推奨バージョンは `doctor` 出力と `docs/` (将来) にメタ記載します。実装の開始時点の Syft をピン留めし、破壊的な変更時にドキュメント更新します。

```zsh
brew install syft
syft version
```

### fork ビルドや PATH を変えない (`tools.syftPath`) `{@install:s-fork-path-tools-syftpath}`

`doctor` / `generate` はデフォルトで PATH 上の **`syft`** を使います。Homebrew 以外のバイナリ ([stein2nd/syft](https://github.com/stein2nd/syft) のローカル `go build` 等) を使うときは `ack.config.json` に **`tools.syftPath`** を指定します (ホストルート相対または絶対パス。**ファイルが存在しない場合は PATH にフォールバックしません** — [pipeline.md](./pipeline.md) § 実行ファイルの解決)。

```json
"tools": {
  "syftPath": "vendor/bin/syft"
}
```

`doctor` の syft 行は `config:` / `path:` と解決パスを表示します。

**fork の Notice enrichment** (オプション、`--notice-filesystem-enrichment` 系) は Acknowledgements が付けません。`syft.extraArgs` で渡します ([pipeline.md](./pipeline.md)、[sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md) § fork)。

```json
"tools": {
  "syftPath": "../syft/bin/syft"
},
"syft": {
  "extraArgs": [
    "--notice-filesystem-enrichment",
    "--notice-filesystem-enrichment-copyright"
  ]
}
```

未設定の `tools.syftPath` のままでは **PATH 上の公式 Syft** が使われます ([config-schema.md](./config-schema.md))。

## onot `{@install:s-onot}`

### レガシー: ホストの `./venv/` (`init` + `engine: onot`) `{@install:s-venv-init-engine-onot}`

`ack.config.json` で `pipeline.engine` を **`onot`** にしたホスト、または古い preset のみの場合。
Python **v3.11以上** の `python3` が PATH にあることが前提です。

```zsh
npm install -D @s2j/acknowledgements
# ack.config.json で pipeline.engine を onot にしたうえで:
s2j-acknowledgements init --preset macos-app --force   # 例
s2j-acknowledgements doctor
```

`init` はホストルートに **`./venv/`** を作成し、[config/recommended-tools.json](../config/recommended-tools.json) に従い **onot と openpyxl を常にピン留め** で入れます (`oss-notice` デフォルトの preset では **venv ブロックは実行されません**)。

```text
pip install 'onot[spdx,cyclonedx]==1.2.0' openpyxl
```

`generate` / `doctor` は **`./venv/bin/onot`** を優先して呼びます ([cli.md](./cli.md))。`npm install` だけでは venv は作られません。

### `.gitignore` `{@install:s-gitignore}`

`build/oss-notice/` は Git に含めません。`engine: onot` のときは `venv/` も除外対象です。`init` は次を行います。

* ホストに **`.gitignore` がない**: 推奨内容を案内 (`oss-notice` 時は `build/oss-notice/` のみ)。`--write-gitignore` で最小ファイルを **新規作成** 可能 ([cli.md](./cli.md))
* **すでに `.gitignore` がある**: 自動追記しない。不足があれば WARN

### 代替: pipx (グローバル) `{@install:s-pipx}`

チーム方針で venv を置きたくない場合のみ。`doctor` は PATH 上の `onot` にフォールバックします。

```zsh
brew install pipx
pipx ensurepath
pipx install 'onot[spdx,cyclonedx]==1.2.0'
pipx inject onot openpyxl
```

### Cozy Brew との関係 `{@install:s-cozy-brew}`

アプリケーション本体制作用の **既存 `.venv`** と、Acknowledgements 用の **`./venv/`** は **別ディレクトリ** として共存させます。本ツールはアプリケーション用 venv を有効化しません。

### 将来 `{@install:s-h012}`

* 上流への Homebrew formula 要望
* `init --repair-venv` (pip 再同期)

## Feluda `{@install:s-feluda}`

インストール経路は固定しません (cargo、GitHub Releases 等)。

```zsh
# 例 (環境により異なる)
which feluda && feluda --version
```

`pipeline.feluda: true` のホストのみ、`doctor` で必須扱いにします。

## 本ツール本体 `{@install:s-h014}`

```zsh
npm install -D @s2j/acknowledgements
npx s2j-acknowledgements doctor
```

## インストールしないこと (v1) `{@install:s-v1}`

WordPress プラグイン CI 向けの **任意 Docker イメージ** (`syft` + `onot` + `feluda`) は将来 initiative とします。

| 手段 | 理由 |
| --- | --- |
| `postinstall` で venv / pipx / brew 実行 | 権限、再現性、CI で壊れやすい。**venv は `init` のみ** |
| npm dependency に Syft バイナリ同梱 | プラットフォーム別バイナリ管理が別製品級 |
| Docker 必須 (ローカル) | macOS アプリケーション開発者の摩擦が大きい |

## バージョンピン `{@install:s-h016}`

正本はリポジトリ直下の **[config/recommended-tools.json](../config/recommended-tools.json)** です。`init` の pip と `doctor` の WARN がこれに従います。

厳密な semver 縛りは `doctor` では **WARN** とし、メジャー不一致のみ **ERROR** とする案を v1デフォルトにします (詳細は実装で調整)。

## Windows `{@install:s-windows}`

v1ではサポート対象外です。`doctor` は非 macOS で一部チェックをスキップし、パス解決は `dir` / `wordpress` のみを想定します。
