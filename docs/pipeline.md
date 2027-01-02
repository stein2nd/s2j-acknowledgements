# S2J Acknowledgements - パイプライン

Syft / Feluda / onot を直列に実行するオーケストレーション仕様です。
本 npm パッケージは **各ツールのラッパー** であり、ロジックの本体は上流 CLI に委譲します。

**Syft フラグ・マージ・成果物コピーの正本は本ファイル** です ([specs.md](./specs.md) の正本マトリックス)。

## 全体フロー `{@pipeline:s-h001}`

```text
ターゲット解決 → Syft (SPDX JSON) → [Feluda] → onot (Notice) → 出力コピー
```

| 段 | ツール | 役割 | v1デフォルト |
| --- | --- | --- | --- |
| 0 | (本 CLI) | スキャン対象パス、作業ディレクトリ、マージ方針の決定 | 必須 |
| 1 | Syft | SBOM 生成、**SPDX JSON** に統一 | 必須 |
| 2 | Feluda | ライセンス情報の補完・監査 | **オプション** (`pipeline.feluda`) |
| 3 | onot | Acknowledgements / Notice 文書生成 | 必須 |
| 4 | (本 CLI) | onot 出力 `.md` を `output` にコピー、一時ファイル整理 | 必須 |

## Syft `{@pipeline:s-syft}`

### 実行ファイルの解決 `{@pipeline:s-h003}`

`tools.syftPath` を設定したのにファイルがない場合は PATH にフォールバックせず失敗します。実装: [`syft-path.ts`](../src/lib/syft-path.ts)。

1. `tools.syftPath` — ホストルート相対または絶対パスで存在するファイル
2. 未設定時は PATH 上の `syft` (`which("syft")`)

`generate --dry-run` の `dry-run: syft commands` は **`syft` 固定のプレースホルダ** です (解決後パスは表示しません)。実バイナリは `doctor` の syft 行、または本実行の `--verbose` で確認します。

### 入力 `{@pipeline:s-h004}`

プリセットと設定に応じ、下記のいずれか (またはマージ) を渡します。

| スキャン種別 | 例 |
| --- | --- |
| ディレクトリ | `syft scan {abs-path}` (`.app` も通常ディレクトリとして同形) |
| 明示パス | 設定の `scanPaths[]` (`.` と `./` は同義 — ホストルート相対に正規化) |

実装は [`syft-scan-args.ts`](../src/application/syft-scan-args.ts): **`spawnSync` + argv 配列** (シェル分割なし)。`--verbose` / `dry-run` の行だけ POSIX クオート ([`shell-quote.ts`](../src/lib/shell-quote.ts))。

### パスに空白があるホスト (Local Sites 等) `{@pipeline:s-local-sites}`

WordPress プラグインを **Local by Flywheel** 等の `Local Sites/.../wp-content/plugins/...` に置くと、スキャン先、`workDir`、SPDX 出力パスに **空白** が含まれます。Acknowledgements は Syft に **引数1要素 = 1トークン** で渡します (`scan` の SOURCE、`-o` の `spdx-json=…` を含む)。**`dir:` 接頭辞は使いません** (Syft 公式どおりディレクトリパスを SOURCE に渡す)。

`generate --verbose` / `dry-run` の Syft 行は **シェル再実行用にクオート** されます。手動コピーで再現するときの正本です。

### `scan.exclude` (v1) `{@pipeline:s-scan-exclude-v1}`

`ack.config.json` の `scan.exclude[]` は、各 Syft 呼び出しに次の形で渡します (1エントリ、1フラグ)。Syft は **`./` / `*/` / `**/` で始まる** グロブのみ受け付けます (`vendor/**` は不可)。Acknowledgements は `vendor/**` 等を **`./vendor/**` に正規化** して渡します ([`normalizeSyftExcludePattern`](../src/application/syft-scan-args.ts))。`wordpress` では `vendor/**` は **exclude しない** ([ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md))。その他は `**/node_modules/**` 等。

```text
syft scan {path} -o spdx-json={out} --exclude {pattern} ...
```

`syft.extraArgs` は **追加** で後置します。マッピング実装は [decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md) に固定します。

プリセットデフォルトは **enrichment フラグなし** です (公式 [anchore/syft](https://github.com/anchore/syft) のみのホスト向け)。[stein2nd/syft](https://github.com/stein2nd/syft) fork `s2j/notice-filesystem-enrichment` を使うときは、ホストが **`tools.syftPath`** と **`syft.extraArgs`** を明示します (Acknowledgements は自動付与しない)。例:

```json
"tools": { "syftPath": "../syft/bin/syft" },
"syft": {
  "extraArgs": [
    "--notice-filesystem-enrichment",
    "--notice-filesystem-enrichment-copyright"
  ]
}
```

fork 側仕様・受け入れ: [docs_mod/decisions/001-notice-filesystem-enrichment.md](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/001-notice-filesystem-enrichment.md)。Acknowledgements の SPDX 前処理 (`packageOverrides` 等) は **Syft 出力の後** に変わらず適用します ([ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) § fork enrichment)。

### SPDX マージ (v1) `{@pipeline:s-spdx-v1}`

[decisions/003-spdx-merge-and-syft.md](./decisions/003-spdx-merge-and-syft.md) を採用します。

| 条件 | 挙動 |
| --- | --- |
| Syft 対象が **1つ** | その SPDX JSON をそのまま次段に |
| Syft 対象が **2つ以上** | 各スキャンで SPDX JSON を生成し **1つにマージ** してから Feluda / onot に |

`macos-app` の `xcode.merge` は「何をスキャンするか」の定義であり、`wordpress` の `scanPaths: [".", "vendor"]` も同じマージ規則です。

マージ手順:

1. 各スキャンで SPDX JSON を生成
2. パッケージ一覧を結合 (重複は `name@version` で一意化)
3. マージ結果を `{workDir}/sbom.spdx.json` として保存
4. **SPDX 前処理** (Feluda / onot の前、`prepareSpdxFile`。実装: `src/domain/spdx-anonymize.ts`):
  1. **匿名化**: スキャン絶対パス → `{SCAN:<label>}`、ホストルート → `{HOST_ROOT}`、`$HOME` → `{HOME}`
  2. **ドキュメント名** (`merged-sbom` 置換、Notice 見出し `OSS Notice for …`): `resolveNoticeDocumentName(config, { hostRoot })` — (1) `pipeline.noticeProductName`、(2) `noticeProductNameRef` 成功、(3) `xcode.productName` (`.app` 除去)、(4) `host-sbom`。実装 [`notice-document-name.ts`](../src/domain/notice-document-name.ts)。WARN は [ADR-007](./decisions/007-notice-product-name-resolution.md)。`generate` 開始時と SPDX 書き込みの両方で同じ解決結果を使う
  3. **`.app` 製品行の保持** (`label: app` のとき): Syft が報告した `.app` パス行は匿名化後 **`{SCAN:app}`** になる。これもパス型判定に入るため、**パス型行の除去の前** に、手順2の製品名と同じ文字列に `packages[].name` をリネームする (`renameAnonymizedAppRootPackages`)。`{SCAN:app}/Contents/…` 等の下位パス行は従来どおり除去する

    * **WordPress ホスト行** (`pipeline.noticeProductName` + ホスト `package.json` `name` が異なる場合): プラグインヘッダー行 (`LicenseRef-GPL` 等) と root `package-lock.json` 由来の npm 行を **`noticeProductName` 1行に統合** (`reconcileWordPressHostProductPackages`)。`collapseHostProductPackages` の前に実行

  4. **製品名の重複** (`collapseHostProductPackages`): SPDX `packages[].name` が `pipeline.noticeProductName` と一致する複数行があるとき、**強い `versionInfo`** を残し、弱い行 (`UNKNOWN` / `NOASSERTION` / `NONE`) から `licenseDeclared` を補完する
  5. **npm 弱バージョン重複** (`collapseWeakDuplicatePackagesByName`、**0.6.0+** / unreleased): 同一 `name` で **弱い `versionInfo` と具体バージョンが共存** するとき、弱い行を捨て **1行** にする (`licenseDeclared` / `copyrightText` は強い行にマージ)。典型: WordPress ホストが `file:` / `link:` の devDependency を持ち、ルート lock スキャンが `UNKNOWN`、追加 `scanPaths` の `node_modules/<pkg>` が `0.6.0` 等 — [§ WordPress / npm `file:`](#pipeline-s-wordpress-npm-file)
  6. **除去**: `packages[].name` がパス型 (先頭 `/`、`{SCAN:…}` / `{HOME}` 等) の行を削除。コンポーネント名 (`s2j-about-window` 等) は残す
  7. **Notice denylist**: `pipeline.noticeDenylist[]` の glob に一致する `name` を削除 (CI Action 等、配布物に含めないコンポーネント)。`macos-app` デフォルト: `actions/*` / `codecov/*` / `maxim-lobanov/*`
  8. **ホスト License** (デフォルト ON): Syft の `.app` 行は `licenseDeclared` が空になりやすい。手順3で製品名にそろえた `packages[].name` に、`pipeline.applyHostPackageLicense` が `true` のとき `pipeline.hostPackageJson` (デフォルト `package.json`) の `license`、または `pipeline.hostPackageLicense` 明示値を Feluda / onot の前に反映
  9. **packageOverrides** (任意): `pipeline.packageOverrides[]` で `name` + `versionInfo` 一致行の `licenseDeclared` / `copyrightText` を監査値で補完。適用は手順7 **denylist 除去後**、手順8 **後** (製品 `documentName` 行はスキップ)。`doctor` は schema / 重複キー、`generate` 本実行は未マッチを WARN ([issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md))
  10. **Notice 表向け Copyright 整形**: `collapseSpdxCopyrightTextForNoticeTables` — `packages[].copyrightText` 内の改行を **`; `** に折りたたみ (GitHub 風パイプ表はセル内 `\n` で行が分裂するため)。**Feluda / oss-notice の直前** (手順9の後)。`generate --verbose` に `copyright collapsed N row(s)`。`collapsed N weak npm dup(s)` は手順5。Syft 上流/fork の差し替えに依存しない ([ack-sbom-license-trace.md](./ack-sbom-license-trace.md) §二層)

`composer.lock` のみを Syft 入力にする運用は **v1非対象** (将来 v1.1)。v1では `vendor/` ディレクトリスキャンを使います。

### WordPress / Composer と fork P2-5 `{@pipeline:s-wordpress-composer-fork-p2-5}`

[stein2nd/syft ADR-003](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md) 以降、enricher は `vendor/<composer-name>/LICENSE` から Copyright を補完し得ます。**`scan.exclude` に `vendor/**` があると** Syft が vendor を索引できず enrichment も失敗します ([fork §Syft exclude](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md#003-composer-vendor-license-copyright-s-syft-exclude))。

**Acknowledgements 側 ([ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md)):** `wordpress` プリセット defaults から `**/vendor/**` exclude を **削除** し、`.github` / `tests` / `build/oss-notice` 等を除外。`scanPaths: [".", "vendor"]` は v1維持 (マージ後勝ち)。`init` 済みホストは `ack.config.json` の `scan.exclude` を手動更新するか defaults を取り込む。公式 Syft のみのときは fork 同様の Copyright 補完は期待しない。

### WordPress / npm `file:` 開発依存 `{@pipeline:s-wordpress-npm-file}`

ホストの `package.json` が **`file:` / `link:`** の npm devDependency を持つと、Syft のルート `.` スキャンは `package-lock.json` から **`versionInfo: UNKNOWN`** の行を出しやすいです (`node_modules/@scope/pkg` の lock エントリに `version` がない)。Notice に **具体バージョン** を載せる手順:

1. `ack.config.json` の `scanPaths` に、対象だけ `node_modules/<scope>/<pkg>` を **追加** (`**/node_modules/**` exclude はそのまま。追加 scan は Syft の scan ルートになるため子パッケージは索引される)。
2. **`@s2j/acknowledgements` 0.6.0+** (unreleased 含む) で `generate`。マージ後 SPDX 前処理の **`collapseWeakDuplicatePackagesByName`** が `UNKNOWN` 行を捨てる ([§ SPDX 前処理](#pipeline-s-spdx-v1) 手順5)。

実ホスト例: [S2J Inquiry Destination `ack.config.json` + `docs/acknowledgements_spec.md`](https://github.com/stein2nd/s2j-inquiry-destination/blob/main/docs/acknowledgements_spec.md)。**配布向け** は devDependency をレジストリ semver に戻すのが第一選択。`file:` 運用継続時は上記 `scanPaths` + 折りたたみを維持する。

トレース手順: [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md) § WordPress `file:`。

### 出力 `{@pipeline:s-h010}`

* ファイル: `{workDir}/sbom.spdx.json` (ファイル名は設定で変更可)
* 形式: **SPDX JSON** (`-o spdx-json=...`)

### macOS アプリケーション向け注意 (Cozy Brew) `{@pipeline:s-macos-cozy-brew}`

`.app` 単体の Syft スキャンだけではパッケージ数が不足し得ます。
`macos-app` / `ios-app` では `xcode.merge` により `.app` と SPM checkouts を **2対象スキャン → マージ** します ([presets.md](./presets.md))。checkouts パスは解決済み `.app` から DerivedData ルートを推定します (デフォルト `~/Library/…/DerivedData/<hash>` とリポ内 `build/DerivedData` の両方 — [xcode-target-resolution.md](./xcode-target-resolution.md) § DerivedData ルート / SPM checkouts)。

`.app` 単体行を Notice の Components に残す手順は、上記 **SPDX 前処理** の「`.app` 製品行の保持」を正本とします (製品名が generic のまま、または `{SCAN:app}` にリネームできない場合は、製品行が除去されやすいです — [config-schema.md](./config-schema.md) § Notice 製品名)。

**SPM 依存の License / Copyright 列** (`(unknown)`、空欄の追跡): [sbom-license-copyright-trace.md](./sbom-license-copyright-trace.md)、設計ドラフト [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md)。

SPDX ドキュメント ID 等の細部は実装時に SPDX JSON 構造に合わせて調整しますが、**マージ条件と一意化キーは上記を変更しません**。

## Feluda (任意) `{@pipeline:s-feluda}`

### 目的 `{@pipeline:s-h013}`

* SPDX に欠けているライセンス ID の補完 (**前処理後の** `sbom.spdx.json` に対して in-place オーバーライト)
* 監査モードでの警告 (CI ゲート用途)

### v1デフォルト `{@pipeline:s-v1}`

* 真のデフォルト値は **`presets/<name>/defaults.json` マージ後** (正本: [presets.md](./presets.md) / `presets/`)
* 現状: `macos-app` / `wordpress` は `true`、`dir` は `false`
* **macOS 実ホスト** ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 等): `init --preset macos-app` で Feluda 有効がデフォルト。[install.md](./install.md) で `feluda` を PATH に用意 → `doctor` で確認
* 有効時のみ子プロセスを起動。失敗時は非ゼロ exit で終了 (設定で `feluda.strict` を将来追加可)

### インストール `{@pipeline:s-h015}`

brew 一択ではないため、[install.md](./install.md) のとおり `doctor` で検出のみ行います。

### コマンド形 (v1) `{@pipeline:s-v1-2}`

マージ済み SPDX を **その場でオーバーライト** します ([Feluda SBOM ingest](https://feluda.readthedocs.io/en/stable/sbom/ingest/))。

```text
feluda --sbom-input {workDir}/sbom.spdx.json --sbom-enriched {workDir}/sbom.spdx.json
```

`ack.config.json` の `pipeline.feludaArgs` で置き換え可。`{sbom}` は上記 JSON パスに展開されます。

## Notice エンジン `{@pipeline:s-notice}`

| `pipeline.engine` | 実行体 | 正本 |
| --- | --- | --- |
| `onot` (デフォルト) | Python `onot` | 下記 § onot |
| `oss-notice` | `s2j-oss-notice` (Node) | [@s2j/oss-notice ADR-001](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/001-pipeline-engine.md) |

`builtin` は採用しません。移行期はホストが `engine` を明示します。S2J 最終形は **`oss-notice`** をデフォルトとする想定です。

```json
{
  "pipeline": {
    "engine": "oss-notice",
    "onotConfig": "onot.yaml"
  }
}
```

**ADR-010:** `engine: oss-notice` 時は `s2j-oss-notice generate -f notice-json -f md` を実行し、`{outputStem}.notice.json` (例: `ACKNOWLEDGEMENTS.notice.json`) と **`output` の `.md`** (移行期レガシー) をコピーします。ボイラープレートの表示言語は [@s2j/oss-notice ADR-008](https://github.com/stein2nd/s2j-oss-notice/blob/main/docs/decisions/008-notice-runtime-l10n-payload.md) の表示時 l10n です。

`pipeline.noticeLocale` は **非推奨** (設定しても **無視** し警告)。[ADR-010](./decisions/010-notice-runtime-payload.md)。

解決順序 (`oss-notice`):

1. `tools.ossNoticePath`
2. `{host}/node_modules/.bin/s2j-oss-notice`
3. `PATH` 上の `s2j-oss-notice`

argv は onot と同型です (下記コマンド形)。

## onot `{@pipeline:s-onot}`

### 入力 `{@pipeline:s-h019}`

* Syft (および Feluda 後) の SPDX JSON
* `--config` で指定する **onot YAML** (`pipeline.onotConfig`、通常 `onot.yaml`)
* ファイルが **ない** 場合: v1は **WARN を出し、`--config` なしで onot を試行** (失敗時は exit コードを子プロセスに従う)

### 出力 `{@pipeline:s-h020}`

onot v1.2.x の `generate -o` は **ディレクトリ** です。配下に `OSS_Notice_*.md` が1件できます。CLI は最新の `.md` を `{output}` にコピーします。

```text
{workDir}/onot-notice/OSS_Notice_….md  →  {output}  (例: ACKNOWLEDGEMENTS.md)
```

### コマンド形 (v1) `{@pipeline:s-v1-3}`

```text
onot generate -i {workDir}/sbom.spdx.json -f md --config {onotConfigPath} -o {workDir}/onot-notice
```

### Python 環境 `{@pipeline:s-python}`

onot は PyPI 製です。実行ファイルは **`{host}/venv/bin/onot` を優先** (なければ PATH)。構築は [install.md](./install.md) の `init` 手順が正本です。

## 作業ディレクトリ `{@pipeline:s-h023}`

CLI は生成前に `workDir` を作成し、終了時に `--keep-intermediate` がない限り、中間ファイル削除を試みます (削除失敗は警告のみ)。

| パス (デフォルト) | 内容 | Git |
| --- | --- | --- |
| `build/oss-notice/` (設定 `workDir`) | 中間 SBOM、onot 出力 | **ignore 推奨** |
| ホスト指定 `output` | 最終 `ACKNOWLEDGEMENTS.md` (`onot` / レガシー) | ホスト方針 (多くは commit) |
| `output` と同 stem の `.notice.json` | **S2J:** `ACKNOWLEDGEMENTS.notice.json` (`engine: oss-notice`) | 同上 |

## エラー処理 `{@pipeline:s-h024}`

| 状況 | 挙動 |
| --- | --- |
| 外部コマンドが見つからない | `doctor` と同様のメッセージを出し、exit `127`。Syft は `tools.syftPath` 設定時は PATH にフォールバックしない |
| Syft / onot が非ゼロ終了 | stderr を要約して伝播、exit コードは子プロセスに従う |
| 出力先が既存ファイル | デフォルトは **オーバーライト** (`.md` と `{stem}.notice.json`)。`--dry-run` 時は書かない |
| `oss-notice` で `.notice.json` がない | `error: … no .notice.json`、exit `1` ([ADR-010](./decisions/010-notice-runtime-payload.md)) |
| ターゲット未解決 (`.app` 等) | 人間可読な解決手順を stderr に出し、exit `2` |

## `@s2j/oss-notice` (`engine: "oss-notice"`) `{@pipeline:s-s2j-oss-notice-engine-oss-notice}`

[@s2j/oss-notice](https://github.com/stein2nd/s2j-oss-notice) は onot 互換の `generate` argv を提供します。入力・出力・`onot.yaml` は onot 節と同じです。

```text
s2j-oss-notice generate -i {workDir}/sbom.spdx.json -f notice-json -f md --config {onotConfigPath} -o {workDir}/onot-notice
```

```text
{workDir}/onot-notice/OSS_Notice_….notice.json  →  {outputStem}.notice.json
{workDir}/onot-notice/OSS_Notice_….md           →  {output}  (移行期)
```

[`pipeline.ts`](../src/application/pipeline.ts)、[`oss-notice.ts`](../src/application/oss-notice.ts)、[`onot-output.ts`](../src/application/onot-output.ts)。

ホストは `npm i -D @s2j/oss-notice` し、`doctor` でバイナリを確認します (Python venv は不要)。
