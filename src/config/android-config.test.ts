import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import appConfig, {
  ANDROID_PACKAGE_STATUS,
  APPLICATION_DISPLAY_NAME,
  PROVISIONAL_ANDROID_PACKAGE,
} from "../../app.config";

describe("android configuration", () => {
  it("keeps one provisional application id and an installable APK profile", () => {
    expect(ANDROID_PACKAGE_STATUS).toBe("provisional");
    expect(appConfig.android?.package).toBe(PROVISIONAL_ANDROID_PACKAGE);
    expect(appConfig.name).toBe(APPLICATION_DISPLAY_NAME);
    expect(appConfig.extra).toMatchObject({ releaseBuildAllowed: false });
    const plugins = appConfig.plugins ?? [];
    expect(plugins).toContainEqual(["expo-sqlite", { useSQLCipher: true }]);
    const eas = JSON.parse(readFileSync("eas.json", "utf8")) as {
      build: Record<string, { android?: { buildType?: string } }>;
    };
    expect(eas.build.production).toBeUndefined();
    expect(eas.build.development?.android?.buildType).toBe("apk");
    expect(eas.build.preview?.android?.buildType).toBe("apk");
  });
});
