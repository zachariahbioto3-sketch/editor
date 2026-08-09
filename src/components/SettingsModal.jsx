import { useState } from 'react';
import { X, Type, Layout, Save, Trash2, Download, FileJson, AlignLeft } from 'lucide-react';

const AUTOSAVE_KEY = 'nenogram_doc';
const TITLE_KEY = 'nenogram_title';

const SECTIONS = ['Editor', 'Appearance', 'Document', 'About'];

function Section({ title, children }) {
  return (
    <div className='settings-section'>
      <p className='settings-section-title'>{title}</p>
      <div className='settings-section-body'>{children}</div>
    </div>
  );
}

function Row({ label, hint, children }) {
  return (
    <div className='settings-row'>
      <div className='settings-row-left'>
        <span className='settings-row-label'>{label}</span>
        {hint && <span className='settings-row-hint'>{hint}</span>}
      </div>
      <div className='settings-row-right'>{children}</div>
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      className={value ? 'settings-toggle on' : 'settings-toggle off'}
      onClick={() => onChange(!value)}
    >
      <span className='settings-toggle-thumb' />
    </button>
  );
}

function Select({ value, onChange, options }) {
  return (
    <select className='settings-select' value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Slider({ value, onChange, min, max, step, unit }) {
  return (
    <div className='settings-slider-wrap'>
      <input
        type='range'
        className='settings-slider'
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
      <span className='settings-slider-value'>{value}{unit}</span>
    </div>
  );
}

export default function SettingsModal({ open, onClose }) {
  const [active, setActive] = useState('Editor');

  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('s_fontSize') || 16));
  const [lineHeight, setLineHeight] = useState(() => Number(localStorage.getItem('s_lineHeight') || 1.8));
  const [spellcheck, setSpellcheck] = useState(() => localStorage.getItem('s_spellcheck') !== 'false');
  const [autosave, setAutosave] = useState(() => localStorage.getItem('s_autosave') !== 'false');
  const [font, setFont] = useState(() => localStorage.getItem('s_font') || 'geist');
  const [width, setWidth] = useState(() => Number(localStorage.getItem('s_width') || 680));

  const save = () => {
    localStorage.setItem('s_fontSize', fontSize);
    localStorage.setItem('s_lineHeight', lineHeight);
    localStorage.setItem('s_spellcheck', spellcheck);
    localStorage.setItem('s_autosave', autosave);
    localStorage.setItem('s_font', font);
    localStorage.setItem('s_width', width);
    onClose();
  };

  const clearDocument = () => {
    if (window.confirm('Clear the current document? This cannot be undone.')) {
      localStorage.removeItem(AUTOSAVE_KEY);
      localStorage.removeItem(TITLE_KEY);
      window.location.reload();
    }
  };

  const exportJson = () => {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return;
    const blob = new Blob([JSON.stringify(JSON.parse(raw), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (localStorage.getItem(TITLE_KEY) || 'document') + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!open) return null;

  return (
    <div className='settings-overlay' onClick={onClose}>
      <div className='settings-modal' onClick={e => e.stopPropagation()}>

        <div className='settings-header'>
          <span className='settings-title'>Settings</span>
          <button className='settings-close' onClick={onClose}><X size={15} /></button>
        </div>

        <div className='settings-body'>
          <aside className='settings-nav'>
            {SECTIONS.map(s => (
              <button
                key={s}
                className={active === s ? 'settings-nav-item active' : 'settings-nav-item'}
                onClick={() => setActive(s)}
              >{s}</button>
            ))}
          </aside>

          <div className='settings-content'>

            {active === 'Editor' && (
              <>
                <Section title='Typography'>
                  <Row label='Font Size' hint='Editor text size'>
                    <Slider value={fontSize} onChange={setFontSize} min={12} max={24} step={1} unit='px' />
                  </Row>
                  <Row label='Line Height' hint='Space between lines'>
                    <Slider value={lineHeight} onChange={setLineHeight} min={1.2} max={2.4} step={0.1} unit='x' />
                  </Row>
                  <Row label='Font Family' hint='Editor typeface'>
                    <Select value={font} onChange={setFont} options={[
                      { value: 'geist', label: 'Geist (Default)' },
                      { value: 'mono', label: 'JetBrains Mono' },
                      { value: 'serif', label: 'Georgia (Serif)' },
                      { value: 'system', label: 'System UI' },
                    ]} />
                  </Row>
                </Section>
                <Section title='Behaviour'>
                  <Row label='Spell Check' hint='Underline spelling errors'>
                    <Toggle value={spellcheck} onChange={setSpellcheck} />
                  </Row>
                  <Row label='Autosave' hint='Save to localStorage on every keystroke'>
                    <Toggle value={autosave} onChange={setAutosave} />
                  </Row>
                </Section>
              </>
            )}

            {active === 'Appearance' && (
              <>
                <Section title='Layout'>
                  <Row label='Editor Width' hint='Max content width in px'>
                    <Slider value={width} onChange={setWidth} min={480} max={960} step={20} unit='px' />
                  </Row>
                </Section>
                <Section title='Theme'>
                  <Row label='Color Theme' hint='More themes coming soon'>
                    <Select value='dark' onChange={() => {}} options={[
                      { value: 'dark', label: 'Dark (Default)' },
                      { value: 'light', label: 'Light (Coming Soon)' },
                      { value: 'sepia', label: 'Sepia (Coming Soon)' },
                    ]} />
                  </Row>
                  <Row label='Accent Color' hint='UI highlight color'>
                    <Select value='blue' onChange={() => {}} options={[
                      { value: 'blue', label: '#adc6ff (Default)' },
                      { value: 'green', label: 'Mint (Coming Soon)' },
                      { value: 'purple', label: 'Lavender (Coming Soon)' },
                    ]} />
                  </Row>
                </Section>
              </>
            )}

            {active === 'Document' && (
              <>
                <Section title='Export'>
                  <Row label='Export as JSON' hint='Download Tiptap native format'>
                    <button className='settings-action-btn' onClick={exportJson}>
                      <FileJson size={14} />
                      <span>Download JSON</span>
                    </button>
                  </Row>
                </Section>
                <Section title='Danger Zone'>
                  <Row label='Clear Document' hint='Wipe editor content and title'>
                    <button className='settings-action-btn danger' onClick={clearDocument}>
                      <Trash2 size={14} />
                      <span>Clear</span>
                    </button>
                  </Row>
                </Section>
              </>
            )}

            {active === 'About' && (
              <Section title='Nenogram Editor'>
                <div className='settings-about'>
                  <p className='settings-about-logo'>Nenogram</p>
                  <p className='settings-about-version'>v0.1.0 — Prototype</p>
                  <p className='settings-about-desc'>A rich text editor built with Tiptap + React. Designed for the Nenogram Technologies platform. Django integration coming soon.</p>
                  <div className='settings-about-stack'>
                    <span>Tiptap 2.x</span>
                    <span>React 19</span>
                    <span>Vite 6</span>
                    <span>Nenogram Design System</span>
                  </div>
                </div>
              </Section>
            )}

          </div>
        </div>

        <div className='settings-footer'>
          <button className='settings-cancel-btn' onClick={onClose}>Cancel</button>
          <button className='settings-save-btn' onClick={save}>Save Changes</button>
        </div>

      </div>
    </div>
  );
}