import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Presentation } from 'lucide-react';
import { appendReadView, readFrameHeight } from '../utils/innovationReadMode';

// 阅读模式：iframe 宽 100%、高度跟随课件内容（runtime 经 postMessage 上报），不缩放，由外层页面滚动。
export function ReadModeFrame({ url, title, children }) {
    const frameRef = useRef(null);
    const [height, setHeight] = useState(720);

    useEffect(() => {
        const onMessage = (event) => {
            const next = readFrameHeight(event, frameRef.current?.contentWindow, window.location.origin);
            if (next !== null) setHeight(next);
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [url]);

    return (
        <div className="relative w-full flex-1 bg-[#FFF6E2]" data-testid="esp32-read-stage">
            <iframe
                ref={frameRef}
                key={url}
                src={appendReadView(url)}
                title={`${title}（阅读模式）`}
                scrolling="no"
                className="block w-full border-0"
                style={{ height }}
            />
            {children}
        </div>
    );
}

export function DeckModeSwitch({ mode, onChange }) {
    const reading = mode === 'read';
    const Icon = reading ? Presentation : BookOpen;
    return (
        <button
            type="button"
            onClick={() => onChange(reading ? 'slides' : 'read')}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-teal-200"
        >
            <Icon size={16} aria-hidden="true" />
            {reading ? '切换到幻灯片模式' : '切换到阅读模式'}
        </button>
    );
}
