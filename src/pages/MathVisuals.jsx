import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Box } from '@mui/material';

// 1. Render 1 đoạn LaTeX nhỏ bằng KaTeX
const renderKatexInline = (tex) => {
    if (tex === null || tex === undefined) return '';
    try {
        return katex.renderToString(String(tex).replace(/^\$+|\$+$/g, ''), {
            throwOnError: false,
            displayMode: false,
        });
    } catch {
        return String(tex);
    }
};

// 2. BỘ VẼ BẢNG BIẾN THIÊN (SVG + KaTeX chuẩn SGK)
const VariationTableSVG = ({ data }) => {
    if (!data || !Array.isArray(data.x) || data.x.length < 2) return null;

    const xArr = data.x;
    const ypArr = Array.isArray(data.yp) ? data.yp : [];
    const yArr = Array.isArray(data.y) ? data.y : [];
    const n = xArr.length;

    const labelColW = 54;
    const stepW = Math.max(95, Math.min(130, Math.floor(480 / (n - 1))));
    const padRight = 36;
    const totalW = labelColW + (n - 1) * stepW + padRight + 24;

    const rowXH = 38;
    const rowYpH = 38;
    const rowYH = 92;
    const totalH = rowXH + rowYpH + rowYH;

    const getXPos = (i) => labelColW + 24 + i * stepW;

    // Xác định vị trí cao/thấp cho từng giá trị dòng y dựa vào dấu y' kề bên
    const yTop = rowXH + rowYpH + 22;
    const yBot = rowXH + rowYpH + rowYH - 20;
    const yMid = rowXH + rowYpH + rowYH / 2;

    const getSign = (intervalIdx) => {
        const s = String(ypArr[intervalIdx * 2] || '').trim();
        if (s.includes('+')) return 1;
        if (s.includes('-')) return -1;
        return 0;
    };

    const getYCoord = (i, side = 'center') => {
        const prevSign = i > 0 ? getSign(i - 1) : 0;
        const nextSign = i < n - 1 ? getSign(i) : 0;

        if (side === 'left') {
            if (prevSign === 1) return yTop;
            if (prevSign === -1) return yBot;
            return yMid;
        }
        if (side === 'right') {
            if (nextSign === 1) return yBot;
            if (nextSign === -1) return yTop;
            return yMid;
        }
        if (prevSign === 1 && nextSign === -1) return yTop;
        if (prevSign === -1 && nextSign === 1) return yBot;
        if (i === 0) return nextSign === 1 ? yBot : nextSign === -1 ? yTop : yMid;
        if (i === n - 1) return prevSign === 1 ? yTop : prevSign === -1 ? yBot : yMid;
        return yMid;
    };

    return (
        <Box sx={{ my: 1.5, overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
            <svg
                width={totalW}
                height={totalH}
                viewBox={`0 0 ${totalW} ${totalH}`}
                style={{ background: '#fff', border: '1.5px solid #333', borderRadius: 4, maxWidth: '100%' }}
            >
                <defs>
                    <marker id="bbt-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                        <path d="M0,0 L8,3.5 L0,7 Z" fill="#1e293b" />
                    </marker>
                </defs>

                {/* Đường kẻ bảng */}
                <line x1={labelColW} y1={0} x2={labelColW} y2={totalH} stroke="#333" strokeWidth="1.2" />
                <line x1={0} y1={rowXH} x2={totalW} y2={rowXH} stroke="#333" strokeWidth="1.2" />
                <line x1={0} y1={rowXH + rowYpH} x2={totalW} y2={rowXH + rowYpH} stroke="#333" strokeWidth="1.2" />

                {/* Nhãn cột trái: x, y', y */}
                <foreignObject x={0} y={4} width={labelColW} height={30}>
                    <div style={{ textAlign: 'center', fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderKatexInline('x') }} />
                </foreignObject>
                <foreignObject x={0} y={rowXH + 4} width={labelColW} height={30}>
                    <div style={{ textAlign: 'center', fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderKatexInline("y'") }} />
                </foreignObject>
                <foreignObject x={0} y={rowXH + rowYpH + rowYH / 2 - 14} width={labelColW} height={30}>
                    <div style={{ textAlign: 'center', fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderKatexInline('y') }} />
                </foreignObject>

                {/* Dòng x và các mốc trên dòng y', y */}
                {xArr.map((xVal, i) => {
                    const cx = getXPos(i);
                    const ypCrit = i > 0 && i < n - 1 ? String(ypArr[i * 2 - 1] || '').trim() : '';
                    const isDoubleBar = ypCrit === '||' || String(yArr[i] || '').includes('||');
                    const yRaw = String(yArr[i] || '');

                    return (
                        <g key={i}>
                            {/* Giá trị x */}
                            <foreignObject x={cx - 32} y={4} width={64} height={30}>
                                <div style={{ textAlign: 'center', fontSize: 14 }} dangerouslySetInnerHTML={{ __html: renderKatexInline(xVal) }} />
                            </foreignObject>

                            {/* Mốc trên dòng y' (0 hoặc ||) */}
                            {i > 0 && i < n - 1 && (
                                isDoubleBar ? (
                                    <g>
                                        <line x1={cx - 2.5} y1={rowXH} x2={cx - 2.5} y2={totalH} stroke="#333" strokeWidth="1.2" />
                                        <line x1={cx + 2.5} y1={rowXH} x2={cx + 2.5} y2={totalH} stroke="#333" strokeWidth="1.2" />
                                    </g>
                                ) : (
                                    <foreignObject x={cx - 18} y={rowXH + 5} width={36} height={28}>
                                        <div style={{ textAlign: 'center', fontSize: 14 }} dangerouslySetInnerHTML={{ __html: renderKatexInline(ypCrit || '0') }} />
                                    </foreignObject>
                                )
                            )}

                            {/* Giá trị dòng y */}
                            {isDoubleBar && yRaw.includes('||') ? (
                                (() => {
                                    const [leftVal, rightVal] = yRaw.split('||').map((s) => s.trim());
                                    const yL = getYCoord(i, 'left');
                                    const yR = getYCoord(i, 'right');
                                    return (
                                        <>
                                            <foreignObject x={cx - 48} y={yL - 14} width={44} height={28}>
                                                <div style={{ textAlign: 'right', fontSize: 13 }} dangerouslySetInnerHTML={{ __html: renderKatexInline(leftVal) }} />
                                            </foreignObject>
                                            <foreignObject x={cx + 4} y={yR - 14} width={44} height={28}>
                                                <div style={{ textAlign: 'left', fontSize: 13 }} dangerouslySetInnerHTML={{ __html: renderKatexInline(rightVal) }} />
                                            </foreignObject>
                                        </>
                                    );
                                })()
                            ) : (
                                <foreignObject x={cx - 32} y={getYCoord(i, 'center') - 14} width={64} height={28}>
                                    <div style={{ textAlign: 'center', fontSize: 14 }} dangerouslySetInnerHTML={{ __html: renderKatexInline(yRaw) }} />
                                </foreignObject>
                            )}
                        </g>
                    );
                })}

                {/* Dấu y' và mũi tên biến thiên trên từng khoảng */}
                {Array.from({ length: n - 1 }).map((_, i) => {
                    const x1 = getXPos(i);
                    const x2 = getXPos(i + 1);
                    const midX = (x1 + x2) / 2;
                    const signStr = String(ypArr[i * 2] || '').trim();

                    const leftHasBar = String(yArr[i] || '').includes('||');
                    const rightHasBar = String(yArr[i + 1] || '').includes('||');

                    const startY = getYCoord(i, leftHasBar ? 'right' : 'center');
                    const endY = getYCoord(i + 1, rightHasBar ? 'left' : 'center');

                    return (
                        <g key={`seg-${i}`}>
                            <foreignObject x={midX - 18} y={rowXH + 5} width={36} height={28}>
                                <div style={{ textAlign: 'center', fontSize: 15, fontWeight: 'bold' }} dangerouslySetInnerHTML={{ __html: renderKatexInline(signStr) }} />
                            </foreignObject>
                            <line
                                x1={x1 + (leftHasBar ? 30 : 22)}
                                y1={startY}
                                x2={x2 - (rightHasBar ? 30 : 22)}
                                y2={endY}
                                stroke="#1e293b"
                                strokeWidth="1.5"
                                markerEnd="url(#bbt-arrow)"
                            />
                        </g>
                    );
                })}
            </svg>
        </Box>
    );
};

// 3. BỘ TÍNH TOÁN HÀM SỐ AN TOÀN CHO ĐỒ THỊ
const compileMathFn = (expr) => {
    if (!expr || typeof expr !== 'string') return null;
    try {
        let s = expr
            .replace(/\s+/g, '')
            .replace(/\^/g, '**')
            .replace(/(\d)([a-zA-Z(])/g, '$1*$2')
            .replace(/(\))(\d|[a-zA-Z(])/g, '$1*$2')
            .replace(/\b(sin|cos|tan|sqrt|abs|log|exp)\b/g, 'Math.$1')
            .replace(/\bln\b/g, 'Math.log')
            .replace(/\bpi\b/gi, 'Math.PI');

        // Chặn ký tự lạ ngoài biểu thức toán học
        const check = s.replace(/Math\.(sin|cos|tan|sqrt|abs|log|exp|PI|E)/g, '');
        if (/[^0-9x+\-*/().,]/.test(check)) return null;

        // eslint-disable-next-line no-new-func
        return new Function('x', `return (${s});`);
    } catch {
        return null;
    }
};

// 4. BỘ VẼ ĐỒ THỊ HÀM SỐ (SVG chuẩn hệ trục Oxy)
const FunctionGraphSVG = ({ data }) => {
    const fn = useMemo(() => compileMathFn(data?.fn), [data?.fn]);
    if (!data || !fn) return null;

    const xMin = Number(data.xMin ?? -4);
    const xMax = Number(data.xMax ?? 4);
    const yMin = Number(data.yMin ?? -4);
    const yMax = Number(data.yMax ?? 4);

    const W = 340;
    const H = 280;
    const pad = 28;
    const plotW = W - pad * 2;
    const plotH = H - pad * 2;

    const toSvgX = (x) => pad + ((x - xMin) / (xMax - xMin)) * plotW;
    const toSvgY = (y) => pad + ((yMax - y) / (yMax - yMin)) * plotH;

    // Sinh các đoạn đường cong (tự động ngắt tại tiệm cận đứng)
    const segments = [];
    let current = [];
    const samples = 400;
    const ySpan = yMax - yMin;

    for (let i = 0; i <= samples; i++) {
        const x = xMin + (i / samples) * (xMax - xMin);
        let y;
        try {
            y = fn(x);
        } catch {
            y = NaN;
        }
        if (typeof y === 'number' && Number.isFinite(y) && y >= yMin - ySpan * 0.25 && y <= yMax + ySpan * 0.25) {
            if (current.length > 0) {
                const prevY = current[current.length - 1].y;
                if (Math.abs(y - prevY) > ySpan * 0.8) {
                    if (current.length > 1) segments.push(current);
                    current = [];
                }
            }
            current.push({ x, y });
        } else {
            if (current.length > 1) segments.push(current);
            current = [];
        }
    }
    if (current.length > 1) segments.push(current);

    const xTicks = [];
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
        if (x !== 0) xTicks.push(x);
    }
    const yTicks = [];
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
        if (y !== 0) yTicks.push(y);
    }

    const oxY = Math.min(H - pad, Math.max(pad, toSvgY(0)));
    const oyX = Math.min(W - pad, Math.max(pad, toSvgX(0)));
    const asymptotes = Array.isArray(data.asymptotes) ? data.asymptotes : [];
    const points = Array.isArray(data.points) ? data.points : [];

    return (
        <Box sx={{ my: 1.5, display: 'flex', justifyContent: 'center' }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 6 }}>
                <defs>
                    <clipPath id="graph-clip">
                        <rect x={pad} y={pad} width={plotW} height={plotH} />
                    </clipPath>
                    <marker id="axis-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                        <path d="M0,0 L7,3.5 L0,7 Z" fill="#334155" />
                    </marker>
                </defs>

                {/* Lưới tọa độ mờ */}
                {xTicks.map((x) => (
                    <line key={`gx-${x}`} x1={toSvgX(x)} y1={pad} x2={toSvgX(x)} y2={H - pad} stroke="#f1f5f9" strokeWidth="1" />
                ))}
                {yTicks.map((y) => (
                    <line key={`gy-${y}`} x1={pad} y1={toSvgY(y)} x2={W - pad} y2={toSvgY(y)} stroke="#f1f5f9" strokeWidth="1" />
                ))}

                {/* Trục Ox, Oy */}
                <line x1={pad - 8} y1={oxY} x2={W - pad + 10} y2={oxY} stroke="#334155" strokeWidth="1.4" markerEnd="url(#axis-arrow)" />
                <line x1={oyX} y1={H - pad + 8} x2={oyX} y2={pad - 10} stroke="#334155" strokeWidth="1.4" markerEnd="url(#axis-arrow)" />
                <text x={W - pad + 12} y={oxY + 4} fontSize="13" fontStyle="italic" fill="#334155">x</text>
                <text x={oyX - 14} y={pad - 6} fontSize="13" fontStyle="italic" fill="#334155">y</text>
                <text x={oyX - 12} y={oxY + 14} fontSize="12" fill="#334155">O</text>

                {/* Vạch chia số trên trục */}
                {xTicks.map((x) => (
                    <g key={`tx-${x}`}>
                        <line x1={toSvgX(x)} y1={oxY - 3} x2={toSvgX(x)} y2={oxY + 3} stroke="#334155" strokeWidth="1" />
                        <text x={toSvgX(x)} y={oxY + 15} fontSize="10.5" textAnchor="middle" fill="#475569">{x}</text>
                    </g>
                ))}
                {yTicks.map((y) => (
                    <g key={`ty-${y}`}>
                        <line x1={oyX - 3} y1={toSvgY(y)} x2={oyX + 3} y2={toSvgY(y)} stroke="#334155" strokeWidth="1" />
                        <text x={oyX - 7} y={toSvgY(y) + 3.5} fontSize="10.5" textAnchor="end" fill="#475569">{y}</text>
                    </g>
                ))}

                {/* Vùng vẽ đồ thị & tiệm cận */}
                <g clipPath="url(#graph-clip)">
                    {asymptotes.map((a, idx) => {
                        if (a.type === 'vertical' && typeof a.value === 'number') {
                            return <line key={`av-${idx}`} x1={toSvgX(a.value)} y1={pad} x2={toSvgX(a.value)} y2={H - pad} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="5,4" />;
                        }
                        if (a.type === 'horizontal' && typeof a.value === 'number') {
                            return <line key={`ah-${idx}`} x1={pad} y1={toSvgY(a.value)} x2={W - pad} y2={toSvgY(a.value)} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="5,4" />;
                        }
                        if (a.type === 'oblique' && a.fn) {
                            const afn = compileMathFn(a.fn);
                            if (!afn) return null;
                            return <line key={`ao-${idx}`} x1={toSvgX(xMin)} y1={toSvgY(afn(xMin))} x2={toSvgX(xMax)} y2={toSvgY(afn(xMax))} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="5,4" />;
                        }
                        return null;
                    })}

                    {segments.map((seg, sIdx) => (
                        <polyline
                            key={`seg-${sIdx}`}
                            fill="none"
                            stroke="#1976d2"
                            strokeWidth="2.2"
                            points={seg.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`).join(' ')}
                        />
                    ))}

                    {points.map((pt, pIdx) => (
                        <g key={`pt-${pIdx}`}>
                            <line x1={toSvgX(pt.x)} y1={toSvgY(pt.y)} x2={toSvgX(pt.x)} y2={oxY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
                            <line x1={toSvgX(pt.x)} y1={toSvgY(pt.y)} x2={oyX} y2={toSvgY(pt.y)} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
                            <circle cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r="3.5" fill="#d32f2f" />
                        </g>
                    ))}
                </g>
            </svg>
        </Box>
    );
};

// 5. RENDER VĂN BẢN + KATEX + [BBT] + [GRAPH]
// 5. RENDER VĂN BẢN + KATEX + [BBT] + [GRAPH]
const renderTextWithKatex = (text) => {
    const escapeHtml = (str) =>
        str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tokenRegex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$(?:\\.|[^$\\])+\$|\\\([\s\S]*?\\\))/g;
    return String(text)
        .split(tokenRegex)
        .map((part) => {
            if (!part) return '';
            let formula = null;
            let displayMode = false;
            if (part.startsWith('$$') && part.endsWith('$$')) {
                formula = part.slice(2, -2);
                displayMode = true;
            } else if (part.startsWith('\\[') && part.endsWith('\\]')) {
                formula = part.slice(2, -2);
                displayMode = true;
            } else if (part.startsWith('$') && part.endsWith('$')) {
                formula = part.slice(1, -1);
            } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
                formula = part.slice(2, -2);
            }
            if (formula !== null) {
                try {
                    // Đổi \frac thành \dfrac trừ khi phân số nằm ở số mũ (^...)
                    const styledFormula = formula.replace(
                        /(?<!\^)(?<!\^\{)(?<!\^\{-)(?<!\^\{\+)\\frac(?=\s*\{)/g,
                        '\\dfrac'
                    );
                    return katex.renderToString(styledFormula, { throwOnError: false, displayMode });
                } catch {
                    return escapeHtml(part);
                }
            }
            // Dự phòng nếu AI quên kẹp $...$ cho \infty
            return escapeHtml(part)
                .replace(/\\infty\b/g, '∞')
                .replace(/\n/g, '<br/>');
        })
        .join('');
};

const safeJsonParse = (raw) => {
    try {
        return JSON.parse(raw);
    } catch {
        const fixed = raw.replace(/\\(?!["\\/u])/g, '\\\\');
        return JSON.parse(fixed);
    }
};

export const RichMathContent = ({ text }) => {
    const blocks = useMemo(() => {
        if (!text) return [];
        const regex = /(\[BBT\][\s\S]*?\[\/BBT\]|\[GRAPH\][\s\S]*?\[\/GRAPH\])/g;
        return String(text).split(regex).filter(Boolean);
    }, [text]);

    return (
        <Box component="span" sx={{ lineHeight: 1.7, wordBreak: 'break-word' }}>
            {blocks.map((block, idx) => {
                if (block.startsWith('[BBT]') && block.endsWith('[/BBT]')) {
                    try {
                        const parsed = safeJsonParse(block.slice(5, -6).trim());
                        return <VariationTableSVG key={idx} data={parsed} />;
                    } catch {
                        return null;
                    }
                }
                if (block.startsWith('[GRAPH]') && block.endsWith('[/GRAPH]')) {
                    try {
                        const parsed = safeJsonParse(block.slice(7, -8).trim());
                        return <FunctionGraphSVG key={idx} data={parsed} />;
                    } catch {
                        return null;
                    }
                }
                return <span key={idx} dangerouslySetInnerHTML={{ __html: renderTextWithKatex(block) }} />;
            })}
        </Box>
    );
};

export default RichMathContent;