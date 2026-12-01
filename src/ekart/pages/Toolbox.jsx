import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, BookOpen, ArrowRight } from 'lucide-react';
import MarkdownRenderer from '../../components/MarkdownRenderer';

const resources = [
  { title: '项目记录单', file: 'project-notebook.md', description: '记录目标、结构草图、测试结果和改进过程。' },
  { title: '作品整理清单', file: 'portfolio-checklist.md', description: '整理照片、程序、测试证据与个人贡献，准备一次有依据的作品展示。' },
];

function ResourcePreview({ url, title }) {
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
          throw new Error('Preview unavailable');
        }
        return response.text();
      })
      .then(markdown => setContent(markdown.replace(/^# .+\r?\n/, '').replace(/^## /gm, '### ')))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [url]);

  if (failed) return <p role="status">预览加载失败。可以重新展开预览，或使用下方的下载链接。</p>;
  if (content === null) return <p role="status">正在加载预览…</p>;
  return <div className="mw-toolbox-preview" role="region" aria-label={`${title}正文`} tabIndex={0}>
    <MarkdownRenderer content={content} />
  </div>;
}

function ResourceCard({ resource }) {
  const [open, setOpen] = useState(false);
  const url = `${import.meta.env.BASE_URL}resources/ekart/${resource.file}`;

  return <article className="mw-lab-card">
    <Download aria-hidden="true" /><h2>{resource.title}</h2><p>{resource.description}</p>
    <details onToggle={event => setOpen(event.currentTarget.open)}>
      <summary className="mw-toolbox-summary">预览{resource.title}</summary>
      {open && <ResourcePreview url={url} title={resource.title} />}
    </details>
    <a className="mw-lab-action" href={url} download>下载{resource.title}<Download size={18} aria-hidden="true" /></a>
  </article>;
}

export default function Toolbox() {
  return <div className="mw-lab-page">
    <header><p className="mw-engineering-eyebrow">工程实践 / 资料</p><h1>工具箱</h1><p>从记录一次测试开始，让每次搭建和调试都有迹可循。</p></header>
    <div className="mw-lab-grid">{resources.map(resource => <ResourceCard key={resource.file} resource={resource} />)}</div>
    <section className="mw-lab-card"><h2>先补齐基础，再开始搭建</h2><p>使用站内已有课程准备编程与电子基础。整车图纸、固件和接线方案尚未发布；应以教师确认的实际设备资料为准。</p>
      <div className="mw-lab-links"><Link to="/hardware/arduino"><BookOpen size={18} />Arduino 入门<ArrowRight size={18} /></Link><Link to="/hardware/esp32-curriculum">ESP32 项目课<ArrowRight size={18} /></Link><Link to="/python/bridge">Python 综合小程序<ArrowRight size={18} /></Link></div>
    </section>
  </div>;
}
