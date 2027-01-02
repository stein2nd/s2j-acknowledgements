# S2J Acknowledgements — 手動 E2E (onot あり)

リポジトリ自動テストでは onot / Syft を必須にしません。初回リリース前に **1回 green** を記録する手順です。

## 前提 `{@e2e:s-h001}`

* macOS または Linux、Node v22+
* `brew install syft` (または同等)
* Python v3.11+

## 手順 `{@e2e:s-h002}`

```zsh
cd /path/to/s2j-acknowledgements
npm ci
# prepare で dist ができるため、以降の npm run build は省略可

DIR="$(mktemp -d)"
cd "${DIR}"
cp "${OLDPWD}/test/fixtures/ack-dir.config.json" ack.config.json

node "${OLDPWD}/dist/bin/cli.js" init --preset dir --cwd .
node "${OLDPWD}/dist/bin/cli.js" doctor --config ack.config.json --cwd .
node "${OLDPWD}/dist/bin/cli.js" generate --config ack.config.json --cwd .
```

**期待:**

* `doctor`: syft / onot が OK (WARN のみなら exit `0`)。`macos-app` / `ios-app` フルモードでは **OSS Notice title** 行も表示 ([cli.md](./cli.md))
* `generate`: exit `0`。`engine: onot` (fixture デフォルト): `build/oss-notice/ACKNOWLEDGEMENTS.test.md`。**`oss-notice`:** 同 stem の **`ACKNOWLEDGEMENTS.test.notice.json`** 必須 + 移行期 `.md` ([ADR-010](./decisions/010-notice-runtime-payload.md))

**Notice 製品名 (任意):** `npm test` の `notice-document-name`、`project-yml-target` が XcodeGen、plist fixture を検証します。実ホストでの `noticeProductNameRef` は [usage.md](./usage.md) と [test-results.md](./test-results.md) に記録します。

## 記録 `{@e2e:s-h003}`

成功したら [test-results.md](./test-results.md) に1行追記します (日付、環境、exit code、成果物パス)。本リポジトリは2026-11-12に `dir` で記録済みです。

**ホスト:** 手順のホストは **mktemp の一時ディレクトリ** であり、[S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 等の実リポジトリではありません。実アプリケーション統合は [usage.md](./usage.md) を参照します。
