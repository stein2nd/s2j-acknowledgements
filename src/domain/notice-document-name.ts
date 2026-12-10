import type { AckConfig, NoticeProductNameRef } from "./ack-config.js";
import {
  readPlistDisplayName,
  readXcodegenDisplayName,
} from "../application/xcode/project-yml-target.js";
import { SPDX_GENERIC_DOCUMENT_NAME, spdxDocumentNameFromProductName } from "./spdx-anonymize.js";

export type NoticeDocumentNameSource =
  | "pipeline.noticeProductName"
  | "pipeline.noticeProductNameRef.xcodegen-display-name"
  | "pipeline.noticeProductNameRef.plist"
  | "xcode.productName"
  | "generic";

export type NoticeDocumentNameResolution = {
  documentName: string;
  isGeneric: boolean;
  source: NoticeDocumentNameSource;
  /** Ref was present alongside a literal `noticeProductName`. */
  refIgnoredBecauseLiteral?: boolean;
  /** Ref was evaluated but did not yield a name. */
  refFailed?: boolean;
  /** Human-readable ref failure for `warn:` (one line). */
  refFailureMessage?: string;
};

export type ResolveNoticeDocumentNameContext = {
  hostRoot: string;
};

export const NOTICE_GENERIC_NAME_HINT =
  "set pipeline.noticeProductName, pipeline.noticeProductNameRef (macos-app/ios-app), or xcode.productName for a product-specific OSS Notice title";

function resolveRef(
  hostRoot: string,
  ref: NoticeProductNameRef,
  config: AckConfig,
):
  | { ok: true; documentName: string; source: NoticeDocumentNameSource }
  | { ok: false; message: string } {
  if (ref.from === "xcodegen-display-name") {
    const r = readXcodegenDisplayName(hostRoot, config.xcode?.scheme);
    if (!r.ok) {
      return {
        ok: false,
        message: `noticeProductNameRef (xcodegen-display-name): ${r.reason}`,
      };
    }
    return {
      ok: true,
      documentName: r.displayName,
      source: "pipeline.noticeProductNameRef.xcodegen-display-name",
    };
  }
  const r = readPlistDisplayName(hostRoot, ref.path, ref.key ?? "CFBundleDisplayName");
  if (!r.ok) {
    return { ok: false, message: `noticeProductNameRef (plist): ${r.reason}` };
  }
  return {
    ok: true,
    documentName: r.displayName,
    source: "pipeline.noticeProductNameRef.plist",
  };
}

/** Resolve SPDX document / onot Notice title from host config (ADR-007). */
export function resolveNoticeDocumentName(
  config: AckConfig,
  ctx: ResolveNoticeDocumentNameContext,
): NoticeDocumentNameResolution {
  const ref = config.pipeline?.noticeProductNameRef;
  const explicit = config.pipeline?.noticeProductName?.trim();

  if (explicit && ref) {
    return {
      documentName: explicit,
      isGeneric: false,
      source: "pipeline.noticeProductName",
      refIgnoredBecauseLiteral: true,
    };
  }

  if (explicit) {
    return {
      documentName: explicit,
      isGeneric: false,
      source: "pipeline.noticeProductName",
    };
  }

  if (ref) {
    const resolved = resolveRef(ctx.hostRoot, ref, config);
    if (resolved.ok) {
      return {
        documentName: resolved.documentName,
        isGeneric: false,
        source: resolved.source,
      };
    }
    const productName = config.xcode?.productName?.trim();
    if (productName) {
      return {
        documentName: spdxDocumentNameFromProductName(productName),
        isGeneric: false,
        source: "xcode.productName",
        refFailed: true,
        refFailureMessage: resolved.message,
      };
    }
    return {
      documentName: SPDX_GENERIC_DOCUMENT_NAME,
      isGeneric: true,
      source: "generic",
      refFailed: true,
      refFailureMessage: resolved.message,
    };
  }

  const productName = config.xcode?.productName?.trim();
  if (productName) {
    return {
      documentName: spdxDocumentNameFromProductName(productName),
      isGeneric: false,
      source: "xcode.productName",
    };
  }

  return {
    documentName: SPDX_GENERIC_DOCUMENT_NAME,
    isGeneric: true,
    source: "generic",
  };
}

export function emitNoticeDocumentNameWarnings(resolution: NoticeDocumentNameResolution): void {
  if (resolution.refIgnoredBecauseLiteral) {
    console.error("warn: noticeProductNameRef ignored because pipeline.noticeProductName is set");
  }
  if (resolution.refFailed && resolution.refFailureMessage) {
    console.error(`warn: ${resolution.refFailureMessage}`);
  }
  if (resolution.isGeneric) {
    console.error(
      `warn: SPDX document name is generic (${SPDX_GENERIC_DOCUMENT_NAME}); ${NOTICE_GENERIC_NAME_HINT}`,
    );
  }
}

/** @deprecated Use emitNoticeDocumentNameWarnings for ADR-007 warn table. */
export function warnIfGenericNoticeDocumentName(resolution: NoticeDocumentNameResolution): void {
  emitNoticeDocumentNameWarnings(resolution);
}

export function formatNoticeDocumentNameDetail(resolution: NoticeDocumentNameResolution): string {
  const parts: string[] = [];
  if (resolution.isGeneric) {
    parts.push(`generic ${SPDX_GENERIC_DOCUMENT_NAME}; ${NOTICE_GENERIC_NAME_HINT}`);
  } else {
    parts.push(`${resolution.documentName} (source: ${resolution.source})`);
  }
  if (resolution.refIgnoredBecauseLiteral) {
    parts.push("noticeProductNameRef ignored (literal noticeProductName set)");
  }
  if (resolution.refFailed && resolution.refFailureMessage) {
    parts.push(resolution.refFailureMessage);
  }
  return parts.join("; ");
}
