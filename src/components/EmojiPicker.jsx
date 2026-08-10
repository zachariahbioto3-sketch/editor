import { useState } from 'react';
import { Smile } from 'lucide-react';

const EMOJIS = {
  'Smileys': ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥸','🤩','🥳'],
  'Gestures': ['👍','👎','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👋','🤚','🖐️','✋','🖖','👏','🙌','🤲','🤝','🙏'],
  'Objects': ['💡','🔥','⭐','🌟','✨','💫','🎯','🎨','🎭','🎪','🎬','🎤','🎧','🎼','🎹','🥁','🎸','🎺','🎻','🪕','🎮','🕹️','🎲','♟️'],
  'Nature': ['🌱','🌿','🍀','🌸','🌺','🌻','🌹','🌷','🌾','🍁','🍂','🍃','🌲','🌳','🌴','🦋','🐝','🌈','⛅','🌊','🔥','💧','🌙','⭐'],
  'Food': ['🍕','🍔','🌮','🌯','🥗','🍜','🍝','🍣','🍱','🍛','🍲','🥘','🍳','🥞','🧇','🥓','🥩','🍗','🍖','🌽','🥕','🥑','🍎','🍊'],
  'Symbols': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','✅','❌','⚡','💯','🔑','💎'],
};

export default function EmojiPicker({ editor, onClose }) {
  const [tab, setTab] = useState('Smileys');
  const [search, setSearch] = useState('');

  const allEmojis = Object.values(EMOJIS).flat();
  const filtered = search
    ? allEmojis.filter(e => e.includes(search))
    : EMOJIS[tab] || [];

  const insert = (emoji) => {
    editor.chain().focus().insertContent(emoji).run();
    onClose();
  };

  return (
    <div className='emoji-picker'>
      <input
        className='emoji-search'
        placeholder='Search emoji...'
        value={search}
        onChange={e => setSearch(e.target.value)}
        autoFocus
      />
      {!search && (
        <div className='emoji-tabs'>
          {Object.keys(EMOJIS).map(t => (
            <button
              key={t}
              className={tab === t ? 'emoji-tab active' : 'emoji-tab'}
              onClick={() => setTab(t)}
            >{t}</button>
          ))}
        </div>
      )}
      <div className='emoji-grid'>
        {filtered.map((emoji, i) => (
          <button key={i} className='emoji-btn' onClick={() => insert(emoji)}>
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}