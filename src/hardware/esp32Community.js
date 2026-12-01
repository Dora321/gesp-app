// 课外看的社区和成品，不是课内作业。条目整理于 2026-12-01，之后社区还会变。
// 固件认具体板型。圆屏 1.75 寸、2.06 寸、3.5 寸方屏、ESP32-P4 的 5 寸屏不是同一套固件。

export const ESP32_COMMUNITY_AS_OF = '2026-12-01';

export const esp32Communities = [
    {
        name: '立创开源',
        href: 'https://oshwhub.com/explore',
        note: '国内最集中。搜 ESP32，按点赞排。能看原理图和 BOM，很多可以到嘉立创打板。',
    },
    {
        name: '哔哩哔哩',
        href: 'https://search.bilibili.com/all?keyword=ESP32',
        note: '先看成品长什么样。也可以再搜「小智」。立创开发板、闪电蘑菇这类账号更新比较勤。',
    },
    {
        name: 'r/esp32',
        href: 'https://www.reddit.com/r/esp32/',
        note: '英文圈的成品和怪点子最多，按 Hot 看。',
    },
    {
        name: 'Hackaday',
        href: 'https://hackaday.com/',
        note: '编辑挑过、值得写一笔的项目。作者自己的工程页在 Hackaday.io。',
        extra: { name: 'Hackaday.io', href: 'https://hackaday.io/projects' },
    },
    {
        name: '小智仓库',
        href: 'https://github.com/78/xiaozhi-esp32',
        note: '中文语音项目的发版和适配板都在这里。',
        extra: { name: 'xiaozhi.me', href: 'https://xiaozhi.me/' },
    },
    {
        name: '乐鑫论坛',
        href: 'https://www.esp32.com/',
        note: '官方论坛，偏芯片和驱动，成品比上面几处少。',
    },
];

export const esp32Ongoing = [
    { name: 'ESPHome', href: 'https://esphome.io/', note: '接入 Home Assistant' },
    { name: 'Meshtastic', href: 'https://meshtastic.org/', note: 'LoRa 对讲' },
    { name: 'WLED', href: 'https://kno.wled.ge/', note: '灯效' },
];

export const esp32Projects = [
    {
        title: '小智 AI',
        board: '立创·实战派 ESP32-S3',
        summary: '刷上官方固件就能语音对话，这块板已经在适配列表里。录音会发到云端模型，上课前先看服务把声音发到哪里、要不要付费。',
        links: [
            { name: '仓库', href: 'https://github.com/78/xiaozhi-esp32' },
            { name: '网站', href: 'https://xiaozhi.me/' },
        ],
    },
    {
        title: '立创实战派上的 Muse',
        board: '同一块立创·实战派',
        summary: '有人把 Meta 的 Muse 设备 SDK 接到这块板上，加了豆包朗读、天气和空气质量。上游只支持 Muse 自己的板，这是社区移植。',
        links: [
            { name: '移植', href: 'https://github.com/wangwh202412/muse-gadget-lichuang' },
            { name: '上游', href: 'https://github.com/facebookincubator/muse-gadget-sdk' },
        ],
    },
    {
        title: '76 元多功能手表',
        board: 'ESP32-S3，1.69 寸 240×280 屏',
        summary: '能看图、放 MP3、播 MJPEG。作者按做 5 套均摊，写的是一套大约 76 元。开源页上有原理图。',
        links: [
            { name: '立创开源', href: 'https://oshwhub.com/coconet/smart-watch-multi-function-termi' },
        ],
    },
    {
        title: 'Rouse 床头钟',
        board: '3.5 寸触摸屏',
        summary: '现成屏加打印壳和一条贪睡杆。夜里变暗红，早上像日出一样慢慢亮，还能听网络电台、看天气和自己的照片。固件覆盖 Freenove、廉价黄屏和微雪 3.5 寸屏。',
        links: [
            { name: 'Hackaday.io', href: 'https://hackaday.io/project/207295-rouse-an-esp32-alarm-clock-with-radio-and-weather' },
        ],
    },
    {
        title: 'S3-Amysynth 口袋鼓机',
        board: 'ESP32-S3-N16R8',
        summary: '芯片上实时合成鼓、步进音序和琶音，还能当成 USB 声卡接到电脑。',
        links: [
            { name: '仓库', href: 'https://github.com/rt-rtos/S3-Amysynth' },
        ],
    },
    {
        title: 'ASTRO 会做表情的机器人头',
        board: 'ESP32-S3，外加 13 个舵机',
        summary: '点头、摇头、眨眼跟着说话走。作者说整套不到 50 美元；脸的机械来自 2013 年的 FRITZ。语音在电脑上跑，不在板子上。舵机要单独供电。没有零件也可以先开网页模拟器。',
        links: [
            { name: '制作说明', href: 'https://www.instructables.com/Animatronic-AI-Robot-Head-That-Talks-and-Makes-Fac/' },
            { name: '仓库', href: 'https://github.com/chiragbadhe/ASTRO' },
        ],
    },
    {
        title: 'ESP32-OS 小桌面',
        board: '微雪 ESP32-P4 5 寸触摸板',
        summary: '浏览器、PDF、音乐和文件管理。作者记录 Doom 大约 55 帧、Quake 大约 27 帧。P4 自己没有 Wi-Fi，网从板上的 C6 出去。Chrome 里可以刷机。',
        links: [
            { name: '工程页', href: 'https://hackaday.io/project/207491-esp32-os' },
            { name: '仓库', href: 'https://github.com/TheUnkn0wnC0DE/ESP32-OS' },
        ],
    },
    {
        title: '七块板组成的小国家',
        board: '7 块 ESP32-S3',
        summary: '六块板各养一批很小的神经网络「市民」，第七块收广播、计票、每晚出一份小报。作者量过整套大约 6.4 瓦。这是个实验，不是能买的套件。',
        links: [
            { name: 'r/esp32', href: 'https://www.reddit.com/r/esp32/comments/1y6q2nm/' },
        ],
    },
];
