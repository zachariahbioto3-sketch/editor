import { useEditor, EditorContent } from '@tiptap/react';
import { useEffect, useState, useRef } from 'react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import Link from '@tiptap/extension-link';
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
import { ResizableImageExtension } from './ResizableImageExtension';
import Toolbar from './Toolbar';
import JsonPreview from './JsonPreview';
import BubbleMenuAi from './BubbleMenuAi';
import SearchReplace from './SearchReplace';
import SlashCommand from './SlashCommand';
import ImageModal from './ImageModal';
import ShortcutsModal from './ShortcutsModal';
import LinkPopover from './LinkPopover';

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
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [goal, setGoal] = useState(() => Number(localStorage.getItem('nn_goal') || 1000));

  const fontMap = {
    'geist':        "'Geist', system-ui, sans-serif",
    'inter':        "'Inter', system-ui, sans-serif",
    'lato':         "'Lato', system-ui, sans-serif",
    'nunito':       "'Nunito', system-ui, sans-serif",
    'dm-sans':      "'DM Sans', system-ui, sans-serif",
    'plus-jakarta': "'Plus Jakarta Sans', system-ui, sans-serif",
    'outfit':       "'Outfit', system-ui, sans-serif",
    'merriweather': "'Merriweather', Georgia, serif",
    'lora':         "'Lora', Georgia, serif",
    'playfair':     "'Playfair Display', Georgia, serif",
    'source-serif': "'Source Serif 4', Georgia, serif",
    'eb-garamond':  "'EB Garamond', Georgia, serif",
    'crimson':      "'Crimson Pro', Georgia, serif",
    'mono':         "'JetBrains Mono', monospace",
    'fira-code':    "'Fira Code', monospace",
    'source-code':  "'Source Code Pro', monospace",
    'ibm-plex':     "'IBM Plex Mono', monospace",
    'serif':        "Georgia, serif",
    'system':       "system-ui, sans-serif",
  };

  const applyFont = () => {
    const key = localStorage.getItem('s_font') || 'geist';
    const family = fontMap[key] || fontMap['geist'];
    document.documentElement.style.setProperty('--editor-font', family);
  };

  useEffect(() => {
    applyFont();
    const onStorage = (e) => { if (e.key === 's_font') applyFont(); };
    const onSaved = () => applyFont();
    window.addEventListener('storage', onStorage);
    window.addEventListener('nenogram:settings-saved', onSaved);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('nenogram:settings-saved', onSaved);
    };
  }, []);
  const dropIndicatorRef = useRef(null);
  const editorScrollRef = useRef(null);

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
      ResizableImageExtension,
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
      handleDrop(view, event) {
        const nodeType = event.dataTransfer?.getData('application/nenogram-node-type');
        const fromPosStr = event.dataTransfer?.getData('application/nenogram-node-pos');

        if (nodeType === 'image' && fromPosStr) {
          event.preventDefault();
          hideDropIndicator();

          const fromPos = parseInt(fromPosStr, 10);
          const coords = { left: event.clientX, top: event.clientY };
          const dropResult = view.posAtCoords(coords);
          if (!dropResult) return true;

          const toPos = dropResult.pos;
          const { state, dispatch } = view;
          const node = state.doc.nodeAt(fromPos);
          if (!node) return true;

          const tr = state.tr;
          const insertPos = fromPos < toPos
            ? toPos - node.nodeSize
            : toPos;

          tr.delete(fromPos, fromPos + node.nodeSize);
          tr.insert(insertPos, node);
          dispatch(tr);
          return true;
        }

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
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const tag = document.activeElement.tagName.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea') {
          setShortcutsOpen(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const showDropIndicator = (y) => {
    const el = dropIndicatorRef.current;
    if (!el) return;
    el.style.display = 'block';
    el.style.top = y + 'px';
  };

  const hideDropIndicator = () => {
    const el = dropIndicatorRef.current;
    if (el) el.style.display = 'none';
  };

  const handleDragOver = (e) => {
    const nodeType = e.dataTransfer?.types?.includes('application/nenogram-node-type');
    if (!nodeType) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const scrollEl = editorScrollRef.current;
    if (!scrollEl) return;
    const rect = scrollEl.getBoundingClientRect();
    showDropIndicator(e.clientY - rect.top + scrollEl.scrollTop);
  };

  const handleDragLeave = () => {
    hideDropIndicator();
  };

  const handleImageInsert = (src) => {
    if (!editor || !src) return;
    editor.chain().focus().setImage({ src }).run();
  };

  if (!editor) return null;

  const wordCount = editor.storage.characterCount.words();
  const charCount = editor.storage.characterCount.characters();
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className='editor-container'>
      <BubbleMenuAi editor={editor} onOpenAi={onOpenAi} />
      <LinkPopover editor={editor} />
      <SlashCommand editor={editor} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ImageModal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onInsert={handleImageInsert}
      />
      <div className={focusMode ? 'toolbar-wrap focus' : 'toolbar-wrap'}>
        <Toolbar
          editor={editor}
          onSearchOpen={() => setSearchOpen(true)}
          onImageOpen={() => setImageModalOpen(true)}
        />
      </div>
      {searchOpen && <SearchReplace editor={editor} onClose={() => setSearchOpen(false)} />}
      <div
        className='editor-scroll'
        ref={editorScrollRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className='drop-indicator' ref={dropIndicatorRef} />
        <div className='editor-prose'>
          <EditorContent editor={editor} />
        </div>
      </div>
      {goalOpen && (
        <div className='goal-bar-wrap'>
          <div className='goal-bar-track'>
            <div
              className='goal-bar-fill'
              style={{ width: Math.min(100, Math.round((wordCount / goal) * 100)) + '%' }}
            />
          </div>
          <span className='goal-bar-label'>{wordCount} / {goal} words ({Math.min(100, Math.round((wordCount / goal) * 100))}%)</span>
        </div>
      )}
      <div className='editor-statusbar'>
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        <span>{readingTime} min read</span>
        <button className='statusbar-btn' onClick={() => setGoalOpen(g => !g)} title='Word Count Goal'>
          <span>Goal</span>
        </button>
        {goalOpen && (
          <input
            className='goal-input'
            type='number'
            min={100}
            max={100000}
            step={100}
            value={goal}
            onChange={e => { setGoal(Number(e.target.value)); localStorage.setItem('nn_goal', e.target.value); }}
            title='Set word count goal'
          />
        )}
        <JsonPreview editor={editor} />
        <button className='statusbar-btn' onClick={() => setShortcutsOpen(true)} title='Keyboard Shortcuts (?)'>
          <span>?</span>
        </button>
      </div>
    </div>
  );
}