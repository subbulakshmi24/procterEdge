import { useState } from 'react';

export default function Instructions({ candidate, course, onAgree, onBack }) {
  const [agreed, setAgreed] = useState(false);
  const rules = [
    { icon: '📷', title: 'Camera Required', desc: 'Your webcam must remain ON throughout the exam. Turning it off will flag you.' },
    { icon: '🖥️', title: 'No Tab Switching', desc: 'Switching browser tabs triggers a warning. 3 violations = auto-submission as malpractice.' },
    { icon: '⏱️', title: 'Timed Assessment', desc: `You have ${course.duration} minutes. The exam auto-submits when time runs out.` },
    { icon: '📱', title: 'No Electronic Devices', desc: 'Showing phones, tablets, or any device to camera generates a warning.' },
    { icon: '🔒', title: 'No Right Click', desc: 'Right-click is disabled during the test.' },
    { icon: '🚫', title: 'No Refresh / Back', desc: 'Refreshing or navigating away will trigger warnings.' },
    { icon: '✅', title: 'Pass Criteria', desc: 'Score ≥ 60% to pass and receive your certificate.' },
    { icon: '⚠️', title: 'Malpractice Policy', desc: '3 warnings = test auto-submitted and marked as malpractice.' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="nav">
        <button className="btn btn-outline" style={{ padding: '8px 16px', fontSize: 13 }} onClick={onBack}>← Back</button>
        <div className="logo-text" style={{ fontSize: 20, background: 'linear-gradient(135deg,var(--accent2),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ProctorEdge</div>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}><span style={{ color: course.color }}>{course.icon}</span> {course.title}</div>
      </nav>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px', width: '100%' }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, marginBottom: 8 }}>Exam Instructions</h1>
          <p style={{ color: 'var(--muted)' }}>Welcome, <strong style={{ color: 'var(--text)' }}>{candidate.name}</strong>. Please read carefully before proceeding.</p>
        </div>
        <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>
          {rules.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontSize: 24, flexShrink: 0 }}>{r.icon}</div>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{r.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ background: 'rgba(255,152,0,.1)', border: '1px solid rgba(255,152,0,.4)', borderRadius: 12, padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: 'var(--warn)', marginBottom: 4 }}>⚠️ Important Notice</div>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>This is a proctored exam. Any form of cheating or malpractice will result in immediate disqualification. Your actions are being monitored.</div>
        </div>
        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 14, cursor: 'pointer', background: 'var(--surface2)', border: `1.5px solid ${agreed ? 'var(--success)' : 'var(--border)'}`, borderRadius: 12, padding: '16px 20px', marginBottom: 24, transition: 'border-color .2s' }}>
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} style={{ marginTop: 2 }} />
          <span style={{ fontSize: 14, lineHeight: 1.5 }}>I have read and understood all the instructions. I agree to abide by the rules and understand that violations may result in disqualification. I confirm my identity and that I am taking this test independently.</span>
        </label>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 16, fontSize: 16, opacity: agreed ? 1 : .5, cursor: agreed ? 'pointer' : 'not-allowed' }} onClick={() => agreed && onAgree()} disabled={!agreed}>
          📷 Allow Camera & Start Test
        </button>
      </div>
    </div>
  );
}
