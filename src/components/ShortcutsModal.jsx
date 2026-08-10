import { X } from 'lucide-react';

const SHORTCUTS = [
  { group: 'Text Formatting', items: [
    { keys: ['Ctrl', 'B'], label: 'Bold' },
    { keys: ['Ctrl', 'I'], label: 'Italic' },
    { keys: ['Ctrl', 'U'], label: 'Underline' },
    { keys: ['Ctrl', 'Shift', 'X'], label: 'Strikethrough' },
    { keys: ['Ctrl', 'E'], label: 'Inline Code' },
  ]},
  { group: 'Headings', items: [
    { keys: ['Ctrl', 'Alt', '1'], label: 'Heading 1' },
    { keys: ['Ctrl', 'Alt', '2'], label: 'Heading 2' },
    { keys: ['Ctrl', 'Alt', '3'], label: 'Heading 3' },
  ]},
  { group: 'Lists & Blocks', items: [
    { keys: ['Ctrl', 'Shift', '8'], label: 'Bullet List' },
    { keys: ['Ctrl', 'Shift', '7'], label: 'Ordered List' },
    { keys: ['Ctrl', 'Shift', 'B'], label: 'Blockquote' },
    { keys: ['Ctrl', 'Alt', 'C'], label: 'Code Block' },
  ]},
  { group: 'Editor', items: [
    { keys: ['Ctrl', 'Z'], label: 'Undo' },
    { keys: ['Ctrl', 'Y'], label: 'Redo' },
    { keys: ['Ctrl', 'F'], label: 'Search & Replace' },
    { keys: ['Ctrl', 'K'], label: 'Insert Link' },
    { keys: ['/'], label: 'Slash Commands' },
    { keys: ['?'], label: 'Keyboard Shortcuts' },
  ]},
  { group: 'Selection', items: [
    { keys: ['Ctrl', 'A'], label: 'Select All' },
    { keys: ['Shift', 'Click'], label: 'Extend Selection' },
  ]},
];

export default function ShortcutsModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className='shortcuts-overlay' onClick={onClose}>
      <div className='shortcuts-modal' onClick={e => e.stopPropagation()}>
        <div className='shortcuts-header'>
          <span className='shortcuts-title'>Keyboard Shortcuts</span>
          <button className='shortcuts-close' onClick={onClose}><X size={15} /></button>
        </div>
        <div className='shortcuts-body'>
          {SHORTCUTS.map(group => (
            <div key={group.group} className='shortcuts-group'>
              <p className='shortcuts-group-label'>{group.group}</p>
              {group.items.map(item => (
                <div key={item.label} className='shortcut-row'>
                  <span className='shortcut-label'>{item.label}</span>
                  <div className='shortcut-keys'>
                    {item.keys.map((key, i) => (
                      <span key={i} className='shortcut-key'>{key}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}