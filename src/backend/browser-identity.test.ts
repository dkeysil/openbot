import { describe, expect, it } from "vitest";
import {
  browserClientHints,
  browserDefaultClientHints,
  browserHighEntropyClientHints,
  sessionBrowserUserAgent,
} from "./browser-identity";

describe("browser identity", () => {
  it("removes the app and Electron tokens and pins the patch version", () => {
    const userAgent =
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) OpenBot/0.96.5 Chrome/156.0.8078.149 Electron/45.8.0 Safari/537.36";

    expect(sessionBrowserUserAgent(userAgent)).toBe(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
    );
  });

  it("sends the low-entropy brand list with the GREASE brand first on an even major version", () => {
    expect(browserClientHints("156.0.8078.149", "linux")).toEqual({
      "Sec-CH-UA": '"Not:A-Brand";v="8", "Chromium";v="156"',
      "Sec-CH-UA-Mobile": "?0",
      "Sec-CH-UA-Platform": '"Linux"',
    });
    expect(browserClientHints("157.0.8078.149", "linux")["Sec-CH-UA"]).toBe('"Chromium";v="157", "Not-A.Brand";v="99"');
  });

  it("sends the full version, model, and an empty Linux platform version by default", () => {
    expect(
      browserDefaultClientHints({
        chromeVersion: "156.0.8078.149",
        platform: "linux",
        arch: "x64",
        systemVersion: "6.8.0",
      }),
    ).toEqual({
      "Sec-CH-UA-Full-Version": '"156.0.8078.149"',
      "Sec-CH-UA-Model": '""',
      "Sec-CH-UA-Platform-Version": '""',
    });
  });

  it("names the host platform version and architecture only when a page asks", () => {
    const hints = browserHighEntropyClientHints({
      chromeVersion: "156.0.8078.149",
      platform: "darwin",
      arch: "arm64",
      systemVersion: "15.2.0",
    });

    expect(hints["Sec-CH-UA-Platform-Version"]).toBe('"15.2.0"');
    expect(hints["Sec-CH-UA-Arch"]).toBe('"arm"');
    expect(hints["Sec-CH-UA-Bitness"]).toBe('"64"');
    expect(hints["Sec-CH-UA-Full-Version-List"]).toBe('"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.149"');
  });
});
