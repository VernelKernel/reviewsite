import { describe, expect, it } from "vitest";
import { personalRecordNote } from "../intake/personal";
import { inclusionReceiptNotice, inclusionRequestNotice, reviewCreatedNotice } from "./review-notices";

describe("review notices", () => {
  it("confirms a community review and points the reviewer back", () => {
    const notice = reviewCreatedNotice({ title: "Hades", reviewUrl: "https://frame.example/games/hades/reviews/ada" });
    expect(notice.subject).toBe("Your review of Hades is on Frame");
    expect(notice.text).toContain("now part of the record on Frame");
    expect(notice.text).toContain("Come back to read how other people saw this work");
    expect(notice.text).toContain("https://frame.example/games/hades/reviews/ada");
  });

  it("tells the reviewer they can move a personal review onto the library title", () => {
    const notice = inclusionReceiptNotice({ title: "Pocket Myth", accountUrl: "https://frame.example/dashboard" });
    expect(notice.text).toContain("separate from the community tally");
    expect(notice.text).toContain("Your enjoyment, execution, and written review move onto that title");
    expect(notice.text).toContain("The library keeps the title, platform, and genre");
    expect(notice.text).toContain("Adding a title takes some time");
    expect(notice.html).not.toContain("<script");
  });

  it("escapes a title in the inbox request", () => {
    const notice = inclusionRequestNotice({
      title: "A <game> & more",
      kind: "Game",
      platform: null,
      genre: "Role-playing",
      email: "ada@example.com",
      reviewUrl: "https://frame.example/review/1",
    });
    expect(notice.html).toContain("A &lt;game&gt; &amp; more");
    expect(notice.text).toContain("Platform: Not specified");
    expect(notice.text).toContain("ada@example.com");
  });

  it("keeps a personal record note on the account", () => {
    expect(personalRecordNote(false)).toContain("separate from the community tally");
    expect(personalRecordNote(true)).toContain("You asked us to add this title");
  });
});
