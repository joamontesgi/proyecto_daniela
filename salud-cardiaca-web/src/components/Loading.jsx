export default function Loading({ size = 'md' }) {
  return (
    <div className="center-wrap">
      <span className={`spinner ${size === 'lg' ? 'lg' : ''}`} />
    </div>
  );
}
