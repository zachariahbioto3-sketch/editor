import { useState } from 'react';
import { FileJson, Copy, Download, X, FileText, Code } from 'lucide-react';

export default function JsonPreview({ editor }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState('json');

  if (!editor) return null;

  const getContent = () => {
    if (format === 'json') return JSON.stringify(editor.getJSON(), null, 2);
    if (format === 'html') return editor.getHTML();
    if (format === 'txt') return editor.getText();
    return '';
  };

  const getFilename = () => {
    const title = localStorage.getItem('nenogram_title') || 'document';
    if (format === 'json') return title + '.json';
    if (format === 'html') return title + '.html';
    if (format === 'txt') return title + '.txt';
  };

  const getMime = () => {
    if (format === 'json') return 'application/json';
    if (format === 'html') return 'text/html';
    if (format === 'txt') return 'text/plain';
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([getContent()], { type: getMime() });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getFilename();
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button className='statusbar-btn' onClick={() => setOpen(true)} title='Export Document'>
        <FileJson size={13} />
        <span>Export</span>
      </button>

      {open && (
        <div className='json-modal-overlay' onClick={() => setOpen(false)}>
          <div className='json-modal' onClick={e => e.stopPropagation()}>
            <div className='json-modal-header'>
              <div className='json-modal-title'>
                <span className='json-dot' />
                Export Document
              </div>
              <div className='json-modal-actions'>
                <div className='export-format-tabs'>
                  {['json', 'html', 'txt'].map(f => (
                    <button
                      key={f}
                      className={format === f ? 'export-tab active' : 'export-tab'}
                      onClick={() => setFormat(f)}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button className='json-btn' onClick={handleCopy}>
                  <Copy size={13} />
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button className='json-btn' onClick={handleDownload}>
                  <Download size={13} />
                  <span>Download</span>
                </button>
                <button className='json-btn' onClick={() => setOpen(false)}>
                  <X size={13} />
                </button>
              </div>
            </div>
            <div className='json-modal-body'>
              <pre className='json-content'>{getContent()}</pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}