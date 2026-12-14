export default function BrandMark({ compact = false }) {
  return (
    <div className="brand" aria-label="NoteSphere">
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-orbit brand-orbit-one" />
        <span className="brand-orbit brand-orbit-two" />
        <span className="brand-core" />
      </span>
      {!compact && <span className="brand-name">NoteSphere</span>}
    </div>
  );
}
