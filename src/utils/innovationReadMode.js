// ESP32 科创课件（public/courseware/innovation）的手机「阅读模式」约定。
// 课件 runtime 在 URL 带 ?view=read 时切成纵向长文，并向父页面 postMessage 上报内容高度。
// 这里只放纯函数 / 常量，便于 node --test 直接覆盖；React 部分见 components/InnovationReadMode.jsx。

export const READ_MODE_MAX_WIDTH = 767; // 视口宽 < 768px 视为手机
export const READ_MODE_QUERY = `(max-width: ${READ_MODE_MAX_WIDTH}px)`;
export const READ_HEIGHT_MESSAGE = 'esp32-read-height';
export const VIEW_MODE_STORAGE_KEY = 'esp32_deck_view_mode';
export const VIEW_MODES = ['read', 'slides'];

const MIN_FRAME_HEIGHT = 320;
const MAX_FRAME_HEIGHT = 200000;

// 只有共用 innovation runtime 的课件目录支持阅读模式（arduino / innovation-foundation 各有自己的 runtime）。
export function supportsReadMode(course) {
    return course?.assetDirectory === 'innovation';
}

export function appendReadView(url) {
    const hashAt = url.indexOf('#');
    const base = hashAt >= 0 ? url.slice(0, hashAt) : url;
    const hash = hashAt >= 0 ? url.slice(hashAt) : '';
    return `${base}${base.includes('?') ? '&' : '?'}view=read${hash}`;
}

// 手机默认阅读模式，除非用户明确切到幻灯片；≥768px 永远是幻灯片（行为不变）。
export function resolveViewMode(stored, isNarrow) {
    if (!isNarrow) return 'slides';
    return stored === 'slides' ? 'slides' : 'read';
}

export function normalizeStoredMode(value) {
    return VIEW_MODES.includes(value) ? value : null;
}

export function readStoredViewMode(storage) {
    try {
        return normalizeStoredMode((storage ?? window.localStorage).getItem(VIEW_MODE_STORAGE_KEY));
    } catch {
        return null;
    }
}

export function storeViewMode(mode, storage) {
    try {
        (storage ?? window.localStorage).setItem(VIEW_MODE_STORAGE_KEY, mode);
        return true;
    } catch {
        return false;
    }
}

// 从 message 事件里取出可信的内容高度；不是我们的消息 / 来源不对 / 数值异常都返回 null。
export function readFrameHeight(event, frameWindow, origin) {
    if (!event || !frameWindow || event.source !== frameWindow) return null;
    if (origin && event.origin !== origin) return null;
    const data = event.data;
    if (!data || data.type !== READ_HEIGHT_MESSAGE) return null;
    const height = Number(data.height);
    if (!Number.isFinite(height) || height <= 0) return null;
    return Math.min(MAX_FRAME_HEIGHT, Math.max(MIN_FRAME_HEIGHT, Math.ceil(height)));
}
