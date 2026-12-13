#!/usr/bin/env node
/**
 * Populate stein2nd/syft fork docs_mod/ (S2J downstream docs + lint:docs).
 * Run from any cwd:
 *   node /path/to/s2j-acknowledgements/scripts/bootstrap-syft-docs-mod.mjs
 *   SYFT_ROOT=~/GitHub/syft node scripts/bootstrap-syft-docs-mod.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultSyftRoot = resolve(__dirname, "..", "..", "syft");
const syftRoot = resolve(process.env.SYFT_ROOT ?? defaultSyftRoot);
const root = join(syftRoot, "docs_mod");

const files = {
  "package.json": `{
  "name": "@s2j/syft-docs-mod",
  "private": true,
  "description": "S2J downstream documentation for stein2nd/syft (not distributed with the syft binary).",
  "license": "GPL-3.0-or-later",
  "engines": {
    "node": ">=22"
  },
  "scripts": {
    "lint:docs": "s2j-docs-linter ./*.md ./**/*.md",
    "docs:heading-tags": "python3 scripts/apply-heading-tags.py"
  },
  "devDependencies": {
    "@s2j/docs-linter": "^1.0.39"
  }
}
`,
  ".textlintrc.json": `{
  "extends": ["./node_modules/@s2j/docs-linter/presets/base/.textlintrc.base.json"],
  "plugins": {},
  "filters": {
    "allowlist": {
      "allow": [
        "/\\\\s>\\\\s/",
        "/エントリー/",
        "/エントリ/",
        "/(?<!プ)レイヤー/",
        "/(?<!プレ)レイヤ(?!ー)/",
        "/ローダー/",
        "/スクロール/",
        "/ロールバック/",
        "/@wordpress\\\\/[a-zA-Z0-9@._/-]*/i",
        "/[.。]\\\\s*「/u"
      ]
    }
  },
  "rules": {
    "preset-wp-docs-ja": true
  }
}
`,
  ".npmrc": `# npm 12+ defaults allow-git=none; @s2j/docs-linter pulls a transitive GitHub dep.
allow-git=all
`,
  ".gitignore": `node_modules/
package-lock.json
`,
  "README.md": `# stein2nd/syft — docs_mod (S2J 下流専用)

このディレクトリは **[stein2nd/syft](https://github.com/stein2nd/syft)**（fork）向けの **設計メモ・実測・上流向け PR 下書き** の置き場です。

**[anchore/syft](https://github.com/anchore/syft)（上流）の公式ドキュメントではありません。** リリースバイナリにも同梱しません。

## ドキュメント品質ゲート

\`\`\`zsh
cd docs_mod
npm install
npm run lint:docs
\`\`\`

## 姉妹リポジトリ

| リポジトリ | 役割 |
| --- | --- |
| [s2j-acknowledgements](https://github.com/stein2nd/s2j-acknowledgements) | \`generate\` で \`syft\` を子プロセス呼び出し |
| [s2j-cozy-brew](https://github.com/stein2nd/s2j-cozy-brew) 等 | 実ホスト trace |

Ack: [sbom-license-copyright-trace.md](https://github.com/stein2nd/s2j-acknowledgements/blob/main/docs/sbom-license-copyright-trace.md)、[ADR-008](https://github.com/stein2nd/s2j-acknowledgements/blob/main/docs/decisions/008-spm-sbom-license-and-copyright.md)。

## 目次

| パス | 内容 |
| --- | --- |
| [decisions/](./decisions/) | fork 上の設計決定 (ADR) 草案 |
| [integration/s2j-acknowledgements.md](./integration/s2j-acknowledgements.md) | Ack 連携・検証 |
| [test-results.md](./test-results.md) | 手動実測ログ |
| [upstream-pr/](./upstream-pr/) | anchore/syft 向け PR 下書き |

## 運用

* 実験中の長文は上流 \`README.md\` ではなくここに書く。
* 上流向け PR にはコードと短い説明のみ。詳細は \`upstream-pr/\` から抜粋。
* \`docs_mod/**\` は上流同期時のコンフlictを避けるため、Go 本体とは分離する。
`,
  "decisions/README.md": `# stein2nd/syft — 設計決定 (ADR, docs_mod)

fork 上の **決定事項** を短文で残します。Notice パイプライン全体は [s2j-acknowledgements](https://github.com/stein2nd/s2j-acknowledgements) と対で読みます。

| ID | タイトル | 状態 |
| --- | --- | --- |
| [001](./001-notice-filesystem-enrichment.md) | Notice 向け filesystem enrichment (License / Copyright) | **草案** |

上流向け PR で採用されたら、anchore/syft 側の慣習に合わせて要約を移し、本表は「移行済み」リンクに更新します。
`,
  "decisions/001-notice-filesystem-enrichment.md": `# stein2nd/syft — ADR-001 (docs_mod): Notice 向け filesystem enrichment

**状態:** 草案  
**日付:** 2026-12-12  
**関連:** [s2j-acknowledgements ADR-008](https://github.com/stein2nd/s2j-acknowledgements/blob/main/docs/decisions/008-spm-sbom-license-and-copyright.md)

## 決定（案）

1. **タイミング:** package catalog 後〜SPDX 出力前。言語非依存の enrichment（Primary Evidence 横の LICENSE、レイアウトヒント \`checkouts/<name>/\` 等）。
2. **フラグ:** デフォルト **OFF**。CLI / 設定で有効化。best effort・Notice 用であることをドキュメントに明記。
3. **Copyright:** 同一 LICENSE 読取から抽出。SPDX \`copyrightText\` はフラグ ON 時のみ埋める。
4. **Ack:** \`pipeline.packageOverrides\` は監査層として維持（手動が優先）。

## 未決

* フラグ名、マージ前 / 後の適用点  
* 上流向け PR の分割単位
`,
  "integration/s2j-acknowledgements.md": `# Ack 連携 (s2j-acknowledgements)

## Syft の解決

Ack は \`tools.syftPath\`（未設定時は \`which("syft")\`）で解決（\`src/lib/syft-path.ts\`）。fork ビルドは config にビルドパスを書くか PATH を先頭に差す。

## 検証の段階

1. fork \`syft scan\` + \`jq\`（partial / checkouts）
2. \`npx s2j-acknowledgements generate --verbose --keep-intermediate\`
3. ホスト（Cozy Brew 等）の Notice 表

## 追加フラグ

enrichment 用オプションは \`ack.config.json\` の \`syft.extraArgs\` から渡せる（実装後）。
`,
  "test-results.md": `# stein2nd/syft — 手動実測 (docs_mod)

| 日付 | ホスト / 条件 | 操作 | 結果 |
| --- | --- | --- | --- |
| （追記） | | | |

Ack 側の正本: [s2j-acknowledgements test-results.md](https://github.com/stein2nd/s2j-acknowledgements/blob/main/docs/test-results.md)
`,
  "upstream-pr/README.md": `# anchore/syft 向け PR 下書き

* PR 本文ドラフト、チェックリストをここに置く。
* マージ対象は **Go コード + 短い上流向け説明**。\`docs_mod/**\` は通常 PR に含めない。
`,
};

const dirs = ["decisions", "integration", "upstream-pr"];

async function main() {
  await mkdir(root, { recursive: true });
  for (const d of dirs) {
    await mkdir(join(root, d), { recursive: true });
  }
  for (const [rel, content] of Object.entries(files)) {
    const path = join(root, rel);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content, "utf8");
    console.log("wrote", path);
  }
  console.log(`\nDone. SYFT_ROOT=${syftRoot}`);
  console.log("Next: cd", root, "&& npm install && npm run lint:docs");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
