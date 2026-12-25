# S2J Acknowledgements — npm 公開手順

v1初回公開のチェックリストです。

## 前提 `{@publish:s-h001}`

* `npm run lint` / `npm run test` / `npm run test:doctor` が green
* 手動 E2E ([e2e.md](./e2e.md)) が [test-results.md](./test-results.md) に記録済み
* [CHANGELOG.md](../CHANGELOG.md) にバージョン節を記載
* `package.json` の `version` と Git tag を一致させる。`npm run version:check:lock` が通ること (不一致時は `npm run version:sync:lock`)

## GitHub と npm は自動連動しない `{@publish:s-github-npm}`

| きっかけ | 更新されるもの | npm registry |
| --- | --- | --- |
| tag push | [dist-zip](../.github/workflows/dist-zip.yml) → zip アーティファクト | **変わらない** |
| GitHub Release 作成 | Releases ページ・説明文 | **変わらない** |
| `npm publish` | — | `latest` とパッケージページが更新される |

`0.1.1`〜`0.1.3` は GitHub のみ進み、registry に載っているのは **`0.1.0` のみ** という状態になり得ます。タグと同じバージョンを npm に載せるには、必ず **手動 `npm publish`** か **[npm-publish workflow](../.github/workflows/npm-publish.yml)** (後述) が必要です。

## private → public `{@publish:s-private-public}`

1. npm で `@s2j/acknowledgements` スコープを用意 (org が未作成なら npm に組織登録)
2. ローカルで `npm publish --access public --dry-run` を実行し `files` フィールドを確認
3. `git tag v0.1.0` (例) → push → [dist-zip workflow](../.github/workflows/dist-zip.yml) がタグで動作することを確認
4. **`npm publish --access public` (2FA)** — 省略すると npmjs.com は古い `latest` のまま

### GitHub Actions から publish (任意) `{@publish:s-github-actions-publish}`

1. [npm Access Token](https://www.npmjs.com/settings/~tokens) で **Automation** または publish 権限付き Granular Token を発行
2. リポジトリ Secret に `NPM_TOKEN` を登録
3. **tag push** で [npm-publish workflow](../.github/workflows/npm-publish.yml) が動く。**workflow_dispatch** は同じ `package.json` の version が registry にすでにある (公開済みまたは **staged**) と再 publish できず `E409` になるため、通常は tag push のみで足ります。dispatch は version を上げたあと、`npm stage approve` 前に tag publish が失敗した場合の再試行向けです
4. workflow は `npm run build` のあと `npm publish --ignore-scripts` を実行する (`npm ci --ignore-scripts` 直後の `No bin file found at dist/bin/cli.js` 警告を避ける)

## ステージ公開 `{@publish:s-h005}`

### ステージ公開と `0.0.0-stage` `{@publish:s-stage}`

npm が [Staged publishing](https://docs.npmjs.com/staged-publishing/) を使うと、**新規パッケージ名だけ**が先に公開され、README は *Temporary Holding Version*、`latest` は **`0.0.0-stage`** になります。中身はプレースホルダーで、**実バージョン (例: 0.1.0) は承認まで registry に載りません**。

| 見え方 | 意味 |
| --- | --- |
| npm ページがほぼ空・`0.0.0-stage` | 名前確保用。正常 (初回のよくある状態) |
| `npm view @s2j/acknowledgements` が `404` / Not found | 本番 tarball は未承認の可能性大 |
| リポジトリの `0.1.0` | ローカル/Git の正。npm と一致させるには承認または `npm publish` |

### 承認手順 (ステージ済みのとき) `{@publish:s-h007}`

npm CLI **11.15+**、Node **22.14+** 推奨。

```zsh
npm login
npm stage list @s2j/acknowledgements
npm stage view <stage-id>          # メタデータ確認
npm stage download <stage-id>      # tarball をローカル検査 (任意)
npm pack --dry-run                 # リポジトリ側の files 一覧と突合
npm stage approve <stage-id>       # 2FA。承認後に0.1.0等が公開される
```

npmjs.com: アカウント → **Staged Packages** から同じ承認ができます。

承認後の確認:

```zsh
npm view @s2j/acknowledgements version --prefer-online
npm view @s2j/acknowledgements dist-tags --prefer-online
```

公開直後は registry / npmjs.com の反映に数分かかることがあります。CLI が古い `latest` を返すときは `--prefer-online` を付けてください。

ステージを使わず **直接** 公開する場合は、承認待ちのステージとバージョンが衝突しないよう `npm stage list` で確認してから `npm publish --access public` してください。

## 同梱物 `{@publish:s-h008}`

`package.json` の `files` に含まれるもの:

* `dist/`、`presets/`、`schema/`、`config/`、`README.md`、`LICENSE`

ホスト向けの設定例はリポジトリ内 `examples/` (npm tarball には含めない)。

## 公開後 `{@publish:s-h009}`

* ホスト ([S2J Cozy Brew](https://github.com/stein2nd/s2j-cozy-brew) 等) で `npm install -D @s2j/acknowledgements@<version>` をピン
* [examples/cozy-brew](../examples/cozy-brew/) / [examples/wordpress-plugin](../examples/wordpress-plugin/) を参照して `ack.config.json` を配置
