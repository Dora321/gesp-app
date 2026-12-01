import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Box, CircuitBoard, Cpu, Lightbulb, Trophy } from 'lucide-react';
import Navigation from '../../components/Navigation';
import Footer from '../../components/Footer';
import ScienceLearningPath from '../../components/hardware/ScienceLearningPath';
import Esp32CommunityShelf from './Esp32CommunityShelf';
import { distinctiveLessonTags } from '../../utils/scienceLessonTags';
import { scienceCourses, scienceLessonLabel } from '../../data/innovationCourseCatalog';
import { getLessonStatus, LESSON_STATUS_META, readLessonProgress } from '../../utils/lessonProgress';
import { LEARNING_DATA_EVENT } from '../../utils/learningData';

const courseIcons = {
    advanced: Cpu,
    arduino: CircuitBoard,
    contest: Trophy,
    foundation: Lightbulb,
};

export default function HardwareLanding({ courseId = 'advanced' }) {
    const course = scienceCourses[courseId];
    const advanced = courseId === 'advanced';
    const Icon = courseIcons[courseId] || Lightbulb;
    const [progress, setProgress] = useState(() => readLessonProgress());
    // 课件摘要与标签：数据体量不小，走动态 import，只进本页面的按需分块，不进首屏入口包。
    const [summaries, setSummaries] = useState(null);
    useEffect(() => {
        let active = true;
        import('../../data/scienceLessonSummaries.js')
            .then((mod) => { if (active) setSummaries(mod.scienceLessonSummaries); })
            .catch(() => { /* 摘要数据缺失时退回纯课名展示，卡片本身仍可用 */ });
        return () => { active = false; };
    }, []);
    // 学生可能刚从某一课点完「标记已过关」返回，这里随学习数据变化刷新卡片状态。
    useEffect(() => {
        const refresh = () => setProgress(readLessonProgress());
        refresh();
        window.addEventListener(LEARNING_DATA_EVENT, refresh);
        window.addEventListener('storage', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            window.removeEventListener(LEARNING_DATA_EVENT, refresh);
            window.removeEventListener('storage', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, []);
    const lessonGroups = course.stages || [{ title: null, lessons: course.lessons }];
    const lessonTags = useMemo(() => distinctiveLessonTags(summaries, course.lessons), [summaries, course.lessons]);
    const firstLesson = course.lessons[0];
    // 电子学 3D 互动课程是入门内容：初阶/Arduino 页放在目录上方作入门引导；
    // 高阶 ESP32 页放到目录之后，与其它外部实验资源排在一起。
    const electronicsAside = (
        <aside className="mt-6 rounded-2xl border border-stone-300 bg-[#fffdf8] p-6" aria-labelledby="electronics-101-title">
            <h2 id="electronics-101-title" className="flex items-center gap-2 text-xl font-bold"><CircuitBoard size={24} aria-hidden="true" />电子学 3D 互动课程</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">先看懂电路，再动手搭建。48 节简体中文互动课，涵盖电路基础、电阻、LED、电容、开关、晶体管和传感器；调整元件参数，结合电路图与图表观察变化。</p>
            <a href={`${import.meta.env.BASE_URL}courseware/electronics-101/`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-stone-950 px-5 py-3 font-bold text-amber-100 hover:bg-stone-800">进入电子学课程<ArrowRight size={18} aria-hidden="true" /></a>
            <p className="mt-3 text-xs text-stone-500">Electronics 101 · 作者 <a href="https://x.com/DilumSanjaya" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">Dilum Sanjaya</a> · <a href="https://electronics-101-six.vercel.app/" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">查看原站</a>。感谢原作者，本站提供课堂访问入口。</p>
        </aside>
    );
    // 四条课程线互相导流：主线、Arduino UNO、竞赛延伸包、初阶科创。
    const related = Object.values(scienceCourses).filter((item) => item.path !== course.path);
    return (
        <div className="mw-surface mw-line-maker mw-hardware min-h-screen bg-[#f6f3ec] text-stone-950">
            <Navigation />
            <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
                <header className="mw-page-banner rounded-3xl bg-stone-950 p-6 text-[#f6f3ec] sm:p-10">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-amber-200"><Icon size={20} />动手实践 · 科创课程</span>
                    <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">{course.title}</h1>
                    <p className="mt-5 max-w-2xl text-base leading-8 text-stone-300">{course.description}</p>
                    <div className="mt-6 flex flex-wrap gap-3 text-sm">
                        <span className="rounded-full bg-white/10 px-4 py-2">已上线 {course.lessons.length} 课</span>
                        <span className="rounded-full bg-white/10 px-4 py-2">网页演示课件</span>
                        <span className="rounded-full bg-white/10 px-4 py-2">支持翻页、备注与全屏</span>
                    </div>
                    <Link to={firstLesson.path} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-200 px-5 py-3 font-bold text-stone-950 hover:bg-amber-100">
                        从{scienceLessonLabel(firstLesson)}开始<ArrowRight size={18} />
                    </Link>
                </header>
                {courseId === 'arduino' && (
                    <aside className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-6" aria-labelledby="arduino-3d-title">
                        <h2 id="arduino-3d-title" className="flex items-center gap-2 text-xl font-bold"><Box size={24} aria-hidden="true" />Arduino 3D 互动课程</h2>
                        <p className="mt-3 text-sm leading-7 text-stone-600">在 3D 电路板上连接 LED、按键、传感器和电机，运行代码观察效果。16 节入门课程，适合配合下面的网页课件动手练习。</p>
                        <a href={`${import.meta.env.BASE_URL}courseware/arduino/3d-course/`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-stone-950 px-5 py-3 font-bold text-amber-100 hover:bg-stone-800">进入 3D 互动课程<ArrowRight size={18} aria-hidden="true" /></a>
                        <p className="mt-3 text-xs text-stone-500">作者 Dilum Sanjaya（<a href="https://x.com/DilumSanjaya" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">x.com/DilumSanjaya</a>），原站 <a href="https://learn-arduino-red.vercel.app/" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">learn-arduino-red.vercel.app</a>；离线镜像供课堂使用，感谢原作者。</p>
                    </aside>
                )}
                {['foundation', 'arduino'].includes(courseId) && electronicsAside}
                <ScienceLearningPath />
                <section className="mt-10" aria-labelledby="science-lessons-title" data-course-lessons>
                    <h2 id="science-lessons-title" className="flex items-center gap-2 text-2xl font-black"><BookOpen size={24} />课程目录</h2>
                    <p className="mb-6 mt-3 text-sm leading-7 text-stone-600">{course.updateNote}</p>
                    {lessonGroups.map((group) => (
                        <div key={group.title || courseId} className="mb-9">
                            {group.title && <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-stone-300 pb-3"><h3 className="text-lg font-bold">{group.title}</h3><span className="text-sm text-stone-600">第 {group.lessons[0].id}–{group.lessons.at(-1).id} 课</span></div>}
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {group.lessons.map((lesson) => {
                                    const status = getLessonStatus(lesson.path, progress);
                                    // 未学的课不显示标签：目录本身已经很长，无信息的「未学」只会增加噪音。
                                    const statusMeta = status === 'unseen' ? null : LESSON_STATUS_META[status];
                                    // 摘要与标签来自课件标题页原文（scripts/extract-science-lesson-summaries.mjs 生成）。
                                    const info = summaries?.[lesson.path];
                                    return (
                                        <Link key={lesson.id} to={lesson.path} className="group flex min-h-32 items-center gap-4 rounded-2xl border border-stone-300 bg-[#fffdf8] p-5 transition hover:border-amber-700 hover:shadow-md">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-base font-black text-stone-800">{String(lesson.id).padStart(2, '0')}</span>
                                            <span className="flex-1 min-w-0">
                                                <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                                    <span className="block text-xs font-bold text-stone-500">{scienceLessonLabel(lesson)}</span>
                                                    {statusMeta && (
                                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-bold ring-1 ${statusMeta.chip}`}>
                                                            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} aria-hidden="true" />
                                                            {statusMeta.label}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="mt-1 block text-lg font-bold">{lesson.title}</span>
                                                {info?.summary && (
                                                    <span className="mt-1 line-clamp-2 block text-sm leading-6 text-stone-600">{info.summary}</span>
                                                )}
                                                {lessonTags[lesson.path]?.length > 0 && (
                                                    <span className="mt-2 flex flex-wrap gap-1.5">
                                                        {lessonTags[lesson.path].map((tag) => (
                                                            <span key={tag} className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600 ring-1 ring-stone-200">{tag}</span>
                                                        ))}
                                                    </span>
                                                )}
                                                <span className="mt-2 block text-sm text-amber-800">打开网页课件 →</span>
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </section>
                {advanced && <aside className="rounded-2xl border border-stone-300 bg-[#fffdf8] p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Trophy size={20} />竞赛延伸包</h2><p className="mt-2 text-sm text-stone-600">选修 · 与主线并行。{scienceCourses.contest.lessons.length} 节网页课，从选题到赛前冲刺。</p><Link to={scienceCourses.contest.path} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-amber-800">查看竞赛课程<ArrowRight size={18} /></Link></aside>}
                {advanced && (
                    <aside className="mt-6 rounded-2xl border border-stone-300 bg-[#fffdf8] p-6" data-esp-labs-entry>
                        <h2 className="flex items-center gap-2 text-lg font-bold"><CircuitBoard size={20} />ESP32 互动实验室</h2>
                        <p className="mt-2 text-sm text-stone-600">开源 ESP32-S3 互动实验指南（中文）：引脚图、分步实验、模拟器与数据手册。</p>
                        <a href={`${import.meta.env.BASE_URL}esp-labs/index.html#/?lang=zh`} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-amber-800">进入 ESP32 互动实验室<ArrowRight size={18} /></a>
                        <p className="mt-3 text-xs text-stone-500">基于 Abderrahmen Gharsallah 的开源项目 <a href="https://github.com/agharsallah/esp-labs-web" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">agharsallah/esp-labs-web</a>（上游 i18n 中文），感谢原作者。</p>
                    </aside>
                )}
                {advanced && (
                    <aside className="mt-6 rounded-2xl border border-stone-300 bg-[#fffdf8] p-6" data-esp32-3d-entry>
                        <h2 className="flex items-center gap-2 text-lg font-bold"><Box size={20} aria-hidden="true" />ESP32 3D 互动课程</h2>
                        <p className="mt-2 text-sm text-stone-600">在 3D ESP32 开发板上连接 LED、触摸键、传感器、电机和步进电机，用 Wi-Fi、蓝牙、ESP-NOW 通信，运行代码观察效果。20 节入门课程，与 Arduino 3D 互动课程同一作者。</p>
                        <a href={`${import.meta.env.BASE_URL}courseware/esp32/3d-course/index.html`} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-amber-800">进入 ESP32 3D 互动课程<ArrowRight size={18} aria-hidden="true" /></a>
                        <p className="mt-3 text-xs text-stone-500">作者 Dilum Sanjaya（<a href="https://x.com/DilumSanjaya" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">x.com/DilumSanjaya</a>），原站 <a href="https://learn-esp32.vercel.app/" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-800">learn-esp32.vercel.app</a>；离线镜像供课堂使用，默认简体中文，感谢原作者。</p>
                    </aside>
                )}
                {advanced && <Esp32CommunityShelf />}
                {advanced && electronicsAside}
                <aside className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-300 bg-[#fffdf8] p-6">
                    <div><h2 className="font-bold">继续探索</h2><p className="mt-2 text-sm text-stone-600">{related.map((item) => `${item.title} · ${item.lessons.length} 课`).join('　／　')}</p></div>
                    <div className="flex flex-wrap gap-4">{related.map((item) => <Link key={item.path} to={item.path} className="inline-flex min-h-11 items-center gap-2 font-bold text-amber-800">{item.shortTitle}<ArrowRight size={18} /></Link>)}</div>
                </aside>
            </main>
            <Footer />
        </div>
    );
}
