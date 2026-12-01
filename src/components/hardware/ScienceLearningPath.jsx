import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { buildScienceLearningPath } from '../../data/scienceLearningPath';
import { LEARNING_DATA_EVENT } from '../../utils/learningData';
import { readLessonProgress } from '../../utils/lessonProgress';

function readProgressSafe() {
    try {
        const value = readLessonProgress();
        if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
        return value;
    } catch {
        return null;
    }
}

function entryLabel(title) {
    return /[A-Za-z0-9]/.test(title) ? `进入 ${title}` : `进入${title}`;
}

function StationCard({ station, stepLabel, compact }) {
    const recommended = station.recommended;
    return (
        <article
            aria-current={recommended ? 'step' : undefined}
            className={`flex h-full min-w-0 flex-col rounded-2xl border bg-[#fffdf8] p-4 ${recommended ? 'border-2 border-stone-950' : 'border-stone-300'}`}
        >
            <p className="text-sm font-bold text-stone-700">{stepLabel}</p>
            {recommended && (
                <p className="mt-2 inline-flex w-fit rounded-full bg-amber-200 px-3 py-1 text-sm font-bold text-stone-950">建议从这里继续</p>
            )}
            <h3 className="mt-2 text-xl font-black text-stone-950">{station.title}</h3>
            {station.subtitle && <p className="mt-1 text-sm leading-6 text-stone-600">{station.subtitle}</p>}
            <p className="mt-3 text-sm font-bold text-stone-950">
                {station.lessonCount} 课
                {station.passed !== null && <span className="ml-3">已过关 {station.passed}/{station.lessonCount}</span>}
            </p>
            <dl className="mt-3 space-y-3 text-sm leading-6 text-stone-700">
                <div>
                    <dt className="font-bold text-stone-950">这一站在学</dt>
                    <dd>{station.summary}</dd>
                </div>
                {!compact && (
                    <div>
                        <dt className="font-bold text-stone-950">学完可以做出</dt>
                        <dd>{station.outcome}</dd>
                    </div>
                )}
                <div>
                    <dt className="font-bold text-stone-950">前置</dt>
                    <dd>{station.prerequisite}</dd>
                </div>
            </dl>
            <Link to={station.path} className="mt-auto inline-flex min-h-11 max-w-full items-center gap-2 pt-4 font-bold text-amber-800 underline decoration-amber-800 underline-offset-4">
                {entryLabel(station.title)}<ArrowRight size={18} aria-hidden="true" />
            </Link>
        </article>
    );
}

export default function ScienceLearningPath({ compact = false }) {
    const [progress, setProgress] = useState(readProgressSafe);
    useEffect(() => {
        const refresh = () => setProgress(readProgressSafe());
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
    const model = buildScienceLearningPath(progress);
    return (
        <section className="mt-10" aria-labelledby="science-learning-path-title" data-science-learning-path>
            <p className="mw-kicker">学习路线</p>
            <h2 id="science-learning-path-title" className="mt-3 text-2xl font-black text-stone-950">三门课怎么接</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-600">主线三站按顺序走：初阶科创、Arduino UNO、ESP32 × AI。竞赛延伸是旁支。</p>
            {model.progressReadable && model.recommendedId === null && (
                <p className="mt-3 text-sm font-bold text-stone-950">主线和竞赛延伸的课都已过关。</p>
            )}
            <div className="mt-6">
                <ol aria-label="科创主线，按顺序学习" className="grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3 md:gap-8">
                    {model.main.map((station, index) => (
                        <li key={station.id} className="relative min-w-0">
                            {index > 0 && (
                                <span className="mb-2 flex justify-center text-stone-700 md:hidden" aria-hidden="true"><ArrowDown size={18} /></span>
                            )}
                            {index < model.main.length - 1 && (
                                <span className="absolute top-8 -right-6 hidden text-stone-700 md:block" aria-hidden="true"><ArrowRight size={16} /></span>
                            )}
                            <StationCard station={station} stepLabel={`第 ${index + 1} 站`} compact={compact} />
                        </li>
                    ))}
                </ol>
                <aside className="mt-4 border-l-4 border-stone-950 pl-4 md:ml-auto md:w-[calc((100%-4rem)/3)]" aria-labelledby="science-path-branch-title">
                    <p id="science-path-branch-title" className="text-sm font-bold text-stone-950">旁支 · 从 ESP32 × AI 分出</p>
                    <div className="mt-3">
                        <StationCard station={model.branch} stepLabel="选修" compact={compact} />
                    </div>
                </aside>
            </div>
        </section>
    );
}
