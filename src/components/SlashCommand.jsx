import { useEffect, useState, useCallback } from 'react';
import {
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code2,
  Minus, Table, Image, Bold
} from 'lucide-react';

const COMMANDS = [
  { label: 'Heading 1', icon: Heading1, group: 'Text', aliases: ['h1', 'heading'], action: e => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { label: 'Heading 2', icon: Heading2, group: 'Text', aliases: ['h2'], action: e => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: 'Heading 3', icon: Heading3, group: 'Text', aliases: ['h3'], action: e => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: 'Bullet List', icon: List, group: 'Lists', aliases: ['ul', 'bullet', 'list'], action: e => e.chain().focus().toggleBulletList().run() },
  { label: 'Numbered List', icon: ListOrdered, group: 'Lists', aliases: ['ol', 'ordered', 'number'], action: e => e.chain().focus().toggleOrderedList().run() },
  { label: 'Blockquote', icon: Quote, group: 'Blocks', aliases: ['quote', 'bq'], action: e => e.chain().focus().toggleBlockquote().run() },
  { label: 'Code Block', icon: Code2, group: 'Blocks', aliases: ['code', 'cb'], action: e => e.chain().focus().toggleCodeBlock().run() },
  { label: 'Divider', icon: Minus, group: 'Blocks', aliases: ['hr', 'rule', 'divider'], action: e => e.chain().focus().setHorizontalRule().run() },
  { label: 'Table', icon: Table, group: 'Blocks', aliases: ['table', 'grid'], action: e => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { label: 'Bold Text', icon: Bold, group: 'Text', aliases: ['bold', 'b'], action: e => e.chain().focus().toggleBold().run() },
];

export default function SlashCommand({ editor }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [selected, setSelected] = useState(0);

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.aliases.some(a => a.includes(query.toLowerCase()))
  );

  const groups = [...new Set(filtered.map(c => c.group))];

  const executeCommand = useCallback((cmd) => {
    if (!editor) return;
    editor.chain().focus().deleteRange({
      from: editor.state.selection.from - query.length - 1,
      to: editor.state.selection.from,
    }).run();
    cmd.action(editor);
    setOpen(false);
    setQuery('');
  }, [editor, query]);

  useEffect(() => {
    if (!editor) return;

    const handleKeyDown = (e) => {
      if (!open) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === 'Enter' && filtered[selected]) { e.preventDefault(); executeCommand(filtered[selected]); }
      if (e.key === 'Escape') { setOpen(false); setQuery(''); }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selected, filtered, executeCommand]);

  useEffect(() => {
    if (!editor) return;
    const { from } = editor.state.selection;

    const onUpdate = () => {
      const { from } = editor.state.selection;
      const text = editor.state.doc.textBetween(Math.max(0, from - 20), from);
      const slashIndex = text.lastIndexOf('/');
      if (slashIndex !== -1) {
        const q = text.slice(slashIndex + 1);
        if (!q.includes(' ')) {
          setQuery(q);
          setSelected(0);
          const coords = editor.view.coordsAtPos(from);
          setPosition({ top: coords.bottom + 8, left: coords.left });
          setOpen(true);
          return;
        }
      }
      setOpen(false);
      setQuery('');
    };

    editor.on('update', onUpdate);
    editor.on('selectionUpdate', onUpdate);
    return () => {
      editor.off('update', onUpdate);
      editor.off('selectionUpdate', onUpdate);
    };
  }, [editor]);

  if (!open || filtered.length === 0) return null;

  let itemIndex = 0;

  return (
    <div className='slash-menu' style={{ top: position.top, left: position.left }}>
      {groups.map(group => (
        <div key={group}>
          <p className='slash-group-label'>{group}</p>
          {filtered.filter(c => c.group === group).map(cmd => {
            const idx = itemIndex++;
            return (
              <button
                key={cmd.label}
                className={selected === idx ? 'slash-item active' : 'slash-item'}
                onClick={() => executeCommand(cmd)}
                onMouseEnter={() => setSelected(idx)}
              >
                <span className='slash-icon'><cmd.icon size={14} /></span>
                <span>{cmd.label}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}