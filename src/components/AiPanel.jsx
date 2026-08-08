import { useState } from 'react';
import { Sparkles, MessageSquare, RefreshCw, FileText, CheckCircle, Zap, X, ChevronRight } from 'lucide-react';

const tabs = [
  { id: 'chat', label: 'Chat', icon: MessageSquare, description: 'Ask anything about your document', placeholder: 'Ask the AI about your writing...' },
  { id: 'continue', label: 'Continue', icon: Zap, description: 'AI extends your writing from where you stopped', placeholder: null },
  { id: 'rephrase', label: 'Rephrase', icon: RefreshCw, description: 'Rewrite selected text in a different tone', placeholder: null },
  { id: 'summarize', label: 'Summarize', icon: FileText, description: 'Condense your document or selection', placeholder: null },
  { id: 'grammar', label: 'Grammar', icon: CheckCircle, description: 'Check style and grammar inline', placeholder: null },
];

function ComingSoonBadge() {
  return (
    <span className='ai-coming-soon-badge'>
      Coming Soon
    </span>
  );
}

export default function AiPanel({ open, onClose }) {
  const [activeTab, setActiveTab] = useState('chat');
  const [input, setInput] = useState('');

  const current = tabs.find(t => t.id === activeTab);

  if (!open) return null;

  return (
    <aside className='ai-panel'>
      <div className='ai-panel-header'>
        <div className='ai-panel-title'>
          <Sparkles size={14} className='ai-sparkle' />
          <span>AI Assistant</span>
          <ComingSoonBadge />
        </div>
        <button className='ai-close-btn' onClick={onClose}>
          <X size={14} />
        </button>
      </div>

      <div className='ai-tabs'>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'ai-tab active' : 'ai-tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={13} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className='ai-panel-body'>
        <p className='ai-tab-description'>{current.description}</p>

        {activeTab === 'chat' && (
          <div className='ai-chat-area'>
            <div className='ai-chat-messages'>
              <div className='ai-message ai-message-assistant'>
                <div className='ai-message-avatar'>
                  <Sparkles size={11} />
                </div>
                <div className='ai-message-bubble'>
                  Hello! I am your AI writing assistant. I can help you write, edit, summarize, and improve your document. This feature is coming soon.
                </div>
              </div>
            </div>
            <div className='ai-chat-input-wrap'>
              <input
                className='ai-chat-input'
                placeholder='Ask the AI about your writing...'
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled
              />
              <button className='ai-send-btn' disabled>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'continue' && (
          <div className='ai-action-area'>
            <div className='ai-action-preview'>
              <p className='ai-preview-label'>AI will continue writing from your last paragraph</p>
              <div className='ai-preview-box'>
                <span className='ai-preview-cursor' />
                <span className='ai-preview-ghost'>The story continues here, flowing naturally from your last thought...</span>
              </div>
            </div>
            <button className='ai-action-btn' disabled>
              <Zap size={14} />
              Continue Writing
              <ComingSoonBadge />
            </button>
          </div>
        )}

        {activeTab === 'rephrase' && (
          <div className='ai-action-area'>
            <p className='ai-preview-label'>Select text in the editor, then choose a tone</p>
            <div className='ai-tone-grid'>
              {['Professional', 'Casual', 'Formal', 'Creative', 'Concise', 'Detailed'].map(tone => (
                <button key={tone} className='ai-tone-btn' disabled>{tone}</button>
              ))}
            </div>
            <button className='ai-action-btn' disabled>
              <RefreshCw size={14} />
              Rephrase Selection
              <ComingSoonBadge />
            </button>
          </div>
        )}

        {activeTab === 'summarize' && (
          <div className='ai-action-area'>
            <p className='ai-preview-label'>Choose what to summarize</p>
            <div className='ai-option-group'>
              <button className='ai-option-btn' disabled>Entire Document</button>
              <button className='ai-option-btn' disabled>Selected Text</button>
            </div>
            <div className='ai-output-box'>
              <p className='ai-output-placeholder'>Summary will appear here...</p>
            </div>
            <button className='ai-action-btn' disabled>
              <FileText size={14} />
              Summarize
              <ComingSoonBadge />
            </button>
          </div>
        )}

        {activeTab === 'grammar' && (
          <div className='ai-action-area'>
            <p className='ai-preview-label'>AI will highlight grammar and style issues inline</p>
            <div className='ai-grammar-preview'>
              <div className='ai-grammar-item'>
                <span className='ai-grammar-dot error' />
                <span className='ai-grammar-text'>Grammar errors will appear here</span>
              </div>
              <div className='ai-grammar-item'>
                <span className='ai-grammar-dot warning' />
                <span className='ai-grammar-text'>Style suggestions will appear here</span>
              </div>
              <div className='ai-grammar-item'>
                <span className='ai-grammar-dot info' />
                <span className='ai-grammar-text'>Readability tips will appear here</span>
              </div>
            </div>
            <button className='ai-action-btn' disabled>
              <CheckCircle size={14} />
              Check Grammar
              <ComingSoonBadge />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}