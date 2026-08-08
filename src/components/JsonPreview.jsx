import { useState } from 'react';
import { FileJson, Copy, Download, X } from 'lucide-react';

export default function JsonPreview({ editor }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!editor) return null;

  const json = editor.getJSON();
  const jsonString = JSON.stringify(json, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nenogram-document.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button className='statusbar-btn' onClick={() => setOpen(true)} title='View JSON Output'>
        <FileJson size={13} />
        <span>JSON</span>
      </button>

      {open && (
        <div className='json-modal-overlay' onClick={() => setOpen(false)}>
          <div className='json-modal' onClick={e => e.stopPropagation()}>
            <div className='json-modal-header'>
              <div className='json-modal-title'>
                <span className='json-dot' />
                Tiptap JSON Output
              </div>
              <div className='json-modal-actions'>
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
              <pre className='json-content'>{jsonString}</pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}