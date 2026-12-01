/** 灯带快照里 rgb 是 [r, g, b, r, g, b, ...]：第 index 颗灯珠的 CSS 颜色。 */
export const rgbCss = (rgb, index) => `rgb(${rgb[index * 3] || 0}, ${rgb[index * 3 + 1] || 0}, ${rgb[index * 3 + 2] || 0})`;

export const isLit = (rgb, index) => (rgb[index * 3] || 0) + (rgb[index * 3 + 1] || 0) + (rgb[index * 3 + 2] || 0) > 0;
