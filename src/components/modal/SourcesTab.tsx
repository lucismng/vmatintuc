
import React from 'react';
import { useNews } from '../../context/NewsContext';

const StatusIndicator = ({ status }: { status: 'idle' | 'loading' | 'success' | 'error' }) => {
    const baseClasses = "w-3 h-3 rounded-full flex-shrink-0";
    switch (status) {
        case 'loading':
            return <div className={`${baseClasses} bg-yellow-400 animate-pulse`} title="Đang tải..."></div>;
        case 'success':
            return <div className={`${baseClasses} bg-green-500`} title="Thành công"></div>;
        case 'error':
            return <div className={`${baseClasses} bg-red-500`} title="Lỗi"></div>;
        default:
            return <div className={`${baseClasses} bg-gray-300`} title="Đang chờ"></div>;
    }
};


export const SourcesTab = () => {
    const { rssSourceStatuses, refetchRssNews, isRssFetching } = useNews();

    return (
        <div className="space-y-4">
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-700">Trạng thái các nguồn tin RSS</h3>
                    <button
                        onClick={refetchRssNews}
                        disabled={isRssFetching}
                        className="text-sm bg-blue-500 hover:bg-blue-600 text-white font-semibold py-1 px-3 rounded transition-colors disabled:opacity-50 disabled:cursor-wait flex items-center"
                    >
                         {isRssFetching && <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>}
                        Tải lại
                    </button>
                </div>
                <div className="border rounded-md bg-gray-50/70 max-h-80 overflow-y-auto">
                    <ul className="divide-y divide-gray-200">
                        {rssSourceStatuses.map((source, index) => (
                            <li key={index} className="p-3 flex items-center justify-between">
                                <div className="flex items-center space-x-3 min-w-0">
                                    <StatusIndicator status={source.status} />
                                    <div className="flex-grow min-w-0">
                                        <p className="font-semibold text-sm text-gray-800 truncate" title={source.name}>{source.name}</p>
                                        <p className="text-xs text-gray-500 truncate" title={source.url}>{source.url}</p>
                                        {source.status === 'error' && source.error && (
                                             <p className="text-xs text-red-600 mt-0.5" title={source.error}>Lỗi: {source.error}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0 ml-2">
                                    {source.status === 'success' && (
                                        <span className="text-sm font-bold text-green-600">{source.itemCount} tin</span>
                                    )}
                                     {source.status === 'error' && (
                                        <span className="text-sm font-semibold text-red-600">Thất bại</span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                 <p className="text-xs text-gray-500 mt-2">
                    Các tin tức trùng lặp từ nhiều nguồn sẽ tự động được loại bỏ. Tin tức được tự động làm mới mỗi 15 phút.
                 </p>
            </div>
        </div>
    );
};
