export const PRESET_NAMES = ["macos-app", "ios-app", "wordpress", "dir"] as const;
export type PresetName = (typeof PRESET_NAMES)[number];

export const XCODE_APP_PRESETS = ["macos-app", "ios-app"] as const;
export type XcodeAppPreset = (typeof XCODE_APP_PRESETS)[number];

export function isPresetName(value: string): value is PresetName {
  return (PRESET_NAMES as readonly string[]).includes(value);
}

export function isXcodeAppPreset(value: string | undefined): value is XcodeAppPreset {
  return value === "macos-app" || value === "ios-app";
}
