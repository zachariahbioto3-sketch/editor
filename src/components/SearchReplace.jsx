import { useState, useEffect, useRef } from 'react';
import { X, ChevronUp, ChevronDown, Replace } from 'lucide-react';

export default function SearchReplace({ editor, onClose }) {
  const [search, setSearch] = useState('');
  const [replace, setReplace] = useState('');
  const [results, setResults] = useState(0);
  const searchRef = useRef(null);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!editor || !search) { setResults(0); return; }
    const text = editor.getText();
    const matches = text.match(new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'));
    setResults(matches ? matches.length : 0);
  }, [search, editor]);

  const handleReplace = () => {
    if (!editor || !search) return;
    const content = editor.getHTML();
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const updated = content.replace(regex, replace);
    editor.commands.setContent(updated);
  };

  const handleReplaceAll = () => {
    if (!editor || !search) return;
    const content = editor.getHTML();
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const updated = content.replace(regex, replace);
    editor.commands.setContent(updated);
    setResults(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className='search-bar' onKeyDown={handleKeyDown}>
      <div className='search-group'>
        <input
          ref={searchRef}
          className='search-input'
          placeholder='Search...'
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {results > 0 && <span className='search-count'>{results} found</span>}
        <button className='search-btn' title='Previous'><ChevronUp size={14} /></button>
        <button className='search-btn' title='Next'><ChevronDown size={14} /></button>
      </div>
      <div className='search-group'>
        <input
          className='search-input'
          placeholder='Replace...'
          value={replace}
          onChange={e => setReplace(e.target.value)}
        />
        <button className='search-btn text' onClick={handleReplace} title='Replace'>
          <Replace size={14} />
          <span>Replace</span>
        </button>
        <button className='search-btn text' onClick={handleReplaceAll} title='Replace All'>
          <span>All</span>
        </button>
      </div>
      <button className='search-close' onClick={onClose}><X size={14} /></button>
    </div>
  );
}