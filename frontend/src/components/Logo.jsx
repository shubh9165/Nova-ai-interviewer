export default function Logo({ small = false }) {
  return (
    <div className={`brand ${small ? "brand-small" : ""}`}>
      <span className="brand-mark">N</span>
      <span>nova<span className="brand-ai">.ai</span></span>
    </div>
  );
}
