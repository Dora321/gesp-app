import React from 'react';
import WiringDiagram from './WiringDiagram';
import './WiringDiagram.css';

/** 可折叠面板“本课接线与器材”：器材清单 + 接线图 + 文字接线表 + 注意事项 + 来源。 */
export default function LessonHardwarePanel({ data, lessonLabel = '本课' }) {
    if (!data) return null;
    const reason = data.noWiringReason || data.reason;
    const { noWiring, materials = [], warnings = [], source } = data;
    const hasDiagram = !noWiring && Array.isArray(data.parts) && data.parts.length > 0 && (data.connections || []).length > 0;
    return (
        <section aria-label={`${lessonLabel}接线与器材`} className="wd px-3 pt-3">
            <details className="wd-panel">
                <summary>本课接线与器材</summary>
                <div className="wd-panel-body">
                    {noWiring && (
                        <p className="wd-nowiring" role="note">
                            <strong>本课不需要接线。</strong>{reason ? ` ${reason}` : ''}
                        </p>
                    )}
                    {warnings.length > 0 && (
                        <section aria-label="接线注意事项">
                            <h3>接线前先看</h3>
                            <ul className="wd-warnings">
                                {warnings.map((warning) => (
                                    <li key={warning}><span aria-hidden="true">⚠</span><span>{warning}</span></li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {materials.length > 0 && (
                        <section aria-label="器材清单">
                            <h3>器材清单</h3>
                            <ul className="wd-materials">
                                {materials.map((item) => (
                                    <li key={item.name}>
                                        <span>{item.name}</span>
                                        <span className="wd-qty">× {item.qty}</span>
                                        {item.note && <span className="wd-note">（{item.note}）</span>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {hasDiagram && (
                        <section aria-label="接线图">
                            <h3>接线图</h3>
                            <WiringDiagram data={data} />
                        </section>
                    )}
                    {source && (
                        <p className="wd-source">来源：{source.file}{source.note ? ` · ${source.note}` : ''}</p>
                    )}
                </div>
            </details>
        </section>
    );
}
