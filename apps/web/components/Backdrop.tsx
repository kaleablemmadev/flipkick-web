// Slow drifting colour orbs behind every page. Pure CSS, no JS cost after mount.
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <span className="orb o1" />
      <span className="orb o2" />
      <span className="orb o3" />
    </div>
  );
}
