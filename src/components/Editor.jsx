import { useEditor, EditorContent } from '@tiptap/react';
import { useEffect, useState } from 'react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Blockquote from '@tiptap/extension-blockquote';
import CharacterCount from '@tiptap/extension-character-count';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import { common, createLowlight } from 'lowlight';
import Toolbar from './Toolbar';
import JsonPreview from './JsonPreview';
import BubbleMenuAi from './BubbleMenuAi';
import SearchReplace from './SearchReplace';
import SlashCommand from './SlashCommand';

const lowlight = createLowlight(common);
const AUTOSAVE_KEY = 'nenogram_doc';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Editor({ onEditorReady, focusMode, onOpenAi }) {
  const [searchOpen, setSearchOpen] = useState(false);

  const savedContent = (() => {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  })();

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        blockquote: false,
        strike: false,
      }),
      Underline,
      Strike,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'editor-link' },
      }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      CodeBlockLowlight.configure({ lowlight }),
      Blockquote,
      CharacterCount,
      Placeholder.configure({
        placeholder: 'Type / for commands or start writing...',
      }),
    ],
    content: savedContent || '<p></p>',
    editorProps: {
      attributes: {
        class: 'tiptap-editor',
        spellcheck: 'true',
      },
      handleDrop(view, event, slice, moved) {
        const files = Array.from(event.dataTransfer?.files || []);
        const imageFile = files.find(f => f.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        fileToBase64(imageFile).then(base64 => {
          const { schema } = view.state;
          const node = schema.nodes.image.create({ src: base64 });
          const transaction = view.state.tr.replaceSelectionWith(node);
          view.dispatch(transaction);
        });
        return true;
      },
      handlePaste(view, event) {
        const items = Array.from(event.clipboardData?.items || []);
        const imageItem = items.find(i => i.type.startsWith('image/'));
        if (!imageItem) return false;
        event.preventDefault();
        const file = imageItem.getAsFile();
        fileToBase64(file).then(base64 => {
          const { schema } = view.state;
          const node = schema.nodes.image.create({ src: base64 });
          const transaction = view.state.tr.replaceSelectionWith(node);
          view.dispatch(transaction);
        });
        return true;
      },
    },
    onUpdate({ editor }) {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(editor.getJSON()));
      } catch {}
    },
  });

  useEffect(() => {
    if (editor && onEditorReady) onEditorReady(editor);
  }, [editor, onEditorReady]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!editor) return null;

  const wordCount = editor.storage.characterCount.words();
  const charCount = editor.storage.characterCount.characters();
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className='editor-container'>
      <BubbleMenuAi editor={editor} onOpenAi={onOpenAi} />
      <SlashCommand editor={editor} />
      <div className={focusMode ? 'toolbar-wrap focus' : 'toolbar-wrap'}>
        <Toolbar editor={editor} onSearchOpen={() => setSearchOpen(true)} />
      </div>
      {searchOpen && <SearchReplace editor={editor} onClose={() => setSearchOpen(false)} />}
      <div className='editor-scroll'>
        <div className='editor-prose'>
          <EditorContent editor={editor} />
        </div>
      </div>
      <div className='editor-statusbar'>
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        <span>{readingTime} min read</span>
        <JsonPreview editor={editor} />
      </div>
    </div>
  );
}