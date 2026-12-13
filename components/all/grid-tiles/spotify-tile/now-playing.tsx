"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import SpotifyIcon from "@/components/icons/SpotifyIcon";
import type { SpotifyData } from "@/lib/spotify/spotify-types";

import TileLabel from "../shared/tile-label";

import Equalizer from "./equalizer";
import Glow from "./glow";
import Record from "./record";
import { useNowPlaying } from "./use-now-playing";

const NowPlaying = ({ initial }: { initial: SpotifyData }) => {
  const { isPlaying, title, artist, albumImageUrl, songUrl } =
    useNowPlaying(initial);
  const blur = useReducedMotion() ? "none" : "blur(6px)";

  const playing = isPlaying && !!title;
  const track = playing ? (songUrl ?? title) : "idle";

  return (
    <>
      {playing && songUrl && (
        <a
          href={songUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${title} by ${artist}, playing now on Spotify`}
          className="absolute inset-0 z-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-secondary-text/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      )}

      {/* Old and new layers overlap while one fades into the other. Both are
          `absolute inset-0`: a transformed wrapper becomes the containing
          block, so the record and the label keep sizing against the tile. */}
      <AnimatePresence initial={false}>
        <motion.div
          key={track}
          initial={{ opacity: 0, filter: blur }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: blur }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 pointer-events-none"
        >
          <Glow art={playing ? albumImageUrl : undefined} />
          <Record art={playing ? albumImageUrl : undefined} playing={playing} />

          {playing && (
            <SpotifyIcon className="absolute top-3 right-3 sm:top-4 sm:right-4 size-4 sm:size-5" />
          )}

          {/* No badge and no arrow: the spinning record already says
              "playing", and the equalizer beside the artist keeps the live
              cue. */}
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
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default NowPlaying;
