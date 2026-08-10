import { useState } from 'react';
import { X, FileJson, Trash2, Sun, Moon } from 'lucide-react';
import { loadTheme, saveTheme, applyTheme, defaultAccent } from '../themeStore';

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

function hexToRgbInline(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

export default function SettingsModal({ open, onClose }) {
  const [active, setActive] = useState('Editor');

  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('s_fontSize') || 16));
  const [lineHeight, setLineHeight] = useState(() => Number(localStorage.getItem('s_lineHeight') || 1.8));
  const [spellcheck, setSpellcheck] = useState(() => localStorage.getItem('s_spellcheck') !== 'false');
  const [autosave, setAutosave] = useState(() => localStorage.getItem('s_autosave') !== 'false');
  const [font, setFont] = useState(() => localStorage.getItem('s_font') || 'geist');
  const [width, setWidth] = useState(() => Number(localStorage.getItem('s_width') || 680));

  const [savedSnapshot] = useState(() => loadTheme());
  const [localTheme, setLocalTheme] = useState(() => loadTheme().theme);
  const [localAccent, setLocalAccent] = useState(() => loadTheme().accent);

  const handleThemeChange = (t) => {
    setLocalTheme(t);
    applyTheme(t, localAccent);
  };

  const handleAccentChange = (a) => {
    setLocalAccent(a);
    applyTheme(localTheme, a);
  };

  const handleClose = () => {
    applyTheme(savedSnapshot.theme, savedSnapshot.accent);
    onClose();
  };

  const save = () => {
    localStorage.setItem('s_fontSize', fontSize);
    localStorage.setItem('s_lineHeight', lineHeight);
    localStorage.setItem('s_spellcheck', spellcheck);
    localStorage.setItem('s_autosave', autosave);
    localStorage.setItem('s_font', font);
    localStorage.setItem('s_width', width);
    saveTheme(localTheme, localAccent);
    window.dispatchEvent(new CustomEvent('nenogram:settings-saved'));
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
    <div className='settings-overlay' onClick={handleClose}>
      <div className='settings-modal' onClick={e => e.stopPropagation()}>

        <div className='settings-header'>
          <span className='settings-title'>Settings</span>
          <button className='settings-close' onClick={handleClose}><X size={15} /></button>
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
                      { value: 'inter', label: 'Inter' },
                      { value: 'lato', label: 'Lato' },
                      { value: 'nunito', label: 'Nunito' },
                      { value: 'dm-sans', label: 'DM Sans' },
                      { value: 'plus-jakarta', label: 'Plus Jakarta Sans' },
                      { value: 'outfit', label: 'Outfit' },
                      { value: 'merriweather', label: 'Merriweather' },
                      { value: 'lora', label: 'Lora' },
                      { value: 'playfair', label: 'Playfair Display' },
                      { value: 'source-serif', label: 'Source Serif 4' },
                      { value: 'eb-garamond', label: 'EB Garamond' },
                      { value: 'crimson', label: 'Crimson Pro' },
                      { value: 'mono', label: 'JetBrains Mono' },
                      { value: 'fira-code', label: 'Fira Code' },
                      { value: 'source-code', label: 'Source Code Pro' },
                      { value: 'ibm-plex', label: 'IBM Plex Mono' },
                      { value: 'serif', label: 'Georgia' },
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
                  <Row label='Color Theme' hint='Applies instantly across the entire UI'>
                    <div className='settings-theme-toggle'>
                      <button
                        className={`theme-mode-btn ${localTheme === 'light' ? 'active' : ''}`}
                        onClick={() => handleThemeChange('light')}
                        title='Light mode'
                      >
                        <Sun size={13} />
                        <span>Light</span>
                      </button>
                      <button
                        className={`theme-mode-btn ${localTheme === 'dark' ? 'active' : ''}`}
                        onClick={() => handleThemeChange('dark')}
                        title='Dark mode'
                      >
                        <Moon size={13} />
                        <span>Dark</span>
                      </button>
                    </div>
                  </Row>
                  <Row label='Accent Color' hint='Applied to all interactive elements in real time'>
                    <div className='settings-accent-full'>
                      <div className='settings-accent-presets'>
                        {['#adc6ff','#74c0fc','#63e6be','#69db7c','#ffd43b','#ff922b','#ff6b6b','#f783ac','#da77f2','#9775fa','#ffffff','#888888'].map(c => (
                          <button
                            key={c}
                            className={localAccent === c ? 'accent-preset active' : 'accent-preset'}
                            style={{ background: c }}
                            onClick={() => handleAccentChange(c)}
                            title={c}
                          />
                        ))}
                      </div>
                      <div className='settings-accent-wrap'>
                        <input
                          type='color'
                          className='settings-color-picker'
                          value={localAccent}
                          onChange={e => handleAccentChange(e.target.value)}
                        />
                        <span className='settings-accent-hex'>{localAccent}</span>
                        <button
                          className='settings-accent-reset'
                          onClick={() => handleAccentChange(defaultAccent)}
                          title='Reset to default'
                        >Reset</button>
                      </div>
                    </div>
                  </Row>
                  <Row label='Preview' hint='Current accent applied live'>
                    <div className='settings-accent-preview'>
                      <div className='accent-preview-bar' style={{ background: localAccent }} />
                      <div
                        className='accent-preview-chip'
                        style={{
                          background: `rgba(${hexToRgbInline(localAccent)}, ${localTheme === 'dark' ? '0.12' : '0.15'})`,
                          color: localAccent,
                          border: `1px solid ${localAccent}`
                        }}
                      >
                        Active
                      </div>
                      <div
                        className='accent-preview-chip solid'
                        style={{ background: localAccent, color: '#000' }}
                      >
                        Button
                      </div>
                    </div>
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
          <button className='settings-cancel-btn' onClick={handleClose}>Cancel</button>
          <button className='settings-save-btn' onClick={save}>Save Changes</button>
        </div>

      </div>
    </div>
  );
}