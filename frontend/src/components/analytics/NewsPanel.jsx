import React from 'react';
import { Newspaper } from 'lucide-react';

const NewsPanel = () => {
    // Mocked data for UI demonstration
    const newsItems = [
        { type: 'YELLOW FLAG', message: 'In Sector 2', time: '13:35:10', color: 'text-yellow-500' },
        { type: 'FASTEST LAP', message: 'VER sets fastest lap - 1:45.133', time: '13:34:58', color: 'text-purple-500' },
        { type: 'OVERTAKE', message: 'PIA overtakes STR for P8', time: '13:33:59', color: 'text-white/80' },
    ];

    return (
        <div className="flex flex-col flex-1 bg-f1-dark border border-white/5 rounded-xl overflow-hidden min-w-[300px]">
            <div className="p-3 border-b border-white/5 flex gap-4 text-[10px] font-bold uppercase tracking-widest text-white/40">
                <span>Race Highlights</span>
            </div>
            
            <div className="flex-1 overflow-y-auto px-1 py-1">
                {newsItems.map((news, i) => (
                    <div key={i} className="flex items-start gap-4 p-3 border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                        <div className="flex flex-col items-center shrink-0 w-8">
                            <span className="text-[8px] text-white/20 font-mono">{news.time}</span>
                            <div className="mt-1"><Newspaper size={10} className="text-white/10" /></div>
                        </div>
                        <div className="flex gap-2 items-baseline">
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${news.color}`}>
                                {news.type}
                            </span>
                            <span className="text-white/40 text-[11px] leading-tight font-medium">
                                {news.message}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NewsPanel;

