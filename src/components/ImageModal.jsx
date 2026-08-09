import { useState, useRef, useCallback } from 'react';
import { X, Link, Upload, Camera, Search, Loader } from 'lucide-react';

const TABS = [
  { id: 'url', label: 'URL', icon: Link },
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'search', label: 'Web Search', icon: Search },
  { id: 'camera', label: 'Camera', icon: Camera },
];

const UNSPLASH_ACCESS_KEY = 'YOUR_UNSPLASH_KEY';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ImageModal({ open, onClose, onInsert }) {
  const [tab, setTab] = useState('url');
  const [url, setUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [preview, setPreview] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const handleInsert = (src) => {
    if (!src) return;
    onInsert(src);
    handleClose();
  };

  const handleClose = () => {
    stopCamera();
    setUrl('');
    setPreview(null);
    setSearchQuery('');
    setSearchResults([]);
    setCameraError('');
    onClose();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const base64 = await fileToBase64(file);
    setPreview(base64);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const base64 = await fileToBase64(file);
    setPreview(base64);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      if (UNSPLASH_ACCESS_KEY === 'YOUR_UNSPLASH_KEY') {
        const mockResults = [
          { id: '1', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '1/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '1/800/600' }, alt_description: searchQuery + ' image 1' },
          { id: '2', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '2/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '2/800/600' }, alt_description: searchQuery + ' image 2' },
          { id: '3', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '3/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '3/800/600' }, alt_description: searchQuery + ' image 3' },
          { id: '4', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '4/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '4/800/600' }, alt_description: searchQuery + ' image 4' },
          { id: '5', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '5/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '5/800/600' }, alt_description: searchQuery + ' image 5' },
          { id: '6', urls: { small: 'https://picsum.photos/seed/' + searchQuery + '6/300/200', regular: 'https://picsum.photos/seed/' + searchQuery + '6/800/600' }, alt_description: searchQuery + ' image 6' },
        ];
        setSearchResults(mockResults);
      } else {
        const res = await fetch('https://api.unsplash.com/search/photos?query=' + encodeURIComponent(searchQuery) + '&per_page=12&client_id=' + UNSPLASH_ACCESS_KEY);
        const data = await res.json();
        setSearchResults(data.results || []);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      setCameraError('Camera access denied or not available.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const takeSnapshot = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const base64 = canvas.toDataURL('image/png');
    setPreview(base64);
    stopCamera();
  };

  if (!open) return null;

  return (
    <div className='img-modal-overlay' onClick={handleClose}>
      <div className='img-modal' onClick={e => e.stopPropagation()}>

        <div className='img-modal-header'>
          <span className='img-modal-title'>Insert Image</span>
          <button className='img-modal-close' onClick={handleClose}><X size={15} /></button>
        </div>

        <div className='img-modal-tabs'>
          {TABS.map(t => (
            <button
              key={t.id}
              className={tab === t.id ? 'img-tab active' : 'img-tab'}
              onClick={() => { setTab(t.id); setPreview(null); stopCamera(); }}
            >
              <t.icon size={13} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className='img-modal-body'>

          {tab === 'url' && (
            <div className='img-tab-content'>
              <p className='img-label'>Image URL</p>
              <input
                className='img-input'
                placeholder='https://example.com/image.jpg'
                value={url}
                onChange={e => { setUrl(e.target.value); setPreview(e.target.value); }}
                autoFocus
              />
              {preview && (
                <div className='img-preview-wrap'>
                  <img src={preview} alt='preview' className='img-preview' onError={() => setPreview(null)} />
                </div>
              )}
            </div>
          )}

          {tab === 'upload' && (
            <div className='img-tab-content'>
              {!preview ? (
                <div
                  className='img-dropzone'
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={e => e.preventDefault()}
                >
                  <Upload size={28} className='img-dropzone-icon' />
                  <p className='img-dropzone-text'>Drop an image here or click to browse</p>
                  <p className='img-dropzone-hint'>PNG, JPG, GIF, WEBP supported</p>
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/*'
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                </div>
              ) : (
                <div className='img-preview-wrap'>
                  <img src={preview} alt='preview' className='img-preview' />
                  <button className='img-clear-btn' onClick={() => setPreview(null)}>Choose different image</button>
                </div>
              )}
            </div>
          )}

          {tab === 'search' && (
            <div className='img-tab-content'>
              <div className='img-search-bar'>
                <input
                  className='img-input'
                  placeholder='Search for images...'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  autoFocus
                />
                <button className='img-search-btn' onClick={handleSearch} disabled={searching}>
                  {searching ? <Loader size={14} className='img-spinning' /> : <Search size={14} />}
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className='img-grid'>
                  {searchResults.map(img => (
                    <button
                      key={img.id}
                      className='img-grid-item'
                      onClick={() => handleInsert(img.urls.regular)}
                    >
                      <img src={img.urls.small} alt={img.alt_description} />
                    </button>
                  ))}
                </div>
              )}
              {!searching && searchResults.length === 0 && searchQuery && (
                <p className='img-empty'>No results found. Try a different search.</p>
              )}
              {!searchQuery && (
                <p className='img-empty'>Type a keyword and press Enter to search</p>
              )}
            </div>
          )}

          {tab === 'camera' && (
            <div className='img-tab-content'>
              {!preview && (
                <>
                  <div className='img-camera-wrap'>
                    <video ref={videoRef} className='img-video' autoPlay playsInline muted />
                    {!cameraActive && (
                      <div className='img-camera-placeholder'>
                        <Camera size={32} />
                        <p>Camera preview will appear here</p>
                      </div>
                    )}
                  </div>
                  {cameraError && <p className='img-error'>{cameraError}</p>}
                  <div className='img-camera-controls'>
                    {!cameraActive
                      ? <button className='img-camera-btn' onClick={startCamera}>Start Camera</button>
                      : <>
                          <button className='img-camera-btn' onClick={takeSnapshot}>Take Photo</button>
                          <button className='img-camera-btn secondary' onClick={stopCamera}>Cancel</button>
                        </>
                    }
                  </div>
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                </>
              )}
              {preview && (
                <div className='img-preview-wrap'>
                  <img src={preview} alt='snapshot' className='img-preview' />
                  <button className='img-clear-btn' onClick={() => { setPreview(null); }}>Retake</button>
                </div>
              )}
            </div>
          )}

        </div>

        <div className='img-modal-footer'>
          <button className='img-cancel-btn' onClick={handleClose}>Cancel</button>
          <button
            className='img-insert-btn'
            disabled={tab === 'search' || (!preview && !url)}
            onClick={() => handleInsert(preview || url)}
          >
            Insert Image
          </button>
        </div>

      </div>
    </div>
  );
}