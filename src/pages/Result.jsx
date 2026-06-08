import Confetti from '../components/Confetti';

function StatCard({ label, value, color = 'var(--text)' }) {
  return (
    <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, textAlign: 'center' }}>
      <div style={{ fontFamily: 'Syne', fontSize: 36, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

export default function Result({ candidate, course, result, onCertificate, onRetry }) {
  const { score, total, malpractice, autoTime, warnings } = result;
  const pct = Math.round((score / total) * 100);
  const pass = !malpractice && pct >= 60;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {pass && <Confetti />}
      <div style={{ maxWidth: 600, width: '100%' }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>{malpractice ? '🚫' : pass ? '🏆' : '😔'}</div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 36, marginBottom: 8, color: malpractice ? 'var(--danger)' : pass ? 'var(--success)' : 'var(--warn)' }}>
            {malpractice ? 'MALPRACTICE' : pass ? 'CONGRATULATIONS!' : 'BETTER LUCK NEXT TIME'}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16 }}>
            {malpractice ? `Test submitted due to ${warnings} violations.` : autoTime ? 'Time ended — test auto-submitted.' : pass ? `You passed the ${course.title} assessment!` : `You scored ${pct}%. Required 60% to pass.`}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 28 }}>
          <StatCard label="SCORE" value={`${score}/${total}`} color="var(--accent)" />
          <StatCard label="PERCENTAGE" value={`${pct}%`} color={pct >= 60 ? 'var(--success)' : 'var(--danger)'} />
          <StatCard label="STATUS" value={malpractice ? 'VOID' : pass ? 'PASS' : 'FAIL'} color={malpractice ? 'var(--danger)' : pass ? 'var(--success)' : 'var(--warn)'} />
          <StatCard label="WARNINGS" value={warnings} color={warnings > 0 ? 'var(--warn)' : 'var(--success)'} />
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
            <span style={{ color: 'var(--muted)' }}>Score</span>
            <span style={{ fontWeight: 600 }}>{pct}% <span style={{ color: 'var(--muted)' }}>/ 60% required</span></span>
          </div>
          <div style={{ height: 16, background: 'var(--surface2)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', left: '60%', top: 0, bottom: 0, width: 2, background: 'var(--warn)', zIndex: 1 }} />
            <div style={{ height: '100%', width: `${pct}%`, borderRadius: 999, background: `linear-gradient(90deg,${pct >= 60 ? 'var(--success)' : 'var(--danger)'},${pct >= 60 ? '#00c853' : '#ff6060'})`, transition: 'width 1s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
            <span>0%</span><span style={{ color: 'var(--warn)' }}>Pass: 60%</span><span>100%</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {pass && !malpractice && <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={onCertificate}>🏅 Get Certificate</button>}
          <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={onRetry}>🔄 Take Another Test</button>
        </div>

        {malpractice && (
          <div style={{ marginTop: 20, background: 'rgba(255,68,68,.1)', border: '1px solid var(--danger)', borderRadius: 12, padding: 16, fontSize: 13, color: 'var(--muted)' }}>
            <strong style={{ color: 'var(--danger)' }}>Malpractice Notice:</strong> This attempt has been flagged and marked void. Please retake the exam under proper conditions.
          </div>
        )}
      </div>
    </div>
  );
}
