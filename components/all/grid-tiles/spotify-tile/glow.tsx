type Props = {
  art?: string;
};

/* The room the record plays in: the cover itself, blurred into a wash of
   its own colours and faded out towards the label. Without a cover, a faint
   Spotify green stands in. */
const Glow = ({ art }: Props) => (
  <div
    aria-hidden
    className="absolute inset-0 pointer-events-none"
    style={{
      maskImage:
        "radial-gradient(ellipse 75% 65% at 45% 40%, black, transparent)",
    }}
  >
    {art ? (
      <div
        className="absolute inset-[-20%] bg-cover bg-center opacity-35 blur-2xl saturate-150"
        style={{ backgroundImage: `url(${art})` }}
      />
    ) : (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_40%,rgb(30_215_96/0.14),transparent_60%)]" />
    )}
  </div>
);

export default Glow;
