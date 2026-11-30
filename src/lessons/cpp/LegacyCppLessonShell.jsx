import CourseScopeNote from '../../components/CourseScopeNote';
import useLessonPracticeAnchor from '../../hooks/useLessonPracticeAnchor';
import useLessonSectionUrl, { getRequestedLessonSection } from '../../hooks/useLessonSectionUrl';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Home } from 'lucide-react';
import { recordLessonVisit } from '../../utils/lessonProgress';
import LessonMobileHeader from '../../components/LessonMobileHeader';
import { Prerequisites } from './CppLessonComponents';

const accentClasses = {
  blue: {
    progress: 'bg-blue-500',
    next: 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-blue-200/20',
    bottomBlob: 'bg-cyan-200/20',
  },
  bluePurple: {
    progress: 'bg-blue-500',
    next: 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-blue-200/20',
    bottomBlob: 'bg-purple-200/20',
  },
  blueIndigo: {
    progress: 'bg-blue-500',
    next: 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-blue-200/20',
    bottomBlob: 'bg-indigo-200/20',
  },
  orange: {
    progress: 'bg-orange-500',
    next: 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-orange-200/20',
    bottomBlob: 'bg-indigo-200/20',
  },
  orangePurple: {
    progress: 'bg-orange-500',
    next: 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-orange-200/20',
    bottomBlob: 'bg-purple-200/20',
  },
  greenTeal: {
    progress: 'bg-green-500',
    next: 'bg-green-600 text-white hover:bg-green-700 hover:shadow-md hover:-translate-y-0.5',
    topBlob: 'bg-green-200/20',
    bottomBlob: 'bg-teal-200/20',
  },
};

export default function LegacyCppLessonShell({
  lessonNumber,
  lessonTitle,
  sections,
  activeSection,
  setActiveSection: setControlledSection,
  nextLessonPath,
  renderIcon,
  topSupport,
  bottomSupport,
  // 这个 shell 此前不接受 prerequisites，于是用它的一级 16 节课加二级前两课
  // 一律没有前置提示——学生点进去不会被告知「你得先会什么」。
  prerequisites,
  children,
  accent = 'blue',
  levelLabel = 'GESP C++ 备考课堂',
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const setActiveSection = useLessonSectionUrl();
  const previousLocation = useRef(null);
  const previousSection = useRef(activeSection);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const scrollRef = useRef(null);
  const currentIndex = sections.findIndex((section) => section.id === activeSection);
  const activeSectionMeta = sections[currentIndex] || sections[0];
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex === sections.length - 1;
  const rawLevelLabel = String(levelLabel || '').trim();
  const displayLevelLabel = rawLevelLabel.includes('趣味课堂')
    ? `GESP C++ ${rawLevelLabel.replace('趣味课堂', '').replace(/^C\+\+\s*/i, '').trim()}`.trim()
    : rawLevelLabel || 'GESP C++ 备考课堂';
  const theme = {
    ...(accentClasses[accent] || accentClasses.blue),
    progress: 'bg-[var(--mw-line)]',
    next: 'bg-[var(--mw-line-ink)] text-white hover:brightness-110',
  };

  useEffect(() => {
    recordLessonVisit(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [activeSection, location.pathname]);

  useEffect(() => {
    const locationChanged = previousLocation.current !== location;
    const sectionChanged = previousSection.current !== activeSection;
    previousLocation.current = location;
    previousSection.current = activeSection;

    const requested = getRequestedLessonSection(sections, location, true) ?? sections[0]?.id;
    if (locationChanged && requested != null && requested !== activeSection) {
      setControlledSection(requested);
      return;
    }

    const keepPracticeHash = location.hash === '#programming-practice' && requested === activeSection;
    // 旧课件也会从正文按钮或键盘直接更新父组件的小节状态。
    if (sectionChanged || keepPracticeHash) setActiveSection(activeSection, keepPracticeHash);
  }, [activeSection, location, sections, setActiveSection, setControlledSection]);

  useLessonPracticeAnchor(sections, activeSection, setControlledSection);

  const goToSection = (sectionId) => {
    setActiveSection(sectionId);
    setIsMobileMenuOpen(false);
  };

  const nextSection = () => {
    if (!isLast && currentIndex >= 0) {
      setActiveSection(sections[currentIndex + 1].id);
      return;
    }

    if (nextLessonPath) {
      navigate(nextLessonPath);
    }
  };

  const prevSection = () => {
    if (!isFirst) {
      setActiveSection(sections[currentIndex - 1].id);
    }
  };

  return (
    <div className="mw-course-shell mw-line-cpp flex h-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
      <style>{`
        .slide-enter { animation: slideIn 0.5s ease-out; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <LessonMobileHeader
        label={`${displayLevelLabel} · 第 ${lessonNumber} 课`}
        open={isMobileMenuOpen}
        onToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="关闭课程目录遮罩"
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`mw-chrome fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col h-full shadow-lg transition-transform duration-300 md:relative md:translate-x-0 ${
          isMobileMenuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full md:visible'
        }`}
      >
        <div className="border-b border-slate-100 p-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-black text-blue-600 transition-colors hover:text-blue-700">
            <Home size={16} />
            返回首页
          </Link>
          <h2 className="mt-3 text-sm font-black leading-snug text-slate-900">{displayLevelLabel}</h2>
          <p className="mt-1 text-xs font-bold leading-snug text-slate-500">第 {lessonNumber} 课：{lessonTitle}</p>
        </div>

        <div className="flex-1 overflow-y-auto w-full py-4 custom-scrollbar">
          {sections.map((section, index) => {
            const showCategory = index === 0 || sections[index - 1].category !== section.category;
            const isActive = activeSection === section.id;

            return (
              <React.Fragment key={section.id}>
                {showCategory && (
                  <div className="px-6 pb-2 pt-4 first:pt-0">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{section.category}</h3>
                  </div>
                )}
                <div className="px-3">
                  <button
                    type="button"
                    onClick={() => goToSection(section.id)}
                    aria-pressed={isActive}
                    className={`min-h-11 w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 flex items-center gap-3 group relative mb-1 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-bold shadow-sm ring-1 ring-blue-100'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span
                      className={`p-1.5 rounded-md transition-colors flex-shrink-0 ${
                        isActive
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-slate-500'
                      }`}
                    >
                      {renderIcon(section.icon, 18)}
                    </span>
                    <span className="truncate text-sm">{section.title}</span>
                  </button>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative pt-16 md:pt-0">
        <div className={`mw-retired-decoration absolute top-0 right-0 w-96 h-96 ${theme.topBlob} rounded-full blur-3xl pointer-events-none`} />
        <div className={`mw-retired-decoration absolute bottom-0 left-0 w-96 h-96 ${theme.bottomBlob} rounded-full blur-3xl pointer-events-none`} />

        <header className="mw-chrome z-10 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-black text-slate-950">第 {lessonNumber} 课：{lessonTitle}</h2>
            <p className="truncate text-xs font-bold text-slate-500">
              {activeSectionMeta?.category ? `${activeSectionMeta.category} / ` : ''}
              {activeSectionMeta?.title}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden h-2 w-32 overflow-hidden rounded-full bg-slate-100 sm:block">
              <div
                className={`h-full ${theme.progress} transition-all duration-500 ease-out`}
                style={{ width: `${((currentIndex + 1) / sections.length) * 100}%` }}
              />
            </div>
            <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
              {currentIndex + 1}/{sections.length}
            </div>
          </div>
        </header>

        <main ref={scrollRef} className="flex-1 overflow-y-auto p-8 z-0">
          <div className="max-w-4xl mx-auto pb-12">
            {isFirst && prerequisites?.length > 0 && (
              <div className="mb-6">
                <Prerequisites items={prerequisites} />
              </div>
            )}
            {isFirst && <CourseScopeNote />}
            {isFirst && topSupport}
            <div data-lesson-active-content="true">
              {children}
            </div>
            {isLast && bottomSupport}
          </div>
        </main>

        <footer className="mw-chrome z-20 flex h-20 items-center justify-between border-t border-slate-200 bg-white px-6">
          <button
            type="button"
            onClick={prevSection}
            disabled={isFirst}
            className={`rounded-lg px-4 py-2 text-sm font-black transition ${
              isFirst
                ? 'cursor-not-allowed text-slate-300'
                : 'text-slate-500 hover:bg-slate-100 hover:text-blue-700'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <ArrowRight className="rotate-180" size={16} /> 上一节
            </span>
          </button>

          <button
            type="button"
            onClick={nextSection}
            className={`inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-black text-white shadow-lg transition hover:brightness-110 ${
              isLast
                ? 'bg-green-600 text-white hover:bg-green-700'
                : theme.next
            }`}
          >
            {isLast ? '进入下一课' : '下一节'} <ArrowRight size={16} color="white" />
          </button>
        </footer>
      </div>
    </div>
  );
}
