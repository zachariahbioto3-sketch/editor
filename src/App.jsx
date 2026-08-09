import { useState, useRef, useEffect } from 'react';
import Editor from './components/Editor';
import Sidebar from './components/Sidebar';
import AiPanel from './components/AiPanel';
import Settings, { loadSettings, defaultSettings } from './components/Settings';
import { Focus, Sparkles } from 'lucide-react';

const TITLE_KEY = 'nenogram_title';

export default function App() {
  const [focusMode, setFocusMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');
  const [editorRef, setEditorRef] = useState(null);
  const [title, setTitle] = useState(() => localStorage.getItem(TITLE_KEY) || 'Untitled Document');
  const [editingTitle, setEditingTitle] = useState(false);
  const [settings, setSettings] = useState(() => loadSettings() || defaultSettings);
  const titleRef = useRef(null);

  const tabs = ['Editor', 'Preview', 'Settings'];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-font', settings.fontFamily);
    document.documentElement.setAttribute('data-width', settings.editorWidth);
    document.documentElement.setAttribute('data-line-height', settings.lineHeight);
    document.documentElement.style.setProperty('--editor-font-size', settings.fontSize + 'px');
  }, [settings]);

  useEffect(() => {
    if (editingTitle && titleRef.current) {
      titleRef.current.focus();
      const range = document.createRange();
      range.selectNodeContents(titleRef.current);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    }
  }, [editingTitle]);

  const handleTitleBlur = () => {
    const newTitle = titleRef.current?.innerText.trim() || 'Untitled Document';
    setTitle(newTitle);
    localStorage.setItem(TITLE_KEY, newTitle);
    setEditingTitle(false);
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); titleRef.current?.blur(); }
    if (e.key === 'Escape') { titleRef.current.innerText = title; titleRef.current?.blur(); }
  };

  return (
    <div className={focusMode ? 'app focus-mode' : 'app'}>
      <header className='app-header'>
        <div className='app-header-left'>
          <span className='app-logo'>Nenogram</span>
          <div
            ref={titleRef}
            className={editingTitle ? 'doc-title editing' : 'doc-title'}
            contentEditable={editingTitle}
            suppressContentEditableWarning
            onClick={() => setEditingTitle(true)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            title='Click to edit title'
          >{title}</div>
          <nav className='app-tabs'>
            {tabs.map(tab => (
              <button
                key={tab}
                className={activeTab === tab.toLowerCase() ? 'app-tab active' : 'app-tab'}
                onClick={() => setActiveTab(tab.toLowerCase())}
              >{tab}</button>
            ))}
          </nav>
        </div>
        <div className='app-header-right'>
          <button
            className={aiOpen ? 'header-btn active' : 'header-btn'}
            onClick={() => setAiOpen(!aiOpen)}
            title='AI Assistant'
          ><Sparkles size={14} /><span>AI</span></button>
          <button
            className={focusMode ? 'header-btn active' : 'header-btn'}
            onClick={() => setFocusMode(!focusMode)}
            title='Focus Mode'
          ><Focus size={14} /><span>Focus</span></button>
        </div>
      </header>

      <div className='app-body'>
        <Sidebar
          open={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          editor={editorRef}
          focusMode={focusMode}
        />
        <main className='app-main'>
          {activeTab === 'settings' ? (
            <Settings settings={settings} onChange={setSettings} />
          ) : (
            <Editor
              onEditorReady={setEditorRef}
              focusMode={focusMode}
              onOpenAi={() => setAiOpen(true)}
              settings={settings}
            />
          )}
        </main>
        <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} />
      </div>
    </div>
  );
}