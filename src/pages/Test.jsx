import { useState, useEffect, useRef } from 'react';
import { QUESTION_BANK } from '../data/questions';
import Toast from '../components/Toast';

function formatTime(s) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

export default function Test({ candidate, course, cameraStream, onSubmit }) {
  const questions = QUESTION_BANK[course.id].questions;
  const [answers, setAnswers] = useState(Array(25).fill(null));
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(course.duration * 60);
  const [toasts, setToasts] = useState([]);
  const [deviceAlert, setDeviceAlert] = useState(null);
  const [camStatus, setCamStatus] = useState('ok');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const warnCount = useRef(0);
  const submitted = useRef(false);
  const lastFrameData = useRef(null);
  const deviceCooldown = useRef(false);

  // Attach camera
  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
      cameraStream.getVideoTracks().forEach(track => {
        track.onended = () => {
          if (!submitted.current) { setCamStatus('off'); addWarning('CAMERA_OFF', '📷 Camera was turned off!'); }
        };
      });
    }
  }, [cameraStream]);

  // Device detection
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cameraStream) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    function analyzeFrame() {
      const video = videoRef.current;
      if (!video || video.readyState < 2) { rafId = setTimeout(analyzeFrame, 1500); return; }
      canvas.width = 160; canvas.height = 120;
      try {
        ctx.drawImage(video, 0, 0, 160, 120);
        const frame = ctx.getImageData(0, 0, 160, 120);
        const data = frame.data;
        const zones = [];
        for (let zy = 0; zy < 3; zy++) for (let zx = 0; zx < 4; zx++) {
          let lum = 0, count = 0;
          const x0 = zx * 40, y0 = zy * 40;
          for (let y = y0; y < y0 + 40; y++) for (let x = x0; x < x0 + 40; x++) {
            const idx = (y * 160 + x) * 4;
            lum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            count++;
          }
          zones.push(lum / count);
        }
        const avg = zones.reduce((a, b) => a + b, 0) / zones.length;
        const maxZone = Math.max(...zones);
        const contrast = maxZone - Math.min(...zones);
        const brightZones = zones.filter(z => z > avg * 1.6 && z > 130);
        const veryBrightContrast = contrast > 90 && maxZone > 150;
        let edgeScore = 0;
        for (let y = 5; y < 115; y += 5) for (let x = 5; x < 155; x += 5) {
          const idx = (y * 160 + x) * 4, idxR = (y * 160 + (x + 2)) * 4, idxD = ((y + 2) * 160 + x) * 4;
          const l = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          const r = 0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2];
          const d = 0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2];
          edgeScore += Math.abs(l - r) + Math.abs(l - d);
        }
        edgeScore /= 700;
        let suddenChange = false;
        if (lastFrameData.current) {
          let diff = 0;
          for (let i = 0; i < data.length; i += 16) diff += Math.abs(data[i] - lastFrameData.current[i]);
          diff /= (data.length / 16);
          if (diff > 22 && avg > 100) suddenChange = true;
        }
        lastFrameData.current = new Uint8Array(data);
        const deviceDetected = (brightZones.length >= 2 && veryBrightContrast) || (edgeScore > 38 && maxZone > 140) || (suddenChange && edgeScore > 30);
        if (deviceDetected && !deviceCooldown.current && !submitted.current) {
          deviceCooldown.current = true;
          setCamStatus('device');
          setDeviceAlert({ msg: '📱 Electronic device detected in camera view!', level: 'critical' });
          addWarning('DEVICE', '📱 Electronic device detected in camera!');
          setTimeout(() => { deviceCooldown.current = false; setDeviceAlert(null); setCamStatus('ok'); }, 6000);
        }
      } catch (e) {}
      rafId = setTimeout(analyzeFrame, 1500);
    }
    const startTimer = setTimeout(analyzeFrame, 3000);
    return () => { clearTimeout(startTimer); clearTimeout(rafId); };
  }, [cameraStream]);

  // Timer
  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft(p => { if (p <= 1) { clearInterval(t); handleSubmit(true); return 0; } return p - 1; });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Fullscreen
  useEffect(() => {
    const enterFS = () => document.documentElement.requestFullscreen?.().catch(() => {});
    enterFS();
    const onFSChange = () => { if (!document.fullscreenElement && !submitted.current) { enterFS(); addWarning('FULLSCREEN', '🖥️ Fullscreen exited!'); } };
    document.addEventListener('fullscreenchange', onFSChange);
    return () => { document.removeEventListener('fullscreenchange', onFSChange); if (document.fullscreenElement) document.exitFullscreen?.(); };
  }, []);

  // Keyboard blocks
  useEffect(() => {
    const handler = e => {
      const { keyCode, ctrlKey, altKey, metaKey, shiftKey } = e;
      const blocked = keyCode === 116 || (ctrlKey && keyCode === 82) || (ctrlKey && keyCode === 87) || (ctrlKey && keyCode === 84) || (ctrlKey && keyCode === 78) || (ctrlKey && keyCode === 76) || (ctrlKey && shiftKey && keyCode === 74) || (ctrlKey && shiftKey && keyCode === 73) || (ctrlKey && keyCode === 85) || (altKey && keyCode === 37) || (altKey && keyCode === 39) || (metaKey && keyCode === 82) || (metaKey && keyCode === 87);
      if (blocked) { e.preventDefault(); e.stopPropagation(); if (!submitted.current) addWarning('KEY_NAV', '⌨️ Navigation shortcut blocked!'); return false; }
    };
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, []);

  // History lock
  useEffect(() => {
    window.history.pushState({ proctorLock: true }, '', '');
    window.history.pushState({ proctorLock: true }, '', '');
    const onPop = () => { if (!submitted.current) { window.history.pushState({ proctorLock: true }, '', ''); addWarning('NAV_BACK', '🔙 Back/Forward navigation blocked!'); } };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Beforeunload
  useEffect(() => {
    const handler = e => { e.preventDefault(); e.returnValue = 'Leaving will submit your exam.'; return e.returnValue; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  // Right click
  useEffect(() => {
    const h = e => e.preventDefault();
    document.addEventListener('contextmenu', h);
    return () => document.removeEventListener('contextmenu', h);
  }, []);

  // Tab visibility
  useEffect(() => {
    const handler = () => { if (document.hidden && !submitted.current) addWarning('TAB_SWITCH', '🚨 Tab switch / window minimized detected!'); };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  // Mouse leave
  useEffect(() => {
    const handler = e => { if (e.clientY <= 0 && !submitted.current) addWarning('MOUSE_OUT', '🖱️ Cursor left the exam window!'); };
    document.addEventListener('mouseleave', handler);
    return () => document.removeEventListener('mouseleave', handler);
  }, []);

  function addWarning(type, msg) {
    if (submitted.current) return;
    warnCount.current += 1;
    const id = Date.now();
    setToasts(p => [...p, { id, msg: `⚠️ Warning ${warnCount.current}/3: ${msg}`, type: 'warn' }]);
    if (warnCount.current >= 3) {
      setToasts(p => [...p, { id: Date.now() + 1, msg: '🚨 3 Warnings reached! Auto-submitting as MALPRACTICE.', type: 'error' }]);
      setTimeout(() => handleSubmit(false, true), 2500);
    }
  }

  function handleSubmit(autoTime = false, mal = false) {
    if (submitted.current) return;
    submitted.current = true;
    if (document.fullscreenElement) document.exitFullscreen?.();
    const score = answers.reduce((acc, a, i) => acc + (a === questions[i].ans ? 1 : 0), 0);
    onSubmit({ answers, score, total: 25, malpractice: mal || (warnCount.current >= 3), autoTime, warnings: warnCount.current });
  }

  const timerColor = timeLeft < 120 ? 'var(--danger)' : timeLeft < 300 ? 'var(--warn)' : 'var(--accent)';
  const answered = answers.filter(a => a !== null).length;
  const wc = warnCount.current;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 320 }}>
        {toasts.slice(-3).map(t => <Toast key={t.id} msg={t.msg} type={t.type} inline={true} onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />)}
      </div>

      {deviceAlert && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(255,0,0,.18)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <div style={{ background: '#1a0000', border: '2px solid var(--danger)', borderRadius: 16, padding: '28px 40px', textAlign: 'center', animation: 'shake .4s ease' }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>📱</div>
            <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--danger)', marginBottom: 8 }}>DEVICE DETECTED!</div>
            <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 14 }}>Electronic device seen in camera.<br />Warning {wc}/3 issued.</div>
          </div>
        </div>
      )}

      {/* TOP BAR */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>
            <span style={{ color: course.color }}>{course.icon}</span> {course.title}
          </div>
          <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'var(--muted)' }}>
            👤 {candidate.name}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 80, height: 80, position: 'relative' }}>
            <video ref={videoRef} autoPlay muted style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: `2px solid ${camStatus === 'off' ? 'var(--danger)' : camStatus === 'device' ? 'var(--warn)' : 'var(--accent)'}` }} />
            <div style={{ position: 'absolute', top: 3, right: 3, background: 'var(--danger)', borderRadius: 4, padding: '1px 5px', fontSize: 9, fontWeight: 700, color: '#fff', animation: 'blink 1s ease infinite' }}>REC</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: timerColor, fontVariantNumeric: 'tabular-nums', minWidth: 80 }}>{formatTime(timeLeft)}</div>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>REMAINING</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--muted)', marginRight: 4 }}>WARN</span>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 30, height: 30, borderRadius: 8, background: i < wc ? 'rgba(255,152,0,.25)' : 'var(--surface2)', border: `1.5px solid ${i < wc ? 'var(--warn)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, transition: 'all .3s' }}>
              {i < wc ? '⚠️' : '○'}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{answered}/25</div>
          <div className="progress-bar" style={{ flex: 1, minWidth: 80 }}><div className="progress-fill" style={{ width: `${(answered / 25) * 100}%` }} /></div>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', maxHeight: 'calc(100vh - 120px)' }}>
        {/* SIDEBAR */}
        <div style={{ width: 200, background: 'var(--surface)', borderRight: '1px solid var(--border)', padding: 16, overflowY: 'auto', flexShrink: 0 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, marginBottom: 12, letterSpacing: 1 }}>QUESTIONS</div>
          <div className="question-nav">
            {questions.map((_, i) => (
              <button key={i} className={`q-dot${i === current ? ' current' : answers[i] !== null ? ' answered' : ''}`} onClick={() => setCurrent(i)}>{i + 1}</button>
            ))}
          </div>
          <div style={{ marginTop: 16, fontSize: 11, color: 'var(--muted)', lineHeight: 2 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><div style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(0,212,255,.15)', border: '1px solid var(--accent)' }} /> Answered</div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><div style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--accent2)' }} /> Current</div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><div style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--surface2)', border: '1px solid var(--border)' }} /> Unattempted</div>
          </div>
        </div>

        {/* QUESTION AREA */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
          <div key={current} className="fade-in" style={{ maxWidth: 680, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>QUESTION {current + 1} OF 25</div>
              <div style={{ width: 140 }}>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${((current + 1) / 25) * 100}%` }} /></div>
              </div>
            </div>
            <div className="card" style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 17, lineHeight: 1.6, fontWeight: 500 }}>{questions[current].q}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
              {questions[current].opts.map((opt, i) => (
                <button key={i} className={`option-btn${answers[current] === i ? ' selected' : ''}`} onClick={() => { const a = [...answers]; a[current] = i; setAnswers(a); }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: answers[current] === i ? 'var(--accent2)' : 'var(--surface)', border: `1.5px solid ${answers[current] === i ? 'var(--accent2)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
              <button className="btn btn-outline" onClick={() => current > 0 && setCurrent(c => c - 1)} disabled={current === 0} style={{ opacity: current === 0 ? .4 : 1 }}>← Previous</button>
              {current < 24
                ? <button className="btn btn-primary" onClick={() => setCurrent(c => c + 1)}>Next →</button>
                : <button className="btn btn-success" onClick={() => { if (window.confirm(`Submit test? Answered: ${answered}/25`)) handleSubmit(); }}>✅ Submit Test</button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
