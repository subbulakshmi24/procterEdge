export default function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    color: ['#00d4ff', '#ffd700', '#00e676', '#ff6b6b', '#ab47bc'][i % 5],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    size: `${6 + Math.random() * 8}px`
  }));
  return (
    <>
      {pieces.map(p => (
        <div key={p.id} className="confetti-piece" style={{
          left: p.left, animationDelay: p.delay, width: p.size, height: p.size,
          background: p.color, borderRadius: Math.random() > .5 ? '50%' : '2px'
        }} />
      ))}
    </>
  );
}
