import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function Certificate({ candidate, course, result }) {
  const certRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const pct = Math.round((result.score / result.total) * 100);
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  async function downloadPDF() {
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 2, backgroundColor: '#0a1628', useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
      pdf.save(`ProctorEdge_Certificate_${candidate.name.replace(/\s+/g, '_')}.pdf`);
    } catch (e) { alert('Download failed. Try again.'); }
    setDownloading(false);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'var(--bg)' }}>
      <div style={{ maxWidth: 860, width: '100%' }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 24, marginBottom: 8 }}>🏆 Your Certificate</h2>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Congratulations! Your certificate is ready for download.</p>
        </div>

        <div ref={certRef} style={{ background: 'linear-gradient(135deg,#0a1628,#0c2244)', border: '3px solid #ffd700', borderRadius: 20, padding: '48px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden', marginBottom: 28 }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(0,102,255,.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(0,212,255,.1) 0%, transparent 50%)', pointerEvents: 'none' }} />
          {[['top:20px;left:20px', 'borderTop,borderLeft', 'borderRadius:12px 0 0 0'], ['top:20px;right:20px', 'borderTop,borderRight', 'borderRadius:0 12px 0 0'], ['bottom:20px;left:20px', 'borderBottom,borderLeft', 'borderRadius:0 0 0 12px'], ['bottom:20px;right:20px', 'borderBottom,borderRight', 'borderRadius:0 0 12px 0']].map((_, i) => {
            const positions = [{ top: 20, left: 20 }, { top: 20, right: 20 }, { bottom: 20, left: 20 }, { bottom: 20, right: 20 }];
            const radii = ['12px 0 0 0', '0 12px 0 0', '0 0 0 12px', '0 0 12px 0'];
            const borders = [{ borderTop: '3px solid #ffd700', borderLeft: '3px solid #ffd700' }, { borderTop: '3px solid #ffd700', borderRight: '3px solid #ffd700' }, { borderBottom: '3px solid #ffd700', borderLeft: '3px solid #ffd700' }, { borderBottom: '3px solid #ffd700', borderRight: '3px solid #ffd700' }];
            return <div key={i} style={{ position: 'absolute', width: 80, height: 80, borderRadius: radii[i], ...positions[i], ...borders[i] }} />;
          })}

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🏅</div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: '#ffd700', fontWeight: 700, marginBottom: 8 }}>PROCTORED ASSESSMENT</div>
            <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: '#ffd700', marginBottom: 4 }}>Certificate of Achievement</div>
            <div style={{ width: 120, height: 2, background: 'linear-gradient(90deg,transparent,#ffd700,transparent)', margin: '12px auto 24px' }} />
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.7)', marginBottom: 8 }}>This is to certify that</div>
            <div style={{ fontFamily: 'Syne', fontSize: 38, fontWeight: 800, color: '#fff', marginBottom: 8, textShadow: '0 0 20px rgba(0,212,255,.5)' }}>{candidate.name}</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.7)', marginBottom: 8 }}>has successfully completed the</div>
            <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>{course.title} Skill Assessment</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.5)', marginBottom: 24 }}>ProctorEdge Online Certification Program</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginBottom: 24 }}>
              {[['Score', `${result.score}/25`], ['Percentage', `${pct}%`], ['Grade', pct >= 80 ? 'A' : pct >= 70 ? 'B' : 'C'], ['Status', 'PASSED']].map(([l, v]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: '#ffd700' }}>{v}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ width: 200, height: 1, background: 'rgba(255,255,255,.2)', margin: '0 auto 16px' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,.4)' }}>
              <span>Date: {today}</span>
              <span>ProctorEdge™</span>
              <span>ID: PE-{Date.now().toString().slice(-8)}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" style={{ padding: '14px 28px' }} onClick={downloadPDF} disabled={downloading}>
            {downloading ? '⏳ Generating...' : '⬇️ Download Certificate PDF'}
          </button>
          <button className="btn btn-outline" onClick={() => window.location.reload()}>🏠 Return Home</button>
        </div>
      </div>
    </div>
  );
}
