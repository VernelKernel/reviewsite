import { describe, expect, it } from "vitest";
import { exactTitleIds, onPlatform, steamCoversPlatform } from "./platform-match";

const remake = { id: "remake", title: "The Legend of Zelda: Ocarina of Time Remake", platformSlugs: ["switch-2"] };
const original = { id: "original", title: "The Legend of Zelda: Ocarina of Time", platformSlugs: ["switch"] };
const pcPort = { id: "pc", title: "Hades", platformSlugs: ["pc"] };

describe("platform title match", () => {
  it("keeps an exact title on the platform the reviewer played", () => {
    const hits = onPlatform("switch-2", [remake, original, pcPort]);
    expect(exactTitleIds("legend of zelda ocarina of time remake", hits)).toEqual(["remake"]);
    expect(steamCoversPlatform("switch-2")).toBe(false);
  });

  it("does not treat a similar title or a Steam hit as the Switch 2 game", () => {
    const hits = onPlatform("switch-2", [original, { id: "steam", title: "The Legend of Zelda: Ocarina of Time Remake", platformSlugs: ["pc"] }]);
    expect(exactTitleIds("legend of zelda ocarina of time remake", hits)).toEqual([]);
  });

  it("treats Steam as the PC platform", () => {
    const hits = onPlatform("pc", [pcPort, remake]);
    expect(exactTitleIds("hades", hits)).toEqual(["pc"]);
    expect(steamCoversPlatform("pc")).toBe(true);
  });

  it("holds two exact titles on the same platform", () => {
    const hits = onPlatform("pc", [pcPort, { id: "other", title: "Hades", platformSlugs: ["pc"] }]);
    expect(exactTitleIds("hades", hits)).toEqual(["pc", "other"]);
  });
});