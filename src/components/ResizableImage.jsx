import { NodeViewWrapper } from '@tiptap/react';
import { useState, useRef, useCallback } from 'react';
import { GripVertical } from 'lucide-react';

export default function ResizableImage({ node, updateAttributes, selected, getPos, editor }) {
  const [isResizing, setIsResizing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const startWidth = useRef(0);
  const imgRef = useRef(null);

  const width = node.attrs.width || null;
  const src = node.attrs.src;
  const alt = node.attrs.alt || '';

  const startResize = useCallback((e, direction) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    startX.current = e.clientX;
    startWidth.current = imgRef.current?.offsetWidth || 400;

    const onMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX.current;
      const newWidth = direction === 'right'
        ? Math.max(100, startWidth.current + delta)
        : Math.max(100, startWidth.current - delta);
      updateAttributes({ width: Math.round(newWidth) });
    };

    const onUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [updateAttributes]);

  const handleDragStart = useCallback((e) => {
    setIsDragging(true);
    const pos = getPos();
    e.dataTransfer.setData('application/nenogram-node-pos', String(pos));
    e.dataTransfer.setData('application/nenogram-node-type', 'image');
    e.dataTransfer.effectAllowed = 'move';

    const ghost = document.createElement('div');
    ghost.style.cssText = 'position:fixed;top:-1000px;left:-1000px;background:var(--bg-elevated);border:1px solid var(--accent);border-radius:8px;padding:8px;color:var(--accent);font-size:12px;font-family:monospace;';
    ghost.innerText = 'Moving image...';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 0, 0);
    setTimeout(() => document.body.removeChild(ghost), 0);
  }, [getPos]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <NodeViewWrapper
      className='resizable-image-wrap'
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      <div
        className={selected ? 'resizable-image-container selected' : 'resizable-image-container'}
        style={{ width: width ? width + 'px' : 'auto', display: 'inline-block', maxWidth: '100%' }}
      >
        <div
          className='image-drag-handle'
          draggable
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          contentEditable={false}
          title='Drag to move'
        >
          <GripVertical size={14} />
        </div>

        <img
          ref={imgRef}
          src={src}
          alt={alt}
          style={{
            width: '100%',
            display: 'block',
            borderRadius: '6px',
            cursor: isResizing ? 'ew-resize' : 'default',
            userSelect: 'none',
          }}
          draggable={false}
        />

        {selected && (
          <>
            <div className='resize-handle left' onMouseDown={e => startResize(e, 'left')} />
            <div className='resize-handle right' onMouseDown={e => startResize(e, 'right')} />
            <div className='resize-handle top-left' onMouseDown={e => startResize(e, 'left')} />
            <div className='resize-handle top-right' onMouseDown={e => startResize(e, 'right')} />
            <div className='resize-handle bottom-left' onMouseDown={e => startResize(e, 'left')} />
            <div className='resize-handle bottom-right' onMouseDown={e => startResize(e, 'right')} />
            <div className='image-size-badge'>{width ? width + 'px' : 'auto'}</div>
          </>
        )}
      </div>
    </NodeViewWrapper>
  );
}