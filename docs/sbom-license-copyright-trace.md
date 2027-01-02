# S2J Acknowledgements - SBOM ライセンス・著作権のトレース手順

`license: unknown` や空の **Copyright** 列が **どの段階で決まるか** を、ホスト側の SPDX JSON から追う手順です。議論の正本は [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md) (提案)。

対象例: [S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) `preset: macos-app` (`.app` + SPM `checkouts` マージ)。

## パイプライン上の「正本ファイル」`{@sbom-trace:s-artifacts}` `{@sbom-license-copyright-trace:s-sbom-trace-s-artifacts}`

| 段階 | パス (ホストルート相対) | 内容 |
| --- | --- | --- |
| Syft マージ直後 | `{workDir}/sbom.spdx.json` | マージ済み SPDX。**`prepareSpdxFile` が同ファイルを上書き** するため、generate 完了後の1ファイルだけでは「Syft 生」と「前処理後」の差分は取れない |
| 前処理後 (Feluda / oss-notice 入力) | 同上 | 匿名化、製品名リネーム、denylist、ホスト `licenseDeclared` 補完、**`pipeline.packageOverrides`** ([§ P8 手順](#sbom-trace-s-package-overrides-p8)) 後 |
| Notice 成果物 | `output` (例: `CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md`) | **oss-notice** が SPDX から生成 |

**差分を取りたい場合:** `generate --keep-intermediate` のあと、同一 `generate` 内で Syft 出力を別名保存する機能は v1にない。手動で `syft scan dir:… -o spdx-json=…` を再実行するか、一時的に `prepareSpdxFile` 前後をログ/コピーする開発ビルドを使う。

## SPDX `packages[]` で見るフィールド `{@sbom-trace:s-spdx-packages}`

Syft SPDX JSON (Acknowledgements が扱う行) のうち、Notice 表に効きやすいものは、下記の通りです:

| フィールド | 典型的な意味 | unknown / 空になりやすいか |
| --- | --- | --- |
| `name` | パッケージ名 (`swift-syntax` 等) | Syft の命名に依存 |
| `versionInfo` | バージョン | checkout パス、lock との対応はホスト次第 |
| `licenseDeclared` | 宣言ライセンス (SPDX ID 希望) | **空 / `NOASSERTION` → Notice で unknown 寄り** |
| `licenseConcluded` | スキャナ結論 | Syft が付けないことも多い |
| `copyrightText` | 著作権表示 | **SPM スキャンでは未設定が多数** |
| `supplier` / `originator` | 供給者名 | あっても著作権者と一致しないことがある |

**セオリー上の正本** (upstream):

Acknowledgements / Feluda が **著作権を一括補完する仕様は、v1にありません** (ホスト製品行の `licenseDeclared` のみ [pipeline.md](./pipeline.md) §6)。

1. リポジトリ直下 `LICENSE` / `LICENSE.txt` / `COPYING`
2. ソースヘッダーの `Copyright …` (パッケージ単位の `copyrightText` に落ちるかはスキャナ次第)
3. SwiftPM: `Package.swift` の license 宣言 (必須ではないリポジトリも多い)

## 1パッケージ・トレース (Cozy Brew) `{@sbom-trace:s1}`

**ホスト実装:** [S2J Cozy Brew `docs/ack-sbom-license-trace.md`](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md) (`ack:trace-sbom:partials`、`ack:syft-ab-checkouts`、`ack:syft-extraargs-experiments`)。**実測:** [test-results.md](./test-results.md) 2026-12-10–11 (`Cozy Brew-sbom-*`)。Syft/cataloger 実験は **案 C/D** に ([ADR-008](./decisions/008-spm-sbom-license-and-copyright.md))。

### 0. 前提 `{@sbom-license-copyright-trace:s0}`

`build/oss-notice/` は `.gitignore` されがちです。**generate 直後** にローカルで開きます。

```zsh
cd /path/to/s2j-cozy-brew
# Release ビルド済み、ack.config.json で xcode.merge に app + spm-checkouts
npm run ack:generate:intermediate
# または: npx s2j-acknowledgements generate --config ack.config.json --keep-intermediate --verbose
```

### 1. Notice 表で「問題の行」を1つ選ぶ `{@sbom-license-copyright-trace:s1}`

例: `swift-syntax | 602.0.0 | (unknown) |` — Copyright 列は空

→ SPDX 上の `name` ≈ `swift-syntax`、`versionInfo` ≈ `602.0.0` を控えます。

### 2. マージ後 SBOM で該当行を抜く `{@sbom-license-copyright-trace:s2}`

同一 `name` で **複数 `versionInfo`** がある場合は、Notice の行と同じバージョンのオブジェクトを比較します (マージ・複数 checkout 由来)。

```zsh
SBOM=build/oss-notice/sbom.spdx.json
PKG=swift-syntax

jq --arg n "$PKG" '
  .packages[]
  | select(.name == $n)
  | {name, versionInfo, licenseDeclared, licenseConcluded, copyrightText, externalRefs}
' "$SBOM"
```

### 3. `licenseDeclared` を分類する `{@sbom-license-copyright-trace:s3}`

```zsh
jq '
  [.packages[]
    | .licenseDeclared
    | if . == null or . == "" or . == "NOASSERTION" then "missing_or_noassertion"
      else . end]
  | group_by(.) | map({key: .[0], count: length})
' "$SBOM"
```

| SBOM の値 | Notice 上の見え方 (典型) |
| --- | --- |
| `GPL-3.0-or-later` 等 SPDX ID | その ID または oss-notice の表示名 |
| `""` / 欠落 / `NOASSERTION` | **`(unknown)`** になりやすい |
| 非 SPDX 文字列 | ツールが unknown 扱いまたは原文表示 |

**Acknowledgements が介入した例 (ホストアプリケーション行):** `name` が製品表示名 (例: `S2J Cozy Brew`) の行は、`pipeline.applyHostPackageLicense` により `package.json` の `license` → `licenseDeclared` が入る ([config-schema.md](./config-schema.md))。**SPM 依存行** は **`packageOverrides`** で監査済み値を載せられる ([issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md))。**Feluda 前** に SPDX に書き込む。

### 4. Feluda の有無を切り分ける `{@sbom-license-copyright-trace:s4}`

Cozy Brew デフォルトは `pipeline.feluda: true` です。

```zsh
# Feluda なしで1回 (比較用)
npx s2j-acknowledgements generate --config ack.config.json --skip-feluda --verbose
# 再度 jq で同一パッケージの licenseDeclared を比較
```

* `licenseDeclared` が **Feluda 後だけ SPDX ID になる** → Feluda が upstream ファイルから補完した。
* **変わらない** → Syft 時点で取れず、Feluda もヒットしなかった。

### 5. ディスク上の checkout と突合 (根拠の有無) `{@sbom-license-copyright-trace:s5}`

DerivedData 等の **実際に Syft が scan したパス** は `generate --verbose` の `syft scan dir:…` 出力を正本とします。

```zsh
# 例: verbose に出た checkouts パスを CHECKOUT_ROOT に置く
ls "$CHECKOUT_ROOT/swift-syntax/LICENSE" "$CHECKOUT_ROOT/swift-syntax/LICENSE.txt" 2>/dev/null
head -5 "$CHECKOUT_ROOT/swift-syntax/LICENSE" 2>/dev/null
rg -n -i 'copyright' "$CHECKOUT_ROOT/swift-syntax/Sources" --max-count 3 2>/dev/null || true
```

| 観察 | 解釈 |
| --- | --- |
| LICENSE あり、SBOM は unknown | **検出は可能だが SPDX 変換・パッケージ粒度で落ちている** (Syft / スキャン範囲) |
| LICENSE なし | upstream 問題。手動確認、exclude / 別ソースが必要 |
| ヘッダーに Copyright あり、`copyrightText` 空 | **ヘッダーはパッケージメタに集約されていない** (Acknowledgements 単体の既知限界) |

### 6. Acknowledgements.md に戻す `{@sbom-license-copyright-trace:s6}`

SPDX 行の `licenseDeclared` / `copyrightText` が、そのまま (または oss-notice のルールで変換されて) 表に出ます。**製品名・見出し** は [ADR-007](./decisions/007-notice-product-name-resolution.md) 経路 (`documentName`) で、**依存の License/Copyright 列とは独立** です。

```zsh
rg '^\\| swift-syntax ' CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md
```

## fork Notice enrichment (stein2nd/syft) `{@sbom-trace:s-h011}`

**前提:** [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md#fork-notice-filesystem-enrichment-stein2ndsyft)。`tools.syftPath` **未設定** のホストは PATH の **公式 Syft** (enrichment フラグなし)。fork を試すときだけ次を **ホスト `ack.config.json`** に載せます (プリセットのデフォルトには含めません)。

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

1. fork を `bin/syft` にビルド ([stein2nd/syft](https://github.com/stein2nd/syft) fork `s2j/notice-filesystem-enrichment`)
2. `npx s2j-acknowledgements doctor --config ack.config.json` — syft 行が **`config:`** と fork パス
3. `generate --verbose --keep-intermediate` — コマンド行先頭が fork バイナリであること (`--dry-run` の syft 行はプレースホルダ `syft` のまま — [pipeline.md](./pipeline.md))
4. `build/oss-notice/sbom.partial-1.spdx.json` でバケツ2行の `licenseDeclared` / `copyrightText` を `jq` 確認
5. **`packageOverrides` と併用可** — Syft で充足済みの行は override が `patched 0` でもよい (fork [test-results §横断](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/test-results.md))

公式 Syft に戻すときは `tools.syftPath` と enrichment 用 `extraArgs` を削除します。

**macos-app ホストの詳細 (Cozy Brew A/B、ADR-008チェックリスト、Notice Copyright 表):** [ack-sbom-license-trace.md](./ack-sbom-license-trace.md)

## WordPress / Composer (fork P2-5) `{@008-spm-sbom-license-and-copyright-trace:s-wordpress-composer-fork-p2-5}`

**前提:** [ADR-008 § WordPress / Composer](./decisions/008-spm-sbom-license-and-copyright.md#008-spm-sbom-license-and-copyright-s-wp-composer)、[ADR-009](./decisions/009-wordpress-vendor-scan-exclude.md)、fork [P2-5](https://github.com/stein2nd/syft/blob/s2j/notice-filesystem-enrichment/docs_mod/decisions/003-composer-vendor-license-copyright.md)。

1. `ack.config.json` に **`vendor/**` が `scan.exclude` にない** こと (プリセット defaults または手動更新)。
2. fork + 上記 § fork と同じ `tools.syftPath` / `syft.extraArgs`。
3. `generate --keep-intermediate --verbose` → `sbom.partial-0.spdx.json` でルート lock 行 (例: `s2j/wp-help-tab`) の `copyrightText` を `jq`。
4. マージ後 `sbom.spdx.json` と Notice 表の Copyright 列を確認。
5. **案 C** は Syft 先充足時 `patched 0` 想定 ([008-package-overrides-schema](./decisions/008-package-overrides-schema.md))。

## P8受け入れ: `packageOverrides` (Cozy Brew) `{@sbom-trace:s-p8-packageoverrides-cozy-brew}`

**目的:** [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md) の **P8-07** (バケツ2の1行で Notice License が SPDX ID)、**P8-08** (Feluda ON のまま Notice まで残る) を満たし、[test-results.md](./test-results.md) に1〜2行追記する。

**対象例 (バケツ2):** checkout に LICENSE があるのに Syft が `NOASSERTION` のままの行 (2026-12-11実測: `textual`、`swift-concurrency-extras` 等6行 — [ADR-008](./decisions/008-spm-sbom-license-and-copyright.md))。**P8-07では1パッケージで十分** (推奨: 最初の候補 `textual`)。

### A. Acknowledgements **0.4.0** をホストに載せる `{@sbom-license-copyright-trace:s-a-acknowledgements}`

`packageOverrides` は **npm `@s2j/acknowledgements` ≥0.4.0** に同梱されています。Cozy Brew では `npm install -D @s2j/acknowledgements@0.4.0` (または `^0.4.0`) で足り、**`npm link` は不要** です。

```zsh
cd /path/to/s2j-cozy-brew
npm install -D @s2j/acknowledgements@0.4.0
npm run ack:doctor --config ack.config.json
# ack.config validation: OK、packageOverrides 件数が期待どおり
```

**Acknowledgements リポジトリを開発中** だけ `npm link` / `file:../s2j-acknowledgements` を使います。

### WordPress ホストで `file:` npm と `UNKNOWN` バージョン `{@sbom-trace:s-wordpress-file-npm-unknown}`

**症状:** Notice Components で `@s2j/…` 等が **Version `UNKNOWN`**、lock 由来行の `licenseDeclared` が `NOASSERTION` のまま。

**原因:** `wordpress` は `scan.exclude` で `node_modules` を外しつつ、ルート `.` スキャンは **`package-lock.json`** から `file:` / `link:` 依存を列挙する。Syft は当該 lock エントリに具体 `version` がないと `UNKNOWN` を出す。

**確認:**

```zsh
cd /path/to/wordpress-plugin
npm run ack:generate -- --keep-intermediate --verbose
# partial-0 に UNKNOWN、partial-N (node_modules/@scope/pkg を scanPaths に足した場合) に 0.x.y があるか
jq '.packages[] | select(.name == "@s2j/acknowledgements") | {name, versionInfo, licenseDeclared}' \
  build/oss-notice/sbom.partial-0.spdx.json
```

**修復 (載せたいパッケージだけ):**

1. `ack.config.json` の `scanPaths` に `node_modules/<scope>/<name>` を追加 ([例](https://github.com/stein2nd/s2j-inquiry-destination/blob/main/ack.config.json))。
2. **`@s2j/acknowledgements` ≥0.6.0** (unreleased 可) で再 `generate`。verbose の **`collapsed N weak npm dup(s)`** を確認 ([pipeline.md § WordPress / npm `file:`](./pipeline.md#pipeline-s-wordpress-npm-file))。

**代替:** 配布向けに devDependency を **npm レジストリ semver** に戻す。Copyright 列が空なら `packageOverrides` (本書 § P8) を検討。

**`generate` が失敗して古い Notice が残る:** `file:` 再 install 後、`node_modules/.bin/s2j-oss-notice` に実行権がないと `spawn` が `EACCES` になることがある → `chmod +x` または `node node_modules/@s2j/oss-notice/dist/bin/cli.js` で切り分け。

### B. `match.version` を SBOM から pin する `{@sbom-license-copyright-trace:s-h016}`

v1では **`match.version` 必須** です。例 JSON のバージョンはそのまま使わず、**いまの DerivedData / checkouts スキャン結果** を正とします。

```zsh
cd /path/to/s2j-cozy-brew
# Release ビルド済みであること
npm run ack:generate:intermediate
# または: npx s2j-acknowledgements generate --config ack.config.json --keep-intermediate --verbose

PARTIAL=build/oss-notice/sbom.partial-1.spdx.json
SBOM=build/oss-notice/sbom.spdx.json
PKG=textual   # P8-07の検証対象

# partial-1 (checkouts 単体) で name / versionInfo を確認 — ルールの pin 元
jq --arg n "$PKG" '.packages[] | select(.name == $n) | {name, versionInfo, licenseDeclared}' "$PARTIAL"

# ホストに trace スクリプトがある場合 (推奨)
npm run ack:trace-sbom -- "$PKG"
```

同一 `name` で **`versionInfo` が複数** ある場合 (例: `swift-concurrency-extras`) は、**バージョンごとにルールを1行ずつ** 書きます ([issue](./issue-package-overrides-adr-008.md) § Schema)。

**監査 (License / Copyright):** `generate --verbose` の `syft scan dir:…checkouts…` 行から checkout ルートを控え、シェルで `CHECKOUT_ROOT` に代入します。その直下の `$PKG/LICENSE` (または `LICENSE.txt`) を開き、SPDX ID と Copyright 文言を確認して `pipeline.packageOverrides` の `license` / `copyright` に書く値を決めます (法務判断)。

```zsh
# 例: verbose に /Users/you/Library/.../SourcePackages/checkouts と出ていればそれを CHECKOUT_ROOT に
CHECKOUT_ROOT=/path/from-verbose/checkouts
head -20 "$CHECKOUT_ROOT/$PKG/LICENSE" 2>/dev/null || head -20 "$CHECKOUT_ROOT/$PKG/LICENSE.txt"
# 先頭の SPDX 式 (例: MIT) と Copyright 行をルールに反映
```

### C. `ack.config.json` にルールをマージする `{@sbom-license-copyright-trace:s-c-ack-config-json}`

リポジトリの [examples/cozy-brew/ack.package-overrides.example.json](../examples/cozy-brew/ack.package-overrides.example.json) をひな型に、**pin した `version` と監査した `license` / `copyright`** に書き換えてからマージします。

```zsh
cd /path/to/s2j-cozy-brew
# 例: 雛形をコピーして編集 (または jq で1件だけ試す)
cp /path/to/s2j-acknowledgements/examples/cozy-brew/ack.package-overrides.example.json ack.package-overrides.json
# ack.package-overrides.json を編集: textual の match.version を §B の値に、license を MIT 等に

jq --slurpfile ov ack.package-overrides.json \
  '.pipeline.packageOverrides = $ov[0].pipeline.packageOverrides' \
  ack.config.json > ack.config.with-overrides.json
mv ack.config.with-overrides.json ack.config.json
```

`doctor` で **ack.config validation** が OK、`packageOverrides` 件数が期待どおりであることを確認します。重複 `name@version` ルールは **generate 前に ERROR** です。

### D. `generate` と P8-07判定 (Notice License) `{@sbom-license-copyright-trace:s-h018}`

```zsh
npx s2j-acknowledgements generate --config ack.config.json --verbose
```

| 確認 | 期待 |
| --- | --- |
| stderr | `info: packageOverrides patched …` (対象行数に応じる)。未マッチは `warn: packageOverrides[n]: no SPDX row …` **なし** |
| SPDX (generate 後の `sbom.spdx.json`) | 対象 `name@version` の `licenseDeclared` が設定した SPDX ID (Feluda 後は上書きされないことが P8-08) |
| Notice | `CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md` (または `output`) の Components 表で、当該行の **License 列が `(unknown)` ではなく SPDX ID** |

```zsh
OUT=CozyBrewApp/Resources/ACKNOWLEDGEMENTS.md   # ack.config の output に合わせる
rg -n "^\| $PKG " "$OUT"
jq --arg n "$PKG" --arg v "PINNED_VERSION" \
  '.packages[] | select(.name == $n and .versionInfo == $v) | {licenseDeclared, copyrightText}' \
  "$SBOM"
```

**(unknown)` → `MIT` (等)** になれば **P8-07充足** と言えます。

切り分け用に、一度だけ Feluda OFF で overrides 単体を見る場合:

```zsh
npx s2j-acknowledgements generate --config ack.config.json --skip-feluda --verbose
# 同上 jq — overrides が SPDX に入っていることを確認したら、次に Feluda ON で P8-08
```

### E. P8-08判定 (Feluda ON、Notice まで) `{@sbom-license-copyright-trace:s-h019}`

Cozy Brew デフォルトは `pipeline.feluda: true` です。**§ D を Feluda ON** (`--skip-feluda` なし) で実行済みなら、同じ `generate` 結果で P8-08も確認できます。

| 確認 | 期待 (Feluda が overrides を潰さない) |
| --- | --- |
| Notice 表 (§ D の `rg`) | **License 列が引き続き SPDX ID** (P8-07と同じ表示) |
| 任意 | Feluda OFF 版と ON 版の当該行 License 列を diff — **差分なし** が理想 |

Feluda ON で `(unknown)` に戻る場合は [issue](./issue-package-overrides-adr-008.md) O1どおり post-Feluda 適用を ADR 化する課題です (現時点の実装は **Feluda 前** 適用)。

### F. 記録テンプレート (`test-results.md`) `{@sbom-license-copyright-trace:s-f-test-results-md}`

| 日付 | 段階 | 環境 | 手順 | 結果 |
| --- | --- | --- | --- | --- |
| YYYY-MM-DD | Cozy Brew-packageOverrides-p807 | Cozy Brew vX、ローカル `npm link` の Ack、syft … | `textual@<pin>` に `license: MIT`、Feluda ON、`generate --verbose` | Notice で **MIT** 表示 (従来 `(unknown)`)。stderr: `packageOverrides patched 1` |
| YYYY-MM-DD | Cozy Brew-packageOverrides-p808 | 同上 | § E: Feluda ON のまま当該行を再確認 | Notice License **MIT のまま** (Feluda で上書きされず) |

ホスト側メモを足す場合は [Cozy Brew ack-sbom-license-trace](https://github.com/stein2nd/s2j-cozy-brew/blob/main/docs/ack-sbom-license-trace.md) に短い節を追加し、上表と相互リンクします。

## よくあるパターン (macos-app + SPM) `{@sbom-trace:s-macos-app-spm}`

| 症状 | 多くの原因 | 最初の打ち手 |
| --- | --- | --- |
| 依存の `(unknown)` が多い | checkout の LICENSE が Syft SPDX ID 化されていない | §3〜5のトレース、Feluda ON。**恒久対応:** [§ P8](#sbom-trace-s-package-overrides-p8) `packageOverrides`。不要パッケージは denylist / スキャン範囲の見直し |
| 同名パッケージが複数バージョン | 複数 checkout パス、古い DerivedData | Xcode クリーン、checkouts 整理、マージ `name@version` の確認 ([ADR-003](./decisions/003-spdx-merge-and-syft.md)) |
| Copyright 列がほぼ空 | `copyrightText` 未設定が SPDX の常態 | 重要依存は `packageOverrides` の `copyright` ([§ P8](#sbom-trace-s-package-overrides-p8)) |
| ホストアプリケーションだけ License OK | `applyHostPackageLicense` のみ | 期待どおり (依存は別課題) |

## ScanCode 等を足す話との関係 `{@sbom-trace:s-scancode}`

ScanCode / Trivy は、**同じ「ファイルを読んで LICENSE を拾う」系** の別実装です。Acknowledgements は v1で **Syft + 任意 Feluda** に統一しています ([pipeline.md](./pipeline.md))。トレースで「LICENSE ファイルはあるのに SBOM が unknown」と分かったら、下記のどれを取るかが設計判断になります。**トレースなしに ScanCode を足す** と二重 SBOM になり、正本がぶれます。

* Syft バージョン、cataloger 改善、
* Feluda ルール、
* **SPDX オーバーライド層** (`packageOverrides`、P8実装済み)、
* 別ツールの **併用** (運用コスト増)

## 記録 `{@sbom-trace:s-h023}`

ホスト検証で根本原因が分かったら [test-results.md](./test-results.md) に1行 (パッケージ名、SBOM 値、checkout の有無、Feluda 効果) 追記します。ADR-008採用時は [decisions/](./decisions/) を更新します。