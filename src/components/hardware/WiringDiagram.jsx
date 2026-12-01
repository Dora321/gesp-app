import React, { useId, useMemo } from 'react';
import { describeConnections, layoutWiring, optionalLabel, ROLE_LABELS, ROLES } from './wiringLayout';
import './WiringDiagram.css';

const LEGEND_STROKE = {
    power: { strokeWidth: 3.5 },
    ground: { strokeWidth: 3, strokeDasharray: '9 5' },
    signal: { strokeWidth: 3, strokeDasharray: '0.1 6', strokeLinecap: 'round' },
};

function pinsInUse(wires) {
    const used = new Set();
    for (const wire of wires) { used.add(wire.from); used.add(wire.to); }
    return used;
}

function Legend({ hasOptional }) {
    return (
        <ul className="wd-legend" aria-label="线型图例">
            {ROLES.map((role) => (
                <li key={role}>
                    <svg viewBox="0 0 44 10" aria-hidden="true" focusable="false">
                        <line x1="2" y1="5" x2="42" y2="5" className={`wd-wire wd-wire--${role}`} style={LEGEND_STROKE[role]} />
                    </svg>
                    <span>{ROLE_LABELS[role]}{role === 'power' ? '（实线）' : role === 'ground' ? '（虚线）' : '（点线）'}</span>
                </li>
            ))}
            {hasOptional && (
                <li>
                    <svg viewBox="0 0 44 10" aria-hidden="true" focusable="false">
                        <line x1="2" y1="5" x2="42" y2="5" className="wd-wire wd-wire--signal wd-wire--optional" />
                    </svg>
                    <span>浅色短虚线与虚框：按角标选接</span>
                </li>
            )}
        </ul>
    );
}

/**
 * 按一课的接线数据自动排版并绘制 SVG 接线图，下方附等价的文字接线表。
 * theme: 'auto'（跟随系统）| 'light' | 'dark'
 */
export default function WiringDiagram({ data, theme = 'auto', title = '接线图' }) {
    const uid = useId();
    const layout = useMemo(() => layoutWiring(data), [data]);
    const rows = useMemo(() => describeConnections(data), [data]);
    const used = useMemo(() => pinsInUse(layout.wires), [layout]);
    const summary = `${title}：${layout.parts.length} 个零件、${layout.wires.length} 条连线。完整接线见下方文字接线表。`;
    const tableId = `${uid}-table`;

    return (
        <div className="wd" data-theme={theme === 'auto' ? undefined : theme}>
            <div className="wd-canvas">
                <svg
                    className="wd-svg"
                    viewBox={`0 0 ${layout.width} ${layout.height}`}
                    style={{ maxWidth: layout.width * 1.3 }}
                    role="img"
                    aria-label={summary}
                    aria-describedby={tableId}
                >
                    {layout.wires.map((wire) => (
                        <polyline key={wire.id} className={`wd-wire wd-wire--${wire.role}${wire.optional ? ' wd-wire--optional' : ''}`} points={wire.points.map((point) => point.join(',')).join(' ')} />
                    ))}
                    {layout.parts.map((part) => (
                        <g key={part.id} data-part={part.id}>
                            <rect className={`wd-box${part.isBoard ? ' wd-box--board' : ''}${part.optional ? ' wd-box--optional' : ''}`} x={part.x} y={part.y} width={part.w} height={part.h} rx="6" />
                            {part.lines.map((line, index) => (
                                <text key={line} className="wd-title" x={part.x + part.w / 2} y={part.y + 20 + index * 18} textAnchor="middle">{line}</text>
                            ))}
                            {part.optional && (
                                <g className="wd-tier">
                                    <rect x={part.x + part.w - 68} y={part.y + part.headerHeight - 18} width="60" height="18" rx="4" />
                                    <text x={part.x + part.w - 38} y={part.y + part.headerHeight - 9}>{optionalLabel(part.optional)}</text>
                                </g>
                            )}
                            {part.pinList.map((pin) => {
                                const inUse = used.has(`${part.id}.${pin.name}`);
                                const onRight = pin.side === 'right';
                                return (
                                    <g key={pin.name}>
                                        <circle className={`wd-pin-dot${inUse ? '' : ' wd-pin-dot--idle'}`} cx={pin.x} cy={pin.y} r="5" />
                                        <text
                                            className={`wd-pin-label${inUse ? '' : ' wd-pin-label--idle'}`}
                                            x={onRight ? pin.x - 12 : pin.x + 12}
                                            y={pin.y}
                                            textAnchor={onRight ? 'end' : 'start'}
                                            dominantBaseline="central"
                                        >{pin.name}</text>
                                    </g>
                                );
                            })}
                        </g>
                    ))}
                    {layout.wires.map((wire) => (
                        <g key={`${wire.id}-tag`}>
                            <rect className={`wd-tag-bg wd-tag-bg--${wire.role}`} x={wire.labelAt.x - 19} y={wire.labelAt.y - 9} width="38" height="18" rx="9" />
                            <text className="wd-tag" x={wire.labelAt.x} y={wire.labelAt.y}>{ROLE_LABELS[wire.role]}</text>
                        </g>
                    ))}
                </svg>
                <Legend hasOptional={layout.parts.some((part) => part.optional)} />
            </div>
            <div className="wd-table-wrap">
                <table className="wd-table" id={tableId}>
                    <caption>文字接线表（与上图一致）</caption>
                    <thead>
                        <tr><th scope="col">类型</th><th scope="col">从</th><th scope="col">接到</th></tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr key={`${row.text}-${index}`}>
                                <td><span className={`wd-role wd-role--${row.role}`}>{row.roleLabel}</span></td>
                                <td>{row.from.partLabel} <span className="wd-table-pin">{row.from.pin}</span></td>
                                <td>{row.to.partLabel} <span className="wd-table-pin">{row.to.pin}</span>{row.note}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
