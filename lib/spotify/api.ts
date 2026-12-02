import { unstable_cache } from "next/cache";

import { getNowPlaying } from "./spotify";
import { Artist, SpotifyData } from "./spotify-types";

import "server-only";

const readNowPlaying = async (): Promise<SpotifyData> => {
  try {
    const { res: spotifyResponse, data } = await getNowPlaying();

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
      // The track's own artists: the album's can be "Various Artists".
      artist: data.item.artists
        .map((artist: Artist) => artist.name)
        .join(", "),
      albumImageUrl: data.item.album.images[0].url,
      songUrl: data.item.external_urls.spotify,
    };

    return spotifyData;
  } catch (error) {
    console.error(error);
    return { isPlaying: false };
  }
};

export const fetchSpotifyData = unstable_cache(
  readNowPlaying,
  ["spotify-now-playing"],
  { revalidate: 30, tags: ["spotify"] },
);
