import {
  Bold, Italic, Underline, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code2,
  Link, Image, Table, Minus,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Undo, Redo, Search, Highlighter, Type, RotateCcw
} from 'lucide-react';
import { useState, useRef } from 'react';

function ToolbarButton({ onClick, active, title, children }) {
  return (
    <button onClick={onClick} title={title} className={active ? 'toolbar-btn active' : 'toolbar-btn'}>
      {children}
    </button>
  );
}

function Divider() {
  return <div className='toolbar-divider' />;
}

function ColorPicker({ editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const colors = ['#e8e8e8','#adc6ff','#ff6b6b','#69db7c','#ffd43b','#ff8787','#74c0fc','#da77f2','#ff922b','#888888'];

  return (
    <div className='color-picker-wrap' ref={ref}>
      <button className='toolbar-btn' title='Text Color' onClick={() => setOpen(!open)}>
        <Type size={16} />
      </button>
      {open && (
        <div className='color-popover'>
          <p className='color-label'>Text Color</p>
          <div className='color-grid'>
            {colors.map(c => (
              <button key={c} className='color-swatch' style={{ background: c }}
                onClick={() => { editor.chain().focus().setColor(c).run(); setOpen(false); }}
              />
            ))}
          </div>
          <button className='color-clear' onClick={() => { editor.chain().focus().unsetColor().run(); setOpen(false); }}>
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

function HighlightPicker({ editor }) {
  const [open, setOpen] = useState(false);
  const colors = ['#ffd43b40','#adc6ff40','#69db7c40','#ff6b6b40','#ff92284a','#da77f240'];

  return (
    <div className='color-picker-wrap'>
      <button className='toolbar-btn' title='Highlight' onClick={() => setOpen(!open)}>
        <Highlighter size={16} />
      </button>
      {open && (
        <div className='color-popover'>
          <p className='color-label'>Highlight</p>
          <div className='color-grid'>
            {colors.map(c => (
              <button key={c} className='color-swatch' style={{ background: c, border: '1px solid rgba(255,255,255,0.1)' }}
                onClick={() => { editor.chain().focus().setHighlight({ color: c }).run(); setOpen(false); }}
              />
            ))}
          </div>
          <button className='color-clear' onClick={() => { editor.chain().focus().unsetHighlight().run(); setOpen(false); }}>
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

export default function Toolbar({ editor, onSearchOpen }) {
  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) editor.chain().focus().setLink({ href: url, target: '_blank' }).run();
  };

  const addImage = () => {
    const url = window.prompt('Enter image URL:');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const addTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  return (
    <div className='toolbar'>
      <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title='Undo (Ctrl+Z)'>
        <Undo size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title='Redo (Ctrl+Y)'>
        <Redo size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title='Bold (Ctrl+B)'>
        <Bold size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title='Italic (Ctrl+I)'>
        <Italic size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title='Underline (Ctrl+U)'>
        <Underline size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title='Strikethrough'>
        <Strikethrough size={16} />
      </ToolbarButton>

      <ColorPicker editor={editor} />
      <HighlightPicker editor={editor} />

      <ToolbarButton onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title='Clear Formatting'>
        <RotateCcw size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title='Heading 1'>
        <Heading1 size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title='Heading 2'>
        <Heading2 size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title='Heading 3'>
        <Heading3 size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title='Align Left'>
        <AlignLeft size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title='Align Center'>
        <AlignCenter size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title='Align Right'>
        <AlignRight size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} title='Justify'>
        <AlignJustify size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title='Bullet List'>
        <List size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title='Ordered List'>
        <ListOrdered size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title='Blockquote'>
        <Quote size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title='Code Block'>
        <Code2 size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={addLink} active={editor.isActive('link')} title='Insert Link'>
        <Link size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={addImage} title='Insert Image'>
        <Image size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={addTable} title='Insert Table'>
        <Table size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title='Horizontal Rule'>
        <Minus size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton onClick={onSearchOpen} title='Search & Replace (Ctrl+F)'>
        <Search size={16} />
      </ToolbarButton>
    </div>
  );
}