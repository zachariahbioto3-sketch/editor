import { useState, useEffect, useRef } from 'react';
import { ExternalLink, Edit2, Trash2, Check, X } from 'lucide-react';

export default function LinkPopover({ editor }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [href, setHref] = useState('');
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!editor) return;

    const update = () => {
      const link = editor.isActive('link');
      if (!link) { setVisible(false); setEditing(false); return; }
      const { from } = editor.state.selection;
      const coords = editor.view.coordsAtPos(from);
      const attrs = editor.getAttributes('link');
      setHref(attrs.href || '');
      setPos({ top: coords.bottom + 8, left: coords.left });
      setVisible(true);
    };

    editor.on('selectionUpdate', update);
    editor.on('update', update);
    return () => {
      editor.off('selectionUpdate', update);
      editor.off('update', update);
    };
  }, [editor]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setVisible(false);
        setEditing(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSave = () => {
    if (editVal) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: editVal, target: '_blank' }).run();
      setHref(editVal);
    }
    setEditing(false);
  };

  const handleRemove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      ref={ref}
      className='link-popover'
      style={{ top: pos.top, left: pos.left }}
    >
      {!editing ? (
        <>
          <a href={href} target='_blank' rel='noopener noreferrer' className='link-popover-url'>
            <ExternalLink size={11} />
            <span>{href.length > 40 ? href.slice(0, 40) + '...' : href}</span>
          </a>
          <div className='link-popover-divider' />
          <button className='link-popover-btn' onClick={() => { setEditVal(href); setEditing(true); }} title='Edit link'>
            <Edit2 size={12} />
          </button>
          <button className='link-popover-btn danger' onClick={handleRemove} title='Remove link'>
            <Trash2 size={12} />
          </button>
        </>
      ) : (
        <>
          <input
            className='link-popover-input'
            value={editVal}
            onChange={e => setEditVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
            autoFocus
            placeholder='https://'
          />
          <button className='link-popover-btn' onClick={handleSave} title='Save'>
            <Check size={12} />
          </button>
          <button className='link-popover-btn' onClick={() => setEditing(false)} title='Cancel'>
            <X size={12} />
          </button>
        </>
      )}
    </div>
  );
}