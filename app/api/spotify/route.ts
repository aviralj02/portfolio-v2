import { pollNowPlaying } from "@/lib/spotify/api";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const data = await pollNowPlaying();

  return Response.json(data, {
    headers: {
      /**
       * The CDN answers repeat polls for a few seconds, so visitors add no
       * Spotify calls. Browsers never keep it.
       */
      "Cache-Control": "public, max-age=0, s-maxage=5, stale-while-revalidate=5",
    },
  });
}
