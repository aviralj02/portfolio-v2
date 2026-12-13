"use client";

import { useEffect, useState } from "react";

import type { SpotifyData } from "@/lib/spotify/spotify-types";

/* The server reuses an answer for 5 seconds, so faster gains nothing. */
const POLL_MS = 5_000;

/**
 * Starts from the server's answer, which can be as old as the cached page,
 * then asks again right away and every few seconds while the tab is visible.
 * Coming back to the tab asks at once, so a track started in the Spotify app
 * shows up as soon as you look.
 */
export const useNowPlaying = (initial: SpotifyData) => {
  const [data, setData] = useState(initial);

  useEffect(() => {
    let timer: number | undefined;
    let controller: AbortController | undefined;

    const poll = async () => {
      window.clearTimeout(timer);
      controller?.abort();
      const own = new AbortController();
      controller = own;

      try {
        const res = await fetch("/api/spotify", {
          cache: "no-store",
          signal: own.signal,
        });
        if (res.ok) {
          const next: SpotifyData = await res.json();
          setData((prev) =>
            prev.isPlaying === next.isPlaying && prev.songUrl === next.songUrl
              ? prev
              : next,
          );
        }
      } catch {
        /* Offline or aborted: keep showing the last track. */
      }

      /* A newer poll or a hidden tab took over, and schedules for itself. */
      if (own.signal.aborted) return;

      if (document.visibilityState === "visible") {
        timer = window.setTimeout(poll, POLL_MS);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        poll();
      } else {
        window.clearTimeout(timer);
        controller?.abort();
      }
    };

    poll();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return data;
};
