import SpotifyIcon from "@/components/icons/SpotifyIcon";
import { cn } from "@/lib/utils";

type Props = {
  /** The album cover; without one the sleeve and label fall back to Spotify. */
  art?: string;
  playing: boolean;
};

/* Fine grooves pressed into the disc, with one brighter ring where the
   run-out groove would be. */
const GROOVES =
  "repeating-radial-gradient(circle at 50% 50%, #111 0 1.5px, #1b1b1e 1.5px 2.5px), radial-gradient(circle at 50% 50%, transparent 62%, rgb(255 255 255 / 0.05) 62.5%, transparent 63.5%)";

/* Light catching the vinyl. Kept off the spinning layer so the shine stays
   put while the record turns underneath it, as it would on a real deck. */
const SHEEN =
  "conic-gradient(from 20deg, transparent 0deg, rgb(255 255 255 / 0.14) 30deg, transparent 70deg, transparent 180deg, rgb(255 255 255 / 0.1) 210deg, transparent 250deg)";

/* A record half out of its sleeve: the cover is the sleeve, the vinyl slides
   out to the right and spins while something is playing. Sized against the
   tile, which is square, so percentages hold on both axes. */
const Record = ({ art, playing }: Props) => {
  const cover = art ? { backgroundImage: `url(${art})` } : undefined;

  return (
    <div
      aria-hidden
      className="absolute left-[19%] top-[14%] w-[46%] aspect-square pointer-events-none"
    >
      {/* Vinyl */}
      <div className="absolute inset-[3%] left-[40%] -right-[34%] rounded-full shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)]">
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            playing &&
              "animate-[spin_5s_linear_infinite] motion-reduce:animate-none",
          )}
          style={{ backgroundImage: GROOVES }}
        >
          {/* Centre label */}
          <div
            className={cn(
              "absolute inset-[31%] rounded-full bg-cover bg-center",
              !art && "bg-[#1ED760]",
            )}
            style={cover}
          />
          <div className="absolute inset-[48.5%] rounded-full bg-background" />
        </div>
        <div
          className="absolute inset-0 rounded-full"
          style={{ backgroundImage: SHEEN }}
        />
      </div>

      {/* Sleeve */}
      <div
        className={cn(
          "absolute inset-0 overflow-hidden rounded-md bg-cover bg-center",
          "shadow-[0_14px_28px_-12px_rgb(0_0_0/0.55),0_0_0_1px_rgb(255_255_255/0.06)]",
          !art && "grid place-items-center key-face",
        )}
        style={cover}
      >
        {art ? (
          /* A soft fold of light down the sleeve's spine. */
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(255_255_255/0.16),transparent_22%,transparent_78%,rgb(0_0_0/0.18))]" />
        ) : (
          <SpotifyIcon className="w-1/3 h-1/3 opacity-90" />
        )}
      </div>
    </div>
  );
};

export default Record;
