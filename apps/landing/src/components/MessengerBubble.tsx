export function MessengerBubble() {
  return (
    <>
      <style>{`
        #msn-toggle { display: none; }
        .msn-popup {
          position: fixed; bottom: 88px; right: 24px; z-index: 9998;
          background: #fff; border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.15);
          padding: 16px; width: 280px; border: 1px solid #e5e7eb;
          opacity: 0; pointer-events: none; transform: translateY(8px);
          transition: opacity 0.2s, transform 0.2s;
        }
        #msn-toggle:checked ~ .msn-popup {
          opacity: 1; pointer-events: auto; transform: translateY(0);
        }
        .msn-icon-open  { display: block; }
        .msn-icon-close { display: none; }
        #msn-toggle:checked ~ label .msn-icon-open  { display: none; }
        #msn-toggle:checked ~ label .msn-icon-close { display: block; }
      `}</style>

      <input type="checkbox" id="msn-toggle" />

      <div className="msn-popup">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg,#0084ff,#00c6ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '16px' }}>T</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px', color: '#111' }}>Tuan Pham</div>
            <div style={{ fontSize: '12px', color: '#22c55e' }}>● Thường trả lời nhanh</div>
          </div>
        </div>
        <p style={{ fontSize: '13px', color: '#4b5563', marginBottom: '12px' }}>
          Xin chào! Bạn cần tư vấn khoá học? Nhắn tin cho mình nhé 👋
        </p>
        <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '10px', borderRadius: '10px', background: 'linear-gradient(135deg,#0084ff,#00c6ff)', color: '#fff', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.929 1.453 5.546 3.726 7.26V22l3.405-1.869c.91.252 1.875.387 2.869.387 5.523 0 10-4.145 10-9.257C22 6.145 17.523 2 12 2zm1.008 12.47l-2.548-2.717-4.973 2.717 5.474-5.809 2.61 2.717 4.911-2.717-5.474 5.809z"/>
          </svg>
          Nhắn tin qua Facebook
        </a>
      </div>

      <label htmlFor="msn-toggle" style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg,#0084ff,#00c6ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,132,255,0.4)', cursor: 'pointer' }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
          <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.929 1.453 5.546 3.726 7.26V22l3.405-1.869c.91.252 1.875.387 2.869.387 5.523 0 10-4.145 10-9.257C22 6.145 17.523 2 12 2zm1.008 12.47l-2.548-2.717-4.973 2.717 5.474-5.809 2.61 2.717 4.911-2.717-5.474 5.809z"/>
        </svg>
      </label>
    </>
  );
}
