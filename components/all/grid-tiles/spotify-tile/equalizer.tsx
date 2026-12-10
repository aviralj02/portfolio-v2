const BARS = ["animate-quiet", "animate-loud", "animate-decent"];

/* Three bars bouncing to the track, beside the artist. Under
   reduced motion they hold still at their resting heights. */
const Equalizer = () => (
  <span aria-hidden className="flex h-2 items-end gap-px">
    {BARS.map((bar, i) => (
      <span
        key={i}
        className={`${bar} h-full w-[2px] origin-bottom rounded-full bg-[#1ED760] motion-reduce:animate-none`}
      />
    ))}
  </span>
);

export default Equalizer;
