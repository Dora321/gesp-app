import React, { useEffect, useState } from 'react';
import LessonHardwarePanel from './LessonHardwarePanel';

/**
 * 按课号动态加载接线数据：数据文件只在 ESP32 课页被请求，不进入首屏入口包。
 * 没有该课数据时什么都不渲染。
 */
export default function LessonHardwareLoader({ lessonId, lessonLabel }) {
    const [state, setState] = useState({ id: null, data: null });
    useEffect(() => {
        let cancelled = false;
        import('../../data/esp32LessonHardware')
            .then((module) => {
                if (!cancelled) setState({ id: lessonId, data: module.esp32LessonHardware[lessonId] || null });
            })
            .catch(() => {
                if (!cancelled) setState({ id: lessonId, data: null });
            });
        return () => { cancelled = true; };
    }, [lessonId]);
    if (state.id !== lessonId || !state.data) return null;
    return <LessonHardwarePanel data={state.data} lessonLabel={lessonLabel} />;
}
