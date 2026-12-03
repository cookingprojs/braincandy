import { describe, expect, it } from "vitest";
import { parsePlaylist } from "./playlist";

describe("parsePlaylist", () => {
  it("plays known services inside the reader", () => {
    expect(parsePlaylist("https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO?si=abc")).toMatchObject({
      service: "spotify",
      embed: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO",
    });
    expect(parsePlaylist("https://www.youtube.com/playlist?list=PL123abc")?.embed).toBe(
      "https://www.youtube-nocookie.com/embed/videoseries?list=PL123abc",
    );
    expect(parsePlaylist("https://youtu.be/dQw4w9WgXcQ")?.embed).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(parsePlaylist("https://music.apple.com/us/playlist/halloween/pl.123")?.embed).toBe(
      "https://embed.music.apple.com/us/playlist/halloween/pl.123",
    );
  });

  it("opens any other https link, and refuses anything else", () => {
    expect(parsePlaylist("https://example.com/my-mix")).toMatchObject({ service: "link", embed: null });
    expect(parsePlaylist("http://open.spotify.com/playlist/abc")).toBeNull();
    expect(parsePlaylist("javascript:alert(1)")).toBeNull();
    expect(parsePlaylist("not a link")).toBeNull();
  });
});
