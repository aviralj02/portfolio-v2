import "server-only";

const client_id = process.env.SPOTIFY_CLIENT_ID!;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET!;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN!;

const token = Buffer.from(`${client_id}:${client_secret}`).toString("base64");
const NOW_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/currently-playing`;
const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;

const authToken: {
  accessToken: string | null;
  tokenExpiry: number | null;
} = {
  accessToken: null,
  tokenExpiry: null,
};

const getAccessToken = async () => {
  if (
    authToken.accessToken &&
    authToken.tokenExpiry &&
    Date.now() < authToken.tokenExpiry
  ) {
    return { access_token: authToken.accessToken };
  }

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${token}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refresh_token,
    }),
    cache: "no-store",
  });

  const data = await res.json();

  /* A revoked or expired refresh token would otherwise cache `undefined` and
     leave the tile offline with no trace of why. */
  if (!res.ok || !data.access_token) {
    throw new Error(
      `Spotify token refresh failed (${res.status}): ${data.error_description ?? data.error ?? "no access token"}`,
    );
  }

  authToken.accessToken = data.access_token;
  authToken.tokenExpiry = Date.now() + data.expires_in * 1000;

  return { access_token: authToken.accessToken };
};

export const getNowPlaying = async () => {
  const { access_token } = await getAccessToken();

  const res = await fetch(NOW_PLAYING_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },

    /**
     * Freshness is handled in `api.ts`. A data-cache entry here would hand
     * the poller a track up to 30 seconds old.
     */
    cache: "no-store",
  });

  /* Nothing playing is a 204 with an empty body, so parsing unconditionally
     threw and the caller's own 204 branch was never reached. */
  const body = await res.text();
  const data = body ? JSON.parse(body) : {};

  return { res, data };
};
