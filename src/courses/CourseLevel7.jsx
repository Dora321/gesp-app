import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, ChevronRight, Code, Database, Eye, GitBranch, Hash, Layers, Lightbulb, Menu, Search, Share2, Trophy, X } from 'lucide-react';
import CppLevelSupport from '../components/CppLevelSupport';
import CppLessonDirectory from '../components/CppLessonDirectory';
import { cppL7Lessons } from '../data/cppL7CourseFlow';
import { paperStats } from '../data/gesp/_stats';
import { PrintCheatSheetButton } from './CourseLevelUI';
import { OverviewModule, TreeModule, HashModule, GraphModule, SearchModule, DPModule, SortModule } from './course-level7/CoreModules';
import { CodeTraceModule, TemplatesModule, ExamTipsModule, PracticeModule, CheckListModule } from './course-level7/PracticeModules';

export default function CourseLevel7() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const contentRef = useRef(null);

  const menuItems = [
    { id: 'overview', label: '知识体系', icon: BookOpen },
    { id: 'tree', label: '二叉树与 BST', icon: GitBranch },
    { id: 'hash', label: '哈希表', icon: Hash },
    { id: 'graph', label: '图的存储', icon: Share2 },
    { id: 'search', label: '图搜索与剪枝', icon: Search },
    { id: 'dp', label: '复杂动态规划', icon: Database },
    { id: 'sort', label: '排序稳定性', icon: Layers },
    { id: 'trace', label: '代码跟踪', icon: Eye },
    { id: 'templates', label: '万能模板', icon: Code },
    { id: 'tips', label: '考场秘籍', icon: Lightbulb },
    { id: 'practice', label: '真题实战', icon: Trophy },
    { id: 'checklist', label: '考前清单', icon: CheckCircle },
  ];

  const activeTabInfo = menuItems.find(item => item.id === activeTab);

  const selectTab = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    contentRef.current?.scrollTo(0, 0);
  };

  return (
    <div className="mw-surface mw-line-cpp mw-course-overview flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900 print:h-auto print:overflow-visible">
      {/* Mobile Menu Button - Fixed Top */}
      <div className="md:hidden fixed top-0 left-0 w-full z-50 bg-white border-b border-slate-200 p-4 flex items-center justify-between shadow-sm print:hidden">
        <div className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Link to="/" className="hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm">
              <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="Logo" className="w-full h-full object-cover" />
            </div>
          </Link>
          <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-xs">C++</span>
          GESP 七级
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label={isMobileMenuOpen ? '关闭课程目录' : '打开课程目录'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden print:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 transition-transform duration-300 print:hidden
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <Link to="/" className="hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm">
                <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="Logo" className="w-full h-full object-cover" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-slate-800">GESP 七级</h1>
          </div>
          <p className="text-xs text-slate-500">七级指南 {paperStats.latestYear} 版</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => selectTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                                ${activeTab === item.id
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                            `}
            >
              <item.icon size={18} />
              {item.label}
              {activeTab === item.id && <ChevronRight size={16} className="ml-auto opacity-50" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 text-center print:hidden">
          <div className="mb-3"><PrintCheatSheetButton level={7} /></div>
          <p className="text-xs text-slate-400">© {paperStats.latestYear} GESP 备考互动课件</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 justify-between shrink-0 print:hidden">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            {activeTabInfo?.icon && <activeTabInfo.icon className="text-indigo-600" size={24} />}
            {activeTabInfo?.label}
          </h2>
          <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-full">Level 7</span>
        </header>

        <main ref={contentRef} className="flex-1 overflow-y-auto p-8 print:h-auto print:overflow-visible">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'overview' && <CppLevelSupport level={7} />}
            {activeTab === 'overview' && (
              <div className="mb-6"><CppLessonDirectory level={7} lessons={cppL7Lessons} accent="indigo" /></div>
            )}
            {activeTab === 'overview' && <OverviewModule onStart={selectTab} />}
            {activeTab === 'tree' && <div className="animate-fade-in"><TreeModule /></div>}
            {activeTab === 'hash' && <div className="animate-fade-in"><HashModule /></div>}
            {activeTab === 'graph' && <div className="animate-fade-in"><GraphModule /></div>}
            {activeTab === 'search' && <div className="animate-fade-in"><SearchModule /></div>}
            {activeTab === 'dp' && <div className="animate-fade-in"><DPModule /></div>}
            {activeTab === 'sort' && <div className="animate-fade-in"><SortModule /></div>}
            {activeTab === 'trace' && <div className="animate-fade-in"><CodeTraceModule /></div>}
            {activeTab === 'templates' && <div className="animate-fade-in"><TemplatesModule /></div>}
            {activeTab === 'tips' && <div className="animate-fade-in"><ExamTipsModule /></div>}
            {activeTab === 'practice' && <div className="animate-fade-in"><PracticeModule /></div>}
            {activeTab === 'checklist' && <div className="animate-fade-in"><CheckListModule /></div>}
            {activeTab === menuItems[menuItems.length - 1]?.id && (
              <CppLevelSupport level={7} placement="bottom" />
            )}
          </div>
          <footer className="text-center text-slate-400 py-8 text-sm mt-8 border-t border-slate-100">
            GESP C++ 七级备考互动课件 | 图搜索、哈希与动态规划
          </footer>
        </main>
      </div>
    </div>
  );
}
