import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Hash } from 'lucide-react';

function extractHeadings(editor) {
  if (!editor) return [];
  const headings = [];
  editor.state.doc.forEach((node, offset) => {
    if (node.type.name === 'heading') {
      headings.push({
        level: node.attrs.level,
        text: node.textContent,
        pos: offset,
      });
    }
  });
  return headings;
}

export default function Sidebar({ open, onToggle, editor, focusMode }) {
  const [headings, setHeadings] = useState([]);

  useEffect(() => {
    if (!editor) return;
    const update = () => setHeadings(extractHeadings(editor));
    editor.on('update', update);
    update();
    return () => editor.off('update', update);
  }, [editor]);

  const scrollToHeading = (pos) => {
    if (!editor) return;
    editor.commands.setTextSelection(pos);
    editor.commands.scrollIntoView();
  };

  if (focusMode) return null;

  return (
    <aside className={open ? 'sidebar open' : 'sidebar closed'}>
      <div className='sidebar-inner'>
        {open && (
          <>
            <div className='sidebar-header'>
              <span className='sidebar-title'>Outline</span>
              <button className='sidebar-toggle' onClick={onToggle} title='Collapse sidebar'>
                <ChevronLeft size={15} />
              </button>
            </div>
            <div className='sidebar-content'>
              {headings.length === 0 ? (
                <p className='sidebar-empty'>Add headings to see outline</p>
              ) : (
                headings.map((h, i) => (
                  <button
                    key={i}
                    className={'outline-item level-' + h.level}
                    onClick={() => scrollToHeading(h.pos)}
                    title={h.text}
                  >
                    <Hash size={11} className='outline-icon' />
                    <span>{h.text || 'Untitled'}</span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
        {!open && (
          <button className='sidebar-toggle collapsed' onClick={onToggle} title='Expand sidebar'>
            <ChevronRight size={15} />
          </button>
        )}
      </div>
    </aside>
  );
}