import { Settings2 } from 'lucide-react';

const SETTINGS_KEY = 'nenogram_settings';

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

export const defaultSettings = {
  theme: 'dark',
  fontFamily: 'sans',
  fontSize: 16,
  lineHeight: 'normal',
  editorWidth: 'medium',
  spellCheck: true,
  autosave: true,
  showStatusBar: true,
  placeholder: 'Type / for commands or start writing...',
};

export default function Settings({ settings, onChange }) {
  const set = (key, value) => {
    const updated = { ...settings, [key]: value };
    onChange(updated);
    saveSettings(updated);
  };

  return (
    <div className='settings-panel'>
      <div className='settings-header'>
        <Settings2 size={16} />
        <span>Settings</span>
      </div>

      <div className='settings-body'>

        <div className='settings-section'>
          <h3 className='settings-section-title'>Appearance</h3>

          <div className='settings-row'>
            <label>Theme</label>
            <div className='settings-toggle-group'>
              {['light', 'dark'].map(t => (
                <button
                  key={t}
                  className={settings.theme === t ? 'toggle-btn active' : 'toggle-btn'}
                  onClick={() => set('theme', t)}
                >{t}</button>
              ))}
            </div>
          </div>

          <div className='settings-row'>
            <label>Font Family</label>
            <select className='settings-select' value={settings.fontFamily} onChange={e => set('fontFamily', e.target.value)}>
              <option value='sans'>Sans-serif</option>
              <option value='serif'>Serif</option>
              <option value='mono'>Monospace</option>
            </select>
          </div>

          <div className='settings-row'>
            <label>Font Size <span className='settings-value'>{settings.fontSize}px</span></label>
            <input
              type='range' min={13} max={24} step={1}
              className='settings-range'
              value={settings.fontSize}
              onChange={e => set('fontSize', Number(e.target.value))}
            />
          </div>

          <div className='settings-row'>
            <label>Line Height</label>
            <select className='settings-select' value={settings.lineHeight} onChange={e => set('lineHeight', e.target.value)}>
              <option value='compact'>Compact</option>
              <option value='normal'>Normal</option>
              <option value='relaxed'>Relaxed</option>
            </select>
          </div>

          <div className='settings-row'>
            <label>Editor Width</label>
            <select className='settings-select' value={settings.editorWidth} onChange={e => set('editorWidth', e.target.value)}>
              <option value='narrow'>Narrow</option>
              <option value='medium'>Medium</option>
              <option value='wide'>Wide</option>
              <option value='full'>Full</option>
            </select>
          </div>
        </div>

        <div className='settings-section'>
          <h3 className='settings-section-title'>Editor</h3>

          <div className='settings-row'>
            <label>Spell Check</label>
            <button
              className={settings.spellCheck ? 'settings-switch on' : 'settings-switch'}
              onClick={() => set('spellCheck', !settings.spellCheck)}
            ><span className='switch-thumb' /></button>
          </div>

          <div className='settings-row'>
            <label>Autosave</label>
            <button
              className={settings.autosave ? 'settings-switch on' : 'settings-switch'}
              onClick={() => set('autosave', !settings.autosave)}
            ><span className='switch-thumb' /></button>
          </div>

          <div className='settings-row'>
            <label>Show Status Bar</label>
            <button
              className={settings.showStatusBar ? 'settings-switch on' : 'settings-switch'}
              onClick={() => set('showStatusBar', !settings.showStatusBar)}
            ><span className='switch-thumb' /></button>
          </div>

          <div className='settings-row column'>
            <label>Placeholder Text</label>
            <input
              type='text'
              className='settings-input'
              value={settings.placeholder}
              onChange={e => set('placeholder', e.target.value)}
            />
          </div>
        </div>

        <div className='settings-section'>
          <h3 className='settings-section-title'>Danger Zone</h3>
          <div className='settings-row'>
            <label>Clear Document</label>
            <button
              className='settings-danger-btn'
              onClick={() => {
                if (confirm('Clear the entire document? This cannot be undone.')) {
                  localStorage.removeItem('nenogram_doc');
                  window.location.reload();
                }
              }}
            >Clear</button>
          </div>
          <div className='settings-row'>
            <label>Reset Settings</label>
            <button
              className='settings-danger-btn'
              onClick={() => {
                onChange(defaultSettings);
                saveSettings(defaultSettings);
              }}
            >Reset</button>
          </div>
        </div>

      </div>
    </div>
  );
}