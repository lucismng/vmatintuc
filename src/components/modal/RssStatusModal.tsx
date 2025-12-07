import React, { useEffect, useRef } from 'react';
import { useUI } from '../../context/UIContext';
import { SourcesTab } from './SourcesTab';

export const RssStatusModal = () => {
  const { isRssModalOpen, closeRssModal } = useUI();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isRssModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            closeRssModal();
        }
    };
    
    const firstFocusableElement = modalRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusableElement?.focus();

    document.addEventListener('keydown', handleKeyDown);

    return () => {
        document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRssModalOpen, closeRssModal]);

  if (!isRssModalOpen) {
    return null;
  }

  return (
    <div 
      ref={modalRef}
      className="fixed bottom-24 right-12 w-[26rem] bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl z-50 text-gray-800 border border-gray-200 flex flex-col" 
      style={{ maxHeight: 'calc(100vh - 12.5rem)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rss-modal-title"
    >
      <div className="p-5 flex justify-between items-center flex-shrink-0">
        <h2 id="rss-modal-title" className="text-xl font-bold text-[#0056b3]">Quản lý Nguồn tin RSS</h2>
        <button 
            onClick={closeRssModal} 
            className="text-2xl font-bold text-gray-500 hover:text-gray-800"
            aria-label="Đóng"
        >&times;</button>
      </div>
      
      <div className="p-5 pt-0 flex-grow overflow-y-auto">
        <SourcesTab />
      </div>
    </div>
  );
};