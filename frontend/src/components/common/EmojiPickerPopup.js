import React, { useEffect, useRef } from 'react';

const emojis = ['😀','😂','😍','🥰','😎','🤔','😢','😡','👍','👎','❤️','🔥','🎉','✅','💯','🙏','😊','🤣','😅','😭','🥺','😴','🤯','🎊','💪','🙌','👏','🤝','💀','😈'];

const EmojiPickerPopup = ({ onSelect, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div ref={ref} style={{
      position: 'absolute', bottom: '60px', left: '0',
      background: '#1e2139', border: '1px solid #2d3561',
      borderRadius: '12px', padding: '12px', zIndex: 100,
      display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)',
      gap: '8px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
    }}>
      {emojis.map(emoji => (
        <button key={emoji} onClick={() => onSelect(emoji)}
          style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '4px', borderRadius: '6px' }}
          onMouseOver={e => e.target.style.background = '#2d3561'}
          onMouseOut={e => e.target.style.background = 'none'}>
          {emoji}
        </button>
      ))}
    </div>
  );
};

export default EmojiPickerPopup;