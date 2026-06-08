import { useState } from 'react';
import { COURSES } from '../data/questions';

export default function Home({ onStart }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState(null);
  const [err, setErr] = useState('');

  const handleStart = () => {
    if (!name.trim()) { setErr('Please enter your name'); return; }
    if (!selected) { setErr('Please select a course'); return; }
    setErr('');
    onStart({ name: name.trim(), email: email.trim(), courseId: selected });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="nav">
        <div className="logo-text" style={{ fontSize: 22, background: 'linear-gradient(135deg,var(--accent2),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ProctorEdge</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="badge" style={{ background: 'rgba(0,212,255,.15)', color: 'var(--accent)', border: '1px solid rgba(0,212,255,.3)' }}>🔒 Secure</span>
          <span className="badge" style={{ background: 'rgba(0,230,118,.15)', color: 'var(--success)', border: '1px solid rgba(0,230,118,.3)' }}>🟢 Live</span>
        </div>
      </nav>

      <div style={{ position: 'relative', padding: '60px 24px 40px', textAlign: 'center', overflow: 'hidden' }}>
        <div className="hero-grid" />
        <div style={{ position: 'relative', zIndex: 1 }} className="fade-in">
          <div style={{ fontSize: 13, letterSpacing: 3, color: 'var(--accent)', fontWeight: 600, marginBottom: 12 }}>ONLINE ASSESSMENT PLATFORM</div>
          <h1 className="logo-text" style={{ fontSize: 'clamp(32px,6vw,64px)', lineHeight: 1.1, marginBottom: 16 }}>
            Prove Your <span style={{ background: 'linear-gradient(135deg,var(--accent2),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Skills</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 17, maxWidth: 500, margin: '0 auto 40px' }}>AI-proctored assessments with real-time monitoring. Take your certification exam with confidence.</p>
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
            {[['5', 'Courses'], ['25', 'Questions Each'], ['30', 'Min Duration'], ['100%', 'Secure']].map(([n, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div className="stat-num" style={{ background: 'linear-gradient(135deg,var(--accent2),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{n}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 20px 60px', width: '100%' }}>
        <div className="fade-in" style={{ marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 20, marginBottom: 16, color: 'var(--text)' }}>Select Your Course</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 16 }}>
            {COURSES.map(c => (
              <div key={c.id} className={`course-card${selected === c.id ? ' selected' : ''}`} onClick={() => setSelected(c.id)}>
                {selected === c.id && <div style={{ position: 'absolute', top: 10, right: 10, width: 18, height: 18, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✓</div>}
                <div style={{ fontSize: 32, marginBottom: 12 }}>{c.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 6 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.questions} Qs • {c.duration} min</div>
                <div style={{ width: '100%', height: 3, background: `${c.color}33`, borderRadius: 2, marginTop: 12 }}>
                  <div style={{ width: '100%', height: '100%', background: c.color, borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card fade-in" style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 18, marginBottom: 20 }}>Candidate Details</h2>
          <div className="grid2">
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>FULL NAME *</label>
              <input type="text" placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleStart()} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>EMAIL (OPTIONAL)</label>
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>
        </div>

        {err && <div style={{ background: 'rgba(255,68,68,.15)', border: '1px solid var(--danger)', borderRadius: 10, padding: '12px 16px', marginBottom: 16, color: 'var(--danger)', fontSize: 14 }}>⚠️ {err}</div>}

        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 16, fontSize: 16 }} onClick={handleStart}>
          🚀 Proceed to Instructions
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12, marginTop: 32 }}>
          {[['🎥', 'AI Proctored', 'Real-time camera monitoring'], ['⚡', 'Instant Results', 'Get scores immediately'], ['🏅', 'Certificate', 'Download on passing'], ['🔒', 'Secure', 'Anti-cheating system']].map(([icon, title, desc]) => (
            <div key={title} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{title}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
