# S2J Acknowledgements - 設計決定 ADR-008補足 (起草): `packageOverrides` schema のみ

**状態:** 採用 (**P8**、`schema/ack.config.schema.json` に反映済み)  
**振る舞い:** [issue-package-overrides-adr-008.md](../issue-package-overrides-adr-008.md)  
**JSON Schema 正本:** 本ファイル + 同梱 `schema/ack.config.schema.json`  
**親:** [008-spm-sbom-license-and-copyright.md](./008-spm-sbom-license-and-copyright.md)

## 決定 `{@008-package-overrides-schema:s-h001}`

`pipeline.packageOverrides[]` で SPDX `packages[]` の **`licenseDeclared` / `copyrightText`** を、監査済みの値で補完します。適用は **`prepareSpdxFile`** 内、**Feluda 前** とします。

## JSON Schema 断片 (`schema/ack.config.schema.json` への追記案) `{@008-package-overrides-schema:s-h002}`

```json
"packageOverrides": {
  "type": "array",
  "items": {
    "type": "object",
    "additionalProperties": false,
    "required": ["match"],
    "properties": {
      "match": {
        "type": "object",
        "additionalProperties": false,
        "required": ["name", "version"],
        "properties": {
          "name": { "type": "string", "minLength": 1 },
          "version": { "type": "string", "minLength": 1 }
        }
      },
      "license": { "type": "string", "minLength": 1 },
      "copyright": { "type": "string", "minLength": 1 },
      "mode": {
        "type": "string",
        "enum": ["fill-unknown", "force"],
        "default": "fill-unknown"
      }
    },
    "anyOf": [
      { "required": ["license"] },
      { "required": ["copyright"] }
    ]
  }
}
```

`pipeline` オブジェクトの `properties` に上記キーを追加します。

**v1に含めないキー** (スキーマに書かない): `packageOverridesFile`。

**v1.1拡張の余地:** `match.required` を `["name"]` に緩和し、省略時 WARN をアプリケーション側で実装。

## TypeScript 型 (案) `{@008-package-overrides-schema:s-typescript}`

```ts
export type PackageOverrideMode = "fill-unknown" | "force";

export interface PackageOverrideMatch {
  name: string;
  version: string;
}

export interface PackageOverride {
  match: PackageOverrideMatch;
  license?: string;
  copyright?: string;
  mode?: PackageOverrideMode;
}

// pipeline
packageOverrides?: PackageOverride[];
```

実装時は `host-package-license.ts` から **export** する `isBlankOrUnknownSpdxLicense` を license に、`isBlankOrUnknownSpdxCopyrightText` を copyright に使用します ([issue § mode](../issue-package-overrides-adr-008.md))。

## 採用ゲート `{@008-package-overrides-schema:s-h004}`

* P8-01〜 P8-06コード / 仕様 — **完了**
* Cozy Brew でバケツ2の1件以上が Notice 表で改善 — **P8-07未**
* P8-08: Feluda ON で overrides が Notice まで残ること — [test-results.md](../test-results.md) **未**