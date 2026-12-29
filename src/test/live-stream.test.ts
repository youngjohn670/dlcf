import { describe, expect, it } from "vitest";
import { getYouTubeDetails } from "@/pages/LiveStream";

describe("YouTube live stream links", () => {
  it("recognizes a specific broadcast video URL", () => {
    expect(getYouTubeDetails("https://youtu.be/abcDEF_1234")).toEqual({ videoId: "abcDEF_1234" });
  });

  it("recognizes a channel ID URL", () => {
    expect(getYouTubeDetails("https://www.youtube.com/channel/UC1234567890123456789012")).toEqual({
      channelId: "UC1234567890123456789012",
    });
  });

  it("recognizes a YouTube channel handle URL", () => {
    expect(getYouTubeDetails("https://www.youtube.com/@dlcffuw/live")).toEqual({ channelHandle: "dlcffuw" });
  });

  it("rejects links from other websites", () => {
    expect(getYouTubeDetails("https://example.com/@dlcffuw")).toBeNull();
  });
});