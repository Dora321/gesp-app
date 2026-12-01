const innovationStages = [
    ['第一阶段 · 读懂 AI', [
        [1, '第01课_LED亮了.html'],
        [2, '第02课_闪烁密码.html'],
        [3, '第03课_谁按了按钮.html'],
        [4, '第04课_小屏幕说话了.html'],
        [5, '第05课_AI错了.html'],
    ]],
    ['第二阶段 · 指挥 AI', [
        [6, '第06课_好问题vs坏问题.html'],
        [7, '第07课_温度播报员.html'],
        [8, '第08课_光感小夜灯.html'],
        [9, '第09课_彩虹灯带.html'],
        [10, '第10课_需求文档大挑战.html'],
    ]],
    ['第三阶段 · 超越 AI', [
        [11, '第11课_我的问题我的方案.html'],
        [12, '第12课_系统设计.html'],
        [13, '第13课_搭积木上_感知与显示.html'],
        [14, '第14课_搭积木下_决策与组装.html'],
        [15, '第15课_讲好你的故事.html'],
        [16, '第16课_科创发布会.html'],
    ]],
    ['第四阶段 · 驾驭 AI · 物联网', [
        [16.5, '第16.5课_联网预备包.html'],
        [17, '第17课_它能上网了.html'],
        [18, '第18课_给云端发消息.html'],
        [19, '第19课_远程看板.html'],
        [20, '第20课_远程开关.html'],
        [21, '第21课_会报警的系统.html'],
        [22, '第22课_两块板对话.html'],
        [23, '第23课_智能家居模块上.html'],
        [24, '第24课_联调与上线下.html'],
        [25, '第25课_断网了怎么办.html'],
        [26, '第26课_安全与隐私.html'],
        [27, '第27课_我的物联网作品发布会.html'],
    ]],
    ['第五阶段 · 融合 AI', [
        [28, '第28课_它听得懂话了.html'],
        [29, '第29课_它睁开眼了.html'],
        [30, '第30课_它认出来了.html'],
        [31, '第31课_看见就行动.html'],
        [32, '第32课_它认错了.html'],
        [33, '第33课_它会看图说话.html'],
        [34, '第34课_把AI装进去.html'],
        [35, '第35课_智能发布会.html'],
    ]],
].map(([title, entries]) => ({
    title,
    lessons: entries.map(([id, file]) => ({
        id,
        title: file.replace(/^第[\d.]+课_/, '').replace(/\.html$/, '').replaceAll('_', ' · '),
        path: `/hardware/esp32/${id}`,
        file,
        stage: title,
    })),
}));

export const innovationLessons = innovationStages.flatMap((stage) => stage.lessons);

export const arduinoLessons = [
    [1, '第01课_看懂Blink.html'],
    [2, '第02课_SOS灯语.html'],
    [3, '第03课_交通灯.html'],
    [4, '第04课_串口计数器.html'],
    [5, '第05课_按键开灯.html'],
    [6, '第06课_按键计数.html'],
    [7, '第07课_流水灯.html'],
    [8, '第08课_交通灯重写.html'],
    [9, '第09课_音乐盒.html'],
    [10, '第10课_旋钮调亮度.html'],
    [11, '第11课_自动小夜灯.html'],
    [12, '第12课_舵机门.html'],
    [13, '第13课_测距报警.html'],
    [14, '第14课_找茬课.html'],
    [15, '第15课_智能垃圾桶_上.html'],
    [16, '第16课_智能垃圾桶_下.html'],
].map(([id, file]) => ({
    id,
    title: file.replace(/^第[\d.]+课_/, '').replace(/\.html$/, '').replaceAll('_', ' · '),
    path: `/hardware/arduino/${id}`,
    file,
}));

export const contestLessons = [
    [1, '竞赛C1_选个好问题.html'],
    [2, '竞赛C2_像科学家做实验.html'],
    [3, '竞赛C3_让数据说话.html'],
    [4, '竞赛C4_说明书与展板.html'],
    [5, '竞赛C5_一分钟讲清楚.html'],
    [6, '竞赛C6_评委来了.html'],
    [7, '竞赛C7_赛前冲刺.html'],
].map(([number, file]) => ({
    id: `C${number}`,
    label: `竞赛 C${number}`,
    title: file.replace(/^竞赛C\d+_/, '').replace(/\.html$/, ''),
    path: `/hardware/esp32-contest/C${number}`,
    file,
}));

export const foundationLessons = [
    {
        "id": 1,
        "title": "让小灯亮起来",
        "path": "/innovation-foundation/1",
        "file": "第01课_让小灯亮起来/index.html"
    },
    {
        "id": 2,
        "title": "两根线都要接",
        "path": "/innovation-foundation/2",
        "file": "第02课_两根线都要接/index.html"
    },
    {
        "id": 3,
        "title": "两个灯一起亮",
        "path": "/innovation-foundation/3",
        "file": "第03课_两个灯一起亮/index.html"
    },
    {
        "id": 4,
        "title": "面包板探险",
        "path": "/innovation-foundation/4",
        "file": "第04课_面包板探险/index.html"
    },
    {
        "id": 5,
        "title": "画出电的路线",
        "path": "/innovation-foundation/5",
        "file": "第05课_画出电的路线/index.html"
    },
    {
        "id": 6,
        "title": "我来控制这盏灯",
        "path": "/innovation-foundation/6",
        "file": "第06课_我来控制这盏灯/index.html"
    },
    {
        "id": 7,
        "title": "什么材料能让灯亮",
        "path": "/innovation-foundation/7",
        "file": "第07课_什么材料能让灯亮/index.html"
    },
    {
        "id": 8,
        "title": "铅笔芯让灯变暗",
        "path": "/innovation-foundation/8",
        "file": "第08课_铅笔芯让灯变暗/index.html"
    },
    {
        "id": 9,
        "title": "断电了灯还亮着",
        "path": "/innovation-foundation/9",
        "file": "第09课_断电了灯还亮着/index.html"
    },
    {
        "id": 10,
        "title": "延时小夜灯",
        "path": "/innovation-foundation/10",
        "file": "第10课_延时小夜灯/index.html"
    },
    {
        "id": 11,
        "title": "铁钉变成磁铁",
        "path": "/innovation-foundation/11",
        "file": "第11课_铁钉变成磁铁/index.html"
    },
    {
        "id": 12,
        "title": "磁能变电吗",
        "path": "/innovation-foundation/12",
        "file": "第12课_磁能变电吗/index.html"
    },
    {
        "id": 13,
        "title": "造一个小发电机",
        "path": "/innovation-foundation/13",
        "file": "第13课_造一个小发电机/index.html"
    },
    {
        "id": 14,
        "title": "小型发电站上",
        "path": "/innovation-foundation/14",
        "file": "第14课_小型发电站上/index.html"
    },
    {
        "id": 15,
        "title": "小型发电站下",
        "path": "/innovation-foundation/15",
        "file": "第15课_小型发电站下/index.html"
    }
];

export const scienceCourses = {
    advanced: {
        title: 'ESP32 MicroPython 高阶科创', shortTitle: '高阶科创',
        path: '/hardware/esp32-curriculum', assetDirectory: 'innovation',
        description: '用 MicroPython 与 AI 完成 ESP32 硬件项目，在实践中读懂代码、验证想法、表达需求。',
        updateNote: '按阶段学习。从硬件控制和系统设计起步，再完成物联网与边缘 AI 项目。',
        stages: innovationStages,
        lessons: innovationLessons,
    },
    arduino: {
        title: 'Arduino UNO 零基础课程', shortTitle: 'Arduino UNO',
        path: '/hardware/arduino', assetDirectory: 'arduino',
        description: '面向零基础学生，从读懂 Blink 开始，逐步掌握灯光、按键、串口、传感器与舵机，最终完成智能垃圾桶项目。',
        updateNote: '按课次顺序学习，逐步完成智能垃圾桶项目。',
        lessons: arduinoLessons,
    },
    contest: {
        title: 'ESP32 × AI 竞赛延伸包', shortTitle: '竞赛延伸',
        path: '/hardware/esp32-contest', assetDirectory: 'innovation',
        description: '与主线并行的选修课，从选题、实验和数据分析，到展板、演示与答辩，逐步整理参赛材料。',
        updateNote: '建议先完成一个可演示的 ESP32 作品，再进入这条学习线。',
        lessons: contestLessons,
    },
    foundation: {
        title: '初阶科创', shortTitle: '初阶科创',
        path: '/innovation-foundation', assetDirectory: 'innovation-foundation',
        description: '从点亮小灯开始，动手探索电路、导电材料、电与磁，逐步完成自己的小型发电站。',
        updateNote: '按课次顺序完成实验，观察并记录电路变化。',
        lessons: foundationLessons,
    },
};

export const scienceLessonLabel = (lesson) => lesson.label || `第 ${lesson.id} 课`;

export function innovationLessonUrl(lesson, courseId = 'advanced') {
    const course = scienceCourses[courseId];
    return `${import.meta.env.BASE_URL}courseware/${course.assetDirectory}/${lesson.file.split('/').map(encodeURIComponent).join('/')}`;
}
