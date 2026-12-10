import SpotifyIcon from "@/components/icons/SpotifyIcon";
import { fetchSpotifyData } from "@/lib/spotify/api";
import { cn } from "@/lib/utils";

import TileLabel from "./shared/tile-label";
import Equalizer from "./spotify-tile/equalizer";
import Glow from "./spotify-tile/glow";
import Record from "./spotify-tile/record";

const SpotifyTile = async () => {
  const { isPlaying, title, artist, albumImageUrl, songUrl } =
    await fetchSpotifyData();

  const playing = isPlaying && !!title;

  return (
    <div
      className={cn(
        "aspect-square lg:order-5 order-7",
        "group relative w-full rounded-2xl overflow-hidden card-template",
      )}
    >
      {playing && songUrl && (
        <a
          href={songUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${title} by ${artist}, playing now on Spotify`}
          className="absolute inset-0 z-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-secondary-text/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      )}

      <Glow art={playing ? albumImageUrl : undefined} />
      <Record art={playing ? albumImageUrl : undefined} playing={playing} />

      {playing && (
        <SpotifyIcon className="absolute top-3 right-3 sm:top-4 sm:right-4 size-4 sm:size-5 pointer-events-none" />
      )}

      {/* No badge and no arrow: the spinning record already says "playing",
          and the equalizer beside the artist keeps the live cue. */}
      {playing ? (
        <TileLabel
          title={title!}
          description={
            <span className="flex items-center gap-1.5">
              <Equalizer />
              <span className="truncate">{artist}</span>
            </span>
          }
          arrow={false}
          clampTitle
        />
      ) : (
        <TileLabel title="Not listening right now" arrow={false} />
      )}
    </div>
  );
};

export default SpotifyTile;
