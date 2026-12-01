import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LearningDataManager from '../../components/LearningDataManager';
import { LEARNING_DATA_EVENT, readLearningData } from '../../utils/learningData';
import { getLearningRecordGroups } from '../../utils/learningRecordGroups';
import { LESSON_STATUS_META } from '../../utils/lessonProgress';

const programmingLabels = {
  learning: LESSON_STATUS_META.learning.label,
  mastered: '已掌握',
  review: `已掌握 · ${LESSON_STATUS_META.review.label}`,
};

function LessonRecords({ records, isScience = false }) {
  return (
    <ul className="mw-lab-records">
      {records.map(({ path, title, status, visitedAt }) => {
        const label = isScience && status !== 'learning' ? LESSON_STATUS_META.mastered.label : programmingLabels[status];
        return (
          <li key={path}>
            <Link to={path}>{title}</Link>
            <span>{label}{visitedAt === undefined ? '' : ` · ${new Date(visitedAt).toLocaleDateString('zh-CN')}`}</span>
          </li>
        );
      })}
    </ul>
  );
}

function CourseRecordGroup({ group, entryLabel }) {
  const { title, entryPath, total, viewed, mastered, records } = group;
  return (
    <div className="mw-lab-record-group">
      <div className="mw-lab-record-group-heading">
        <h3>{title}</h3>
        <p>已浏览 {viewed} / {total} · 已掌握 {mastered} / {total}</p>
      </div>
      {viewed > 0 ? <LessonRecords records={records} /> : (
        <div className="mw-lab-record-empty">
          <p>暂无课次记录</p>
          <Link className="mw-lab-action" to={entryPath}>{entryLabel}</Link>
        </div>
      )}
    </div>
  );
}

export default function ParentPortal() {
  const [data, setData] = useState(readLearningData);
  useEffect(() => {
    const refresh = () => setData(readLearningData());
    window.addEventListener(LEARNING_DATA_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(LEARNING_DATA_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  const { cpp, python, science } = getLearningRecordGroups(data.lessons);

  return (
    <div className="mw-lab-page">
      <header>
        <h1>学习记录</h1>
        <p>这里展示当前浏览器保存的课程记录。浏览记录不等于掌握情况，也不是出勤或教师评分。C++ 和 Python 的「已掌握」来自课内过关检查。</p>
      </header>
      <section className="mw-lab-card" aria-labelledby="cpp-records">
        <h2 id="cpp-records">C++ 互动课</h2>
        {cpp.map(group => <CourseRecordGroup key={group.title} group={group} entryLabel={`查看${group.title}课程`} />)}
      </section>
      <section className="mw-lab-card" aria-labelledby="python-records">
        <h2 id="python-records">Python 课程</h2>
        {python.map(group => <CourseRecordGroup key={group.title} group={group} entryLabel={`开始${group.title}`} />)}
      </section>
      <section className="mw-lab-card" aria-labelledby="lab-records">
        <h2 id="lab-records">科创课程 · 已浏览 {science.viewed} 课</h2>
        {science.viewed > 0 ? <LessonRecords records={science.records} isScience /> : (
          <div className="mw-lab-empty">
            <p>还没有科创课程记录。进入一节课学习后，再回这里查看。</p>
            <Link className="mw-lab-action" to="/hardware">选择一节科创课</Link>
          </div>
        )}
      </section>
      <section className="mw-lab-card">
        <h2>E-Kart 实践记录</h2>
        <p>整车项目目前使用记录单线下整理，尚未接入在线提交或教师评价。请下载记录单，随实际测试填写，再交给授课教师。</p>
        <Link className="mw-lab-action" to="/ekart/toolbox">获取项目记录单</Link>
      </section>
      <LearningDataManager />
    </div>
  );
}
