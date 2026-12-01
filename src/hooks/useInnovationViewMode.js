import { useCallback, useEffect, useState } from 'react';
import { READ_MODE_QUERY, readStoredViewMode, resolveViewMode, storeViewMode } from '../utils/innovationReadMode';

const matchNarrow = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(READ_MODE_QUERY).matches;

// 手机（<768px）默认阅读模式、可切到幻灯片；选择记在 localStorage。enabled=false 时恒为 slides。
export default function useInnovationViewMode(enabled) {
    const [isNarrow, setIsNarrow] = useState(matchNarrow);
    const [stored, setStored] = useState(() => readStoredViewMode());

    useEffect(() => {
        if (!enabled || typeof window.matchMedia !== 'function') return undefined;
        const query = window.matchMedia(READ_MODE_QUERY);
        const sync = () => setIsNarrow(query.matches);
        sync();
        query.addEventListener('change', sync);
        return () => query.removeEventListener('change', sync);
    }, [enabled]);

    const setMode = useCallback((mode) => {
        setStored(mode);
        storeViewMode(mode);
    }, []);

    return {
        mode: enabled ? resolveViewMode(stored, isNarrow) : 'slides',
        canSwitch: enabled && isNarrow,
        setMode,
    };
}
