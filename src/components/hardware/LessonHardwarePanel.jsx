import React, { useId, useState } from 'react';
import WiringDiagram from './WiringDiagram';
import { wiringForVariant } from './wiringLayout';
import './WiringDiagram.css';

/** 可折叠面板“本课接线与器材”：器材清单 + 接线图 + 文字接线表 + 注意事项 + 来源。 */
export default function LessonHardwarePanel({ data, lessonLabel = '本课' }) {
    const [selectedId, setSelectedId] = useState(null);
    const contentId = useId();
    if (!data) return null;
    const reason = data.noWiringReason || data.reason;
    const { noWiring, warnings = [], source, variants = [] } = data;
    const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
    const wiring = wiringForVariant(data, selected);
    const { materials = [], parts = [], connections = [] } = wiring;
    const hasDiagram = !noWiring && connections.length > 0;
    const modules = parts.filter((part) => part.kind !== 'board');
    const allOptional = modules.length > 0 && modules.every((part) => part.optional);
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
                    {hasDiagram && allOptional && (
                        <p className="wd-nowiring" role="note">保底档不用接线；下面是选做部分的接法</p>
                    )}
                    {(hasDiagram || warnings.length > 0) && (
                        <section aria-label="接线注意事项">
                            <h3>接线前先看</h3>
                            <ul className="wd-warnings">
                                {hasDiagram && (
                                    <li><span aria-hidden="true">⚠</span><span>接线前先拔 USB，接好检查一遍再上电</span></li>
                                )}
                                {warnings.map((warning) => (
                                    <li key={warning}><span aria-hidden="true">⚠</span><span>{warning}</span></li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {selected && (
                        <div className="wd-variants" role="group" aria-label="接线分组">
                            {variants.map((variant) => (
                                <button
                                    key={variant.id}
                                    type="button"
                                    aria-pressed={selected.id === variant.id}
                                    aria-controls={contentId}
                                    onClick={() => setSelectedId(variant.id)}
                                >{variant.label}</button>
                            ))}
                        </div>
                    )}
                    <div className="wd-variant-content" id={contentId}>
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
                                <WiringDiagram data={wiring} title={selected ? `${selected.label}接线图` : undefined} />
                            </section>
                        )}
                    </div>
                    {source && (
                        <p className="wd-source">来源：{source.file}{source.note ? ` · ${source.note}` : ''}</p>
                    )}
                </div>
            </details>
        </section>
    );
}
