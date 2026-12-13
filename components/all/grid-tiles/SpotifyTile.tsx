import { fetchSpotifyData } from "@/lib/spotify/api";
import { cn } from "@/lib/utils";

import NowPlaying from "./spotify-tile/now-playing";

/**
 * The server paints the first frame so the tile is never empty, then
 * `NowPlaying` keeps it live from the client.
 */
const SpotifyTile = async () => {
  const initial = await fetchSpotifyData();

  return (
    <div
      className={cn(
        "aspect-square lg:order-5 order-7",
        "group relative w-full rounded-2xl overflow-hidden card-template",
      )}
    >
      <NowPlaying initial={initial} />
    </div>
  );
};

export default SpotifyTile;
