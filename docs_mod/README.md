# S2J Acknowledgements - docs_mod (起草用)

確定した仕様の正本は [`../docs/`](../docs/) です。索引は [`../docs/specs.md`](../docs/specs.md) です。

このディレクトリは、**仕様の改訂案** と、**起草から正本に移行した際のリダイレクト** に使います。

## Issue #2 (ADR-006: `onot.yaml.example` 正本) — 正本 `{@docs_mod_readme:s-h001}`

| トピック | 正本 (`docs/`) |
| --- | --- |
| ADR-006 (Acknowledgements 側、フェーズ C) | [decisions/006-onot-yaml-sync.md](../docs/decisions/006-onot-yaml-sync.md) |
| presets 同期節 | [presets.md](../docs/presets.md) (`{@presets:s-onot-yaml-sync}`) |
| `onot.yaml.example` (4ファイル) | `presets/{macos-app,ios-app,wordpress,shared}/` |

**GitHub:** [s2j-acknowledgements#2](https://github.com/stein2nd/s2j-acknowledgements/issues/2)

## Issue #1 (ios-app / Android-app) — 正本 `{@docs_mod_readme:s-issue-ios-app-android-app}`

| トピック | 正本 (`docs/`) |
| --- | --- |
| `ios-app` preset | [ios-app-preset.md](../docs/ios-app-preset.md) |
| ADR004 | [decisions/004-ios-app-preset.md](../docs/decisions/004-ios-app-preset.md) |
| `android-app` Backlog | [status.md](../docs/status.md) (`{@status:s-backlog-preset-android-app}`) |

## Notice 製品名リゾルバ (ADR-007) — 正本 `{@docs_mod_readme:s-notice-adr-007}`

| トピック | 正本 (`docs/`) |
| --- | --- |
| ADR-007 | [decisions/007-notice-product-name-resolution.md](../docs/decisions/007-notice-product-name-resolution.md) |
| Issue / 受け入れ | [issue-notice-product-name-resolution.md](../docs/issue-notice-product-name-resolution.md) |

実装: [implementation.md](../docs/implementation.md) フェーズ7 (P7) — **完了** (v0.3.x)。

## ADR-008案 C (`packageOverrides`) — 正本 `{@docs_mod_readme:s-adr-008-c-packageoverrides}`

| トピック | 正本 (`docs/`) |
| --- | --- |
| Issue / P8 / パイプライン | [issue-package-overrides-adr-008.md](../docs/issue-package-overrides-adr-008.md) |
| schema | [decisions/008-package-overrides-schema.md](../docs/decisions/008-package-overrides-schema.md) |
| 親 ADR | [decisions/008-spm-sbom-license-and-copyright.md](../docs/decisions/008-spm-sbom-license-and-copyright.md) |

実装: [implementation.md](../docs/implementation.md) フェーズ8— **P8-01〜06完了**、P8-07/08実ホスト待ち。

## 起草ファイル (リダイレクト) `{@docs_mod_readme:s-h005}`

| ファイル | 内容 |
| --- | --- |
| [issue-1-ios-app-preset.md](./issue-1-ios-app-preset.md) | → `docs/ios-app-preset.md` |
| [decisions/004-ios-app-preset.md](./decisions/004-ios-app-preset.md) | → `docs/decisions/004-ios-app-preset.md` |
| [issue-1-android-app-out-of-scope.md](./issue-1-android-app-out-of-scope.md) | → `docs/status.md` Backlog |
| [issue-2-onot-yaml-presets-adr-006.md](./issue-2-onot-yaml-presets-adr-006.md) | → ADR-006 + presets 節 |
| [decisions/006-onot-yaml-sync.md](./decisions/006-onot-yaml-sync.md) | → `docs/decisions/006-onot-yaml-sync.md` |
| [issue-notice-product-name-resolution.md](./issue-notice-product-name-resolution.md) | → `docs/issue-notice-product-name-resolution.md` |
| [decisions/007-notice-product-name-resolution.md](./decisions/007-notice-product-name-resolution.md) | → `docs/decisions/007-notice-product-name-resolution.md` |
| [issue-package-overrides-adr-008.md](./issue-package-overrides-adr-008.md) | → `docs/issue-package-overrides-adr-008.md` |
| [decisions/008-package-overrides-schema.md](./decisions/008-package-overrides-schema.md) | → `docs/decisions/008-package-overrides-schema.md` |