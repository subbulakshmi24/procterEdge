import { useEffect } from 'react';

export default function Toast({ msg, type, onClose, inline }) {
  useEffect(() => { const t = setTimeout(onClose, 4500); return () => clearTimeout(t); }, []);
  const bg = type === 'warn' ? '#e65100' : type === 'error' ? '#c62828' : '#00c853';
  const style = inline
    ? { background: bg, color: '#fff', padding: '13px 18px', borderRadius: 12, fontWeight: 600, boxShadow: `0 4px 20px ${bg}80`, fontSize: 13, animation: 'fadeIn .3s ease' }
    : { position: 'fixed', top: 20, right: 20, zIndex: 9999, background: bg, color: '#fff', padding: '14px 20px', borderRadius: 12, fontWeight: 600, boxShadow: `0 4px 20px ${bg}80`, maxWidth: 320, animation: 'fadeIn .3s ease' };
  return <div style={style}>{msg}</div>;
}
