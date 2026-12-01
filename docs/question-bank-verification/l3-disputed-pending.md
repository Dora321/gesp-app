# 三级遗留题复核

2026-12-01 已复核全部 15 道历史暂缓题，并处理 2024 年 9 月三级第 12 题的原卷缺字。Codex 对照渲染页图、运行时题库和程序实测。OpenCode Go 的 DeepSeek V4.1 Flash 独立复核 5 道涉答案题，GLM 5.3 复核其余 10 道。判断题答案表的对错符号以渲染页图为准。

8 道正常计分，8 道从模考卷面和计分中排除。排除题保留原卷答案与讲评。逐题记录的 `followUp` 和 `editorialRuling` 记载依据。

| 试卷与题号 | 处置 | 复核结果 |
|---|---|---|
| [2023-06 L3 第 9 题](./2023-06-l3.json) | 排除 | 原卷给 C，A 的「先定义」也可被 `extern` 声明反驳 |
| [2023-06 L3 第 13、14 题](./2023-06-l3.json) | 计分 | 恢复异或交换程序的填空位置及第 14 题的数组、循环和输出 |
| [2024-03 L3 第 8、9 题](./2024-03-l3.json) | 计分 | 恢复字符字面量、输出行，以及词数题中五个连续空格 |
| [2024-06 L3 第 6 题](./2024-06-l3.json) | 计分 | 补回原卷流程图，按双重循环推导得 10 |
| [2024-09 L3 第 12 题](./2024-09-l3.json) | 排除 | 恢复选项 C 中的原文 `um`，说明它未声明且无法编译 |
| [2024-12 L3 第 5、13 题](./2024-12-l3.json) | 排除 | 第 5 题按 C++ 字面优先级与官方选项冲突。第 13 题恢复四段程序，官方选项会输出零只兔子的非法方案 |
| [2024-12 L3 第 27 题](./2024-12-l3.json) | 计分 | 补齐原卷数据范围，说明 0 有效。参考程序通过原样例及五条边界 |
| [2025-03 L3 第 14、16 题](./2025-03-l3.json) | 排除 | 原卷小写 `world` 与官方选项输出不符。三条严格三角不等式能推出边长为正，与原卷答案表冲突 |
| [2025-09 L3 第 11、16 题](./2025-09-l3.json) | 排除 | 反转题存在更大的安全输入，字符字面量题的原卷答案与 C++ 语义冲突 |
| [2025-09 L3 第 23 题](./2025-09-l3.json) | 计分 | 澄清条件表达式的结合方式，给出可编译的情形及反驳「一定合法」的反例 |
| [2025-12 L3 第 3 题](./2025-12-l3.json) | 计分 | 恢复原卷代码块完整括号，消除重复显示 |

## 2026-11-15 暂缓时的历史清单

当时将这 15 道登记为暂缓处理，并放行四级。以下原因供追溯。

| 试卷 | 题号 | 维度 | 未决原因 |
|---|---|---|---|
| 2023-06-l3 | 9 | answer, explanation, options | 修改 options 未获得两模型一致批准，待回流；options 尚无一致、完整的原卷核验结论 |
| 2023-06-l3 | 13 | explanation, statement | 修改 question 未获得两模型一致批准，待回流；修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2023-06-l3 | 14 | explanation, statement | 修改 question 未获得两模型一致批准，待回流；修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2024-03-l3 | 8 | explanation | 修改 explanation 未获得两模型一致批准，待回流；explanation 尚无一致、完整的原卷核验结论 |
| 2024-03-l3 | 9 | explanation, statement | 修改 question 已获一致批准，尚未应用；修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2024-06-l3 | 6 | explanation | 修改 explanation 未获得两模型一致批准，待回流；explanation 尚无一致、完整的原卷核验结论 |
| 2024-12-l3 | 5 | explanation | explanation 尚无一致、完整的原卷核验结论 |
| 2024-12-l3 | 13 | answer, explanation, options, statement | 修改 question 未获得两模型一致批准，待回流；修改 options 未获得两模型一致批准，待回流；修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；options 尚无一致、完整的原卷核验结论；answer 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2024-12-l3 | 27 | explanation, statement | 修改 question 未获得两模型一致批准，待回流；修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2025-03-l3 | 14 | answer, explanation, statement | 修改 explanation 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论；answer 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2025-03-l3 | 16 | explanation | explanation 尚无一致、完整的原卷核验结论 |
| 2025-09-l3 | 11 | explanation | 修改 explanation 未获得两模型一致批准，待回流；explanation 尚无一致、完整的原卷核验结论 |
| 2025-09-l3 | 16 | answer, explanation | 修改 explanation 未获得两模型一致批准，待回流；answer 尚无一致、完整的原卷核验结论；explanation 尚无一致、完整的原卷核验结论 |
| 2025-09-l3 | 23 | explanation | 修改 explanation 未获得两模型一致批准，待回流；explanation 尚无一致、完整的原卷核验结论 |
| 2025-12-l3 | 3 | answer, explanation, statement | 修改 code 未获得两模型一致批准，待回流；statement 尚无一致、完整的原卷核验结论 |
