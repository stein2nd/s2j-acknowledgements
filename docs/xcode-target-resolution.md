# S2J Acknowledgements - Xcode ターゲット解決

`macos-app` および `ios-app` プリセットで Release 系 `.app` を見つける手順です。
**ホストプロジェクトルート** は [cli.md](./cli.md) に従い `--cwd` (デフォルト `process.cwd()`) です。`ack.config.json` は通常このルートに置きます。`package.json` がないホスト (例: WordPress のみ) でも、`ack.config.json` + `--cwd` で運用します。

## 優先順位 `{@xcode-target-resolution:s-h001}`

解決は下記の順で試み、**最初に成功した方法** を採用します。

| 順位 | 手段 | 用途 |
| --- | --- | --- |
| 1 | 明示パス | CI、再現性 |
| 2 | `xcodebuild -showBuildSettings` | ビルド直後のローカル |
| 3 | DerivedData の glob | ローカル (フォールバック) |
| 4 | `mdfind` (限定) | 最終手段 (v1では任意実装) |

## 1. 明示パス `{@xcode-target-resolution:s1}`

下記のいずれかが設定されていれば、他を試しません。

* `ack.config.json` の `xcode.appPath`
* 環境変数 `ACK_APP`
* CLI `--app`

パスは `.app` ディレクトリを指す必要があります (ファイルでないこと)。

### iOS (`ios-app`) と `-sdk` `{@xcode-target-resolution:s-ios-ios-app-sdk}`

`preset: ios-app` のとき、`xcodebuild -showBuildSettings` に **`-sdk iphonesimulator`** (または `iphoneos`) を付与します。`xcode.sdk` は schema 上 optional ですが、`ios-app` の同梱 defaults では `iphonesimulator` を入れます。`macos-app` では `sdk` を付けず、設定に `sdk` があっても無視します (`doctor` WARN)。

`-destination` は v1では未対応とします。不足時は [明示パス](#1-明示パス-xcode-target-resolutions1) を使います。

## 2. xcodebuild `{@xcode-target-resolution:s2}`

### 前提 `{@xcode-target-resolution:s-h005}`

* ルート付近に `ack.config.json` の `xcode.project` または自動検出した `*.xcodeproj`
* `xcode.scheme` (未指定時はプリセットまたは単一 Scheme 推論 — 複数ある場合は設定必須)

### コマンド (概念) `{@xcode-target-resolution:s-h006}`

```zsh
xcodebuild \
  -project "${PROJECT}" \
  -scheme "${SCHEME}" \
  -configuration "${CONFIGURATION}" \
  -showBuildSettings
```

### 取得する設定 `{@xcode-target-resolution:s-h007}`

| キー | 用途 |
| --- | --- |
| `BUILT_PRODUCTS_DIR` | Products ディレクトリ |
| `WRAPPER_NAME` または `FULL_PRODUCT_NAME` | `.app` 名 |

結合: `${BUILT_PRODUCTS_DIR}/${WRAPPER_NAME}`

`project.yml` (XcodeGen) のみで `.xcodeproj` がない場合は、生成済み `*.xcodeproj` の存在を前提とするか、Scheme 名から DerivedData にフォールバックします (ホスト README に「先に xcodegen / ビルドを実行」と記載)。

## 3. DerivedData glob `{@xcode-target-resolution:s3}`

### パスパターン (草案) `{@xcode-target-resolution:s-h009}`

```text
~/Library/Developer/Xcode/DerivedData/<DerivedDataFolder>/Build/Products/<CONFIGURATION>/*.app
```

`macos-app` では `<CONFIGURATION>` は通常 `Release` です。`ios-app` では `Release-iphonesimulator` または `Release-iphoneos` などです ([ios-app-preset.md](./ios-app-preset.md))。

`<DerivedDataFolder>` の推定:

* `*.xcodeproj` のプロジェクト名
* `project.yml` の `name` (yaml パース — 依存 `yaml` は許容)
* `xcode.productName` と組み合わせ

### 複数ヒット時 `{@xcode-target-resolution:s-h010}`

| 戦略 | 説明 |
| --- | --- |
| `productName` 一致 | `CozyBrewApp.app` で絞る |
| mtime 最新 | 同一条件で複数残る場合 |
| 失敗 | 2件以上で識別不能なら exit `2` とし、明示パスを促す |

## 4. mdfind (任意) `{@xcode-target-resolution:s4}`

```zsh
mdfind 'kMDItemFSName == "CozyBrewApp.app"'
```

単独では **古いビルド** を拾うため、パスに `Build/Products/Release` を含むものに限定します。
v1では DerivedData glob が十分なら **未実装でもよい** とします。

## SPM checkouts パス (マージ用) `{@xcode-target-resolution:s-spm-checkouts}`

`.app` 解決と独立に、`spm-checkouts` マージ用ディレクトリを探します。

### 優先 `{@xcode-target-resolution:s-h013}`

DerivedData フォルダー内: `.../SourcePackages/checkouts`

### フォールバック `{@xcode-target-resolution:s-h014}`

リポジトリ内 `.build/checkouts` (SwiftPM ローカルビルド): 存在すれば追加スキャン。

## `project.yml` 手がかり `{@xcode-target-resolution:s-project-yml}`

XcodeGen プロジェクトでは、下記を読み取ります (ベストエフォート)。

| キー | 用途 |
| --- | --- |
| `name` | DerivedData 接頭辞の推定 |
| `targets.*.scheme` / ターゲット名 | Scheme 推論 |

パース失敗時は `xcode.scheme` の明示設定にフォールバックします。

**Notice 製品名 (Display Name):** `.app` 解決とは別責務です。[ADR-007](./decisions/007-notice-product-name-resolution.md) が `noticeProductNameRef` で `project.yml` / plist から `CFBundleDisplayName` を読みます。実装は [`project-yml-target.ts`](../src/application/xcode/project-yml-target.ts) (`readXcodegenDisplayName` / `readPlistDisplayName`)。`project.yml` のトップ `name:` だけを読む DerivedData 補助は [上表](#xcode-target-resolution-s-project-yml) のままです。

## 失敗時メッセージ `{@xcode-target-resolution:s-h016}`

stderr に下記を含めます。

1. 試した解決手段の一覧
2. 推奨: Release ビルド後に再実行、`--app` / `ACK_APP` の指定
3. `ack:doctor` とは別問題であること (ツールはそろっていても `.app` がない場合)

## CI 推奨 `{@xcode-target-resolution:s-ci}`

GitHub Actions 等では **ビルドステップの直後** に `xcodebuild -showBuildSettings` が最も安定します。
artifact として `.app` パスを env に書き、`ACK_APP` を渡す方式も有効です。
