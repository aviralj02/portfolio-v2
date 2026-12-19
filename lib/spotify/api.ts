import { unstable_cache } from "next/cache";

import { getNowPlaying } from "./spotify";
import { Artist, SpotifyData } from "./spotify-types";

import "server-only";

/**
 * Every poll, from every open tab, lands here. One Spotify call per window
 * per server instance keeps the app far below Spotify's rolling 30-second
 * limit however many people are watching the tile.
 */
const FRESH_MS = 5_000;

let last: { data: SpotifyData; at: number } | null = null;
let inFlight: Promise<SpotifyData> | null = null;
let blockedUntil = 0;

const readNowPlaying = async (): Promise<SpotifyData> => {
  try {
    const { res: spotifyResponse, data } = await getNowPlaying();

    /* Rate limited: hold the last answer for as long as Spotify asks. */
    if (spotifyResponse.status === 429) {
      const retryAfter = Number(spotifyResponse.headers.get("retry-after"));
      blockedUntil = Date.now() + (retryAfter || 30) * 1000;
      return last?.data ?? { isPlaying: false };
    }

    if (
      spotifyResponse.status === 204 ||
      !spotifyResponse.ok ||
      data.currently_playing_type !== "track"
    ) {
      return { isPlaying: false };
    }

    const spotifyData: SpotifyData = {
      isPlaying: data.is_playing,
      title: data.item.name,
      album: data.item.album.name,

      /* The track's own artists: the album's can be "Various Artists". */
      artist: data.item.artists
        .map((artist: Artist) => artist.name)
        .join(", "),
      albumImageUrl: (data.item.album.images[1] ?? data.item.album.images[0])
        ?.url,
      songUrl: data.item.external_urls.spotify,
    };

    return spotifyData;
  } catch (error) {
    console.error(error);
    return last?.data ?? { isPlaying: false };
  }
};

/**
 * Concurrent callers share one request, and an answer younger than
 * `FRESH_MS` is reused as is.
 */
export const pollNowPlaying = (): Promise<SpotifyData> => {
  const now = Date.now();

  if (last && (now - last.at < FRESH_MS || now < blockedUntil)) {
    return Promise.resolve(last.data);
  }

  inFlight ??= readNowPlaying()
    .then((data) => {
      last = { data, at: Date.now() };
      return data;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
};

/**
 * The home page is static, so its first paint reads through the data cache.
 * The tile polls `/api/spotify` after that.
 */
export const fetchSpotifyData = unstable_cache(
  readNowPlaying,
  ["spotify-now-playing"],
  { revalidate: 30, tags: ["spotify"] },
);
