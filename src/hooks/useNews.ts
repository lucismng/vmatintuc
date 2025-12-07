
import { useState, useEffect, useCallback } from 'react';
import { RssItem, RssSourceStatus } from '../types';
import { RSS_FEEDS } from '../constants';

export const useNews = () => {
    const [newsTitles, setNewsTitles] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(false);
    const [rssSourceStatuses, setRssSourceStatuses] = useState<RssSourceStatus[]>(
        RSS_FEEDS.map(feed => ({ name: feed.name, url: feed.url, status: 'idle', itemCount: 0 }))
    );

    const fetchNews = useCallback(async () => {
        setError(null);
        setIsFetching(true);
        // Clearing titles here will show the "loading" message in the ticker
        setNewsTitles([]); 
        setRssSourceStatuses(prev => prev.map(s => ({ ...s, status: 'loading', itemCount: 0 })));
        
        try {
            const fetchPromises = RSS_FEEDS.map(feed =>
                fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`)
                .then(res => {
                    if (!res.ok) return Promise.reject(new Error(`Lỗi ${res.status}`));
                    return res.json();
                })
            );
    
            const results = await Promise.allSettled(fetchPromises);
    
            let allItems: RssItem[] = [];
            const newStatuses: RssSourceStatus[] = RSS_FEEDS.map(feed => ({
                 name: feed.name,
                 url: feed.url,
                 status: 'idle',
                 itemCount: 0
            }));

            results.forEach((result, index) => {
                const feed = RSS_FEEDS[index];
                if (result.status === 'fulfilled' && result.value.status === 'ok' && Array.isArray(result.value.items)) {
                    allItems.push(...result.value.items);
                    newStatuses[index] = {
                        name: feed.name,
                        url: feed.url,
                        status: 'success',
                        itemCount: result.value.items.length,
                    };
                } else {
                    const reason = result.status === 'rejected' 
                        ? result.reason.message
                        : (result.value.message || 'Lỗi không xác định');
                    console.warn(`Lỗi khi tải nguồn tin từ ${feed.name}:`, reason);
                    newStatuses[index] = {
                        name: feed.name,
                        url: feed.url,
                        status: 'error',
                        error: reason,
                        itemCount: 0
                    };
                }
            });

            setRssSourceStatuses(newStatuses);
    
            if (allItems.length === 0) {
                throw new Error('Không thể tải tin tức từ bất kỳ nguồn nào.');
            }
            
            const uniqueItems = Array.from(new Map(allItems.map(item => [item.title, item])).values());
            const shuffled = uniqueItems.sort(() => 0.5 - Math.random());
            
            const stripHtml = (html: string) => {
                const tmp = document.createElement("DIV");
                tmp.innerHTML = html;
                return tmp.textContent || tmp.innerText || "";
            };

            // Regex to remove common prefixes from various news sources
            const prefixRegex = /\((Dân trí|VTV\.vn)\)\s*-\s*|TTO\s*-\s*/g;
            
            const descriptions = shuffled.map(item => 
                stripHtml(item.description).replace(prefixRegex, '').trim()
            );

            setNewsTitles(descriptions);

        } catch (e) {
            const message = e instanceof Error ? e.message : "Đã xảy ra lỗi không xác định.";
            console.error("Fetch error:", message);
            setError(`Lỗi khi tải tin: ${message}`);
            // Mark all loading statuses as error if there's a global failure
            setRssSourceStatuses(prev => prev.map(s => s.status === 'loading' ? { ...s, status: 'error', error: 'Lỗi chung' } : s));
        } finally {
            setIsFetching(false);
        }
    }, []);

    useEffect(() => {
        fetchNews();
        const intervalId = setInterval(fetchNews, 15 * 60 * 1000); // Fetch every 15 minutes
        return () => clearInterval(intervalId);
    }, [fetchNews]);

    return { newsTitles, error, isFetching, refetchNews: fetchNews, rssSourceStatuses };
};
