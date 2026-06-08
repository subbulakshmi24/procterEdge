import { useEffect, useRef, useState } from 'react';

export default function CameraCheck({ onReady, onDenied }) {
  const videoRef = useRef(null);
  const [status, setStatus] = useState('requesting');
  const streamRef = useRef(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus('granted');
      })
      .catch(() => { setStatus('denied'); onDenied(); });
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); };
  }, []);

  if (status === 'requesting') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
      <div style={{ width: 60, height: 60, border: '4px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <div style={{ color: 'var(--muted)' }}>Requesting camera access...</div>
    </div>
  );

  if (status === 'denied') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20, padding: 20 }}>
      <div style={{ fontSize: 64 }}>🚫</div>
      <h2 style={{ fontFamily: 'Syne', fontSize: 24, color: 'var(--danger)' }}>Camera Access Denied</h2>
      <p style={{ color: 'var(--muted)', textAlign: 'center', maxWidth: 400 }}>Camera access is mandatory for this proctored exam. Please allow camera permissions and refresh the page.</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card fade-in" style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📷</div>
        <h2 style={{ fontFamily: 'Syne', fontSize: 24, marginBottom: 8 }}>Camera Ready!</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>Your camera is active. Make sure you are clearly visible throughout the exam.</p>
        <div style={{ position: 'relative', marginBottom: 24, display: 'inline-block' }}>
          <video ref={videoRef} autoPlay muted className="camera-feed" style={{ width: '100%', maxWidth: 320 }} />
          <div className="scanline" />
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'var(--danger)', color: '#fff', padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, animation: 'blink 1s ease infinite' }}>● REC</div>
        </div>
        <div style={{ background: 'rgba(0,230,118,.1)', border: '1px solid rgba(0,230,118,.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: 'var(--success)' }}>
          ✅ Camera is working correctly. You may proceed.
        </div>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15 }} onClick={() => onReady(streamRef.current)}>
          🚀 Enter Test
        </button>
      </div>
    </div>
  );
}
