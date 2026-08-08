import { BubbleMenu } from '@tiptap/react';
import { Bold, Italic, Underline, Link, Sparkles, RefreshCw, FileText } from 'lucide-react';

export default function BubbleMenuAi({ editor, onOpenAi }) {
  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) editor.chain().focus().setLink({ href: url, target: '_blank' }).run();
  };

  const shouldShow = ({ editor, state, from, to }) => {
    const { doc, selection } = state;
    const { empty } = selection;
    if (empty) return false;
    if (!editor.isEditable) return false;
    try {
      const resolvedFrom = doc.resolve(from);
      const resolvedTo = doc.resolve(to);
      if (!resolvedFrom.parent.inlineContent || !resolvedTo.parent.inlineContent) return false;
    } catch {
      return false;
    }
    return true;
  };

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      tippyOptions={{ duration: 150, placement: 'top' }}
      className='bubble-menu'
    >
      <div className='bubble-group'>
        <button
          className={editor.isActive('bold') ? 'bubble-btn active' : 'bubble-btn'}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title='Bold'
        >
          <Bold size={13} />
        </button>
        <button
          className={editor.isActive('italic') ? 'bubble-btn active' : 'bubble-btn'}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title='Italic'
        >
          <Italic size={13} />
        </button>
        <button
          className={editor.isActive('underline') ? 'bubble-btn active' : 'bubble-btn'}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title='Underline'
        >
          <Underline size={13} />
        </button>
        <button
          className={editor.isActive('link') ? 'bubble-btn active' : 'bubble-btn'}
          onClick={addLink}
          title='Link'
        >
          <Link size={13} />
        </button>
      </div>

      <div className='bubble-divider' />

      <div className='bubble-group'>
        <button className='bubble-btn ai' onClick={onOpenAi} title='Rephrase (Coming Soon)'>
          <RefreshCw size={13} />
          <span>Rephrase</span>
        </button>
        <button className='bubble-btn ai' onClick={onOpenAi} title='Summarize (Coming Soon)'>
          <FileText size={13} />
          <span>Summarize</span>
        </button>
        <button className='bubble-btn ai glow' onClick={onOpenAi} title='AI Assistant (Coming Soon)'>
          <Sparkles size={13} />
          <span>AI</span>
        </button>
      </div>
    </BubbleMenu>
  );
}