export const esp32ExitChecks = {
    '/hardware/esp32/1': [
        {
            id: "esp32-1-1",
            prompt: "在本课板子上，下面哪一行把板载 LED 的 GPIO2 设置为输出？",
            options: [
                "led = Pin(4, Pin.OUT)",
                "led = Pin(2, Pin.IN)",
                "led = Pin(2, Pin.OUT)",
                "led.value(1)",
            ],
            answer: 2,
            explanation: "2 是板载 LED 对应的引脚号，OUT 表示往外发信号。4 是另一个引脚，IN 表示输入。value(1) 用来点亮已经设好的 LED。",
            source: { file: "public/courseware/innovation/第01课_LED亮了.html", hint: "3 行核心代码，逐行读" },
        },
        {
            id: "esp32-1-2",
            prompt: "灯原本可以亮。只把 Pin(2, Pin.OUT) 改成 Pin(4, Pin.OUT)，板载灯就不亮了。课件给出的原因是什么？",
            options: [
                "板载 LED 连在 GPIO2，代码现在把信号送到 GPIO4",
                "GPIO4 只能接受数字 0",
                "Pin.OUT 在改动后变成了输入",
                "只改数字就会造成语法错误",
            ],
            answer: 0,
            explanation: "代码仍然设的是输出，数字仍然是合法的写法。信号去了 GPIO4，但本课的板载灯接在 GPIO2，所以灯没收到点亮信号。",
            source: { file: "public/courseware/innovation/第01课_LED亮了.html", hint: "为什么改成 Pin(4) 就不亮了？" },
        },
    ],
    '/hardware/esp32/2': [
        {
            id: "esp32-2-1",
            prompt: "while True: 下一行的 led.value(1) 顶格写了，如下所示。运行时会发生什么？",
            code: `while True:
led.value(1)`,
            options: [
                "灯只亮一次，然后结束",
                "灯不停地闪，和缩进无关",
                "灯不亮，但程序仍然在正常等待",
                "出现 IndentationError，因为循环体缺少缩进",
            ],
            answer: 3,
            explanation: "while 下一行需要缩进，表示那一行属于循环。这里没有合法的循环体，Python 会报缩进错误，灯的指令还没开始执行。",
            source: { file: "public/courseware/innovation/第02课_闪烁密码.html", hint: "缩进决定了代码在不在循环里" },
        },
        {
            id: "esp32-2-2",
            prompt: "AI 写出的灯一直以相同的节奏闪，但你要的是 SOS。补哪项信息最能让它按本课要求改对？",
            options: [
                "只说「一定要让灯闪」",
                "写清短闪、长闪和中间停顿各持续多少秒",
                "把原来的语言改成「随便哪一种」",
                "删掉原来的效果描述，只写 LED 接在哪个脚",
            ],
            answer: 1,
            explanation: "SOS 要的是一组具体的长短和间隔。只说闪、只给引脚或更换语言都没有告诉 AI 应该用什么节奏。",
            source: { file: "public/courseware/innovation/第02课_闪烁密码.html", hint: "怎么办：把节奏变成数字" },
        },
    ],
    '/hardware/esp32/3': [
        {
            id: "esp32-3-1",
            prompt: "本课的上拉按键在按住时读到 0。下面的程序会给 LED 发什么指令？",
            code: `if btn.value() == 0:
    led.value(1)
else:
    led.value(0)`,
            options: [
                "发 1，灯亮",
                "发 0，因为按钮的 0 会直接送给灯",
                "先发 1 再发 0，因为两个分支都会执行",
                "不发指令，因为 0 不能参与比较",
            ],
            answer: 0,
            explanation: "btn.value() 读到 0，比较成立，只运行 if 里的 led.value(1)。按钮的读数用来选分支，实际发给 LED 的值由分支里的代码决定。",
            source: { file: "public/courseware/innovation/第03课_谁按了按钮.html", hint: "改对之后的完整代码" },
        },
        {
            id: "esp32-3-2",
            prompt: "AI 以为按下上拉按键会读到 1，给出的灯光效果刚好反了。下一次提问应该明确补上什么？",
            options: [
                "灯亮时必须按住不超过一秒",
                "把两个等号换成一个等号",
                "这个上拉按键按下读 0，松开读 1",
                "只说「效果反了」，不描述按钮的读数",
            ],
            answer: 2,
            explanation: "明确说明硬件的实际读数，AI 才能把判断方向改对。单独改时长或说效果反了交代不清原因，一个等号也不能用来比较是否相等。",
            source: { file: "public/courseware/innovation/第03课_谁按了按钮.html", hint: "上拉陷阱：按下是 0，松开是 1" },
        },
    ],
    '/hardware/esp32/4': [
        {
            id: "esp32-4-1",
            prompt: "库已上传、接线无误。代码运行没报错，屏幕也没显示刚准备好的 Hello。缺的是哪条指令？",
            code: `oled.fill(0)
oled.text('Hello', 0, 0)`,
            options: [
                "再执行一次 oled.fill(0)",
                "加上 oled.show()",
                "再执行一次 import ssd1306",
                "把坐标写成 (0, 0) 就够了",
            ],
            answer: 1,
            explanation: "oled.text 把字准备好，oled.show() 才把内容送到屏幕。fill(0) 会清内容，重复导入或使用左上角坐标都不能代替 show。",
            source: { file: "public/courseware/innovation/第04课_小屏幕说话了.html", hint: "四个新东西，逐行读" },
        },
        {
            id: "esp32-4-2",
            prompt: "运行到 import ssd1306 时就出现 ImportError。按课件该先怎么排查？",
            options: [
                "交换 SCL 和 SDA",
                "先在末尾加一行 oled.show()",
                "把 Hello 移到屏幕中央",
                "检查 ssd1306.py 有没有上传到 ESP32",
            ],
            answer: 3,
            explanation: "这一步是在板子上找库文件。线接反可能出现 ENODEV，show 和文字坐标则在导入成功之后才影响显示。",
            source: { file: "public/courseware/innovation/第04课_小屏幕说话了.html", hint: "三个高频错，自己先查" },
        },
    ],
    '/hardware/esp32/5': [
        {
            id: "esp32-5-1",
            prompt: "程序能跑，也没有红字，但按下按钮灯灭、松开才亮，和目标相反。课件把这个问题归在哪一类？",
            options: [
                "语法错，因为写反就表示少了冒号",
                "运行错，因为运行后的效果不对",
                "逻辑错，因为合法的指令得出了错误效果",
                "没有错，因为程序已经跑起来了",
            ],
            answer: 2,
            explanation: "语法错会破坏代码格式，运行错会在运行时报告问题。这里代码照写好的条件执行，只是条件和目标反了，单看有没有红字发现不了。",
            source: { file: "public/courseware/innovation/第05课_AI错了.html", hint: "三种猎物，三种抓法" },
        },
        {
            id: "esp32-5-2",
            prompt: "红字末尾附近出现了 line 10 和 SyntaxError。课件建议先看哪里？",
            options: [
                "第 10 行附近，连同上一行一起检查",
                "只看第 1 行，忽略报错位置",
                "只看最后一行源代码，不管 line 10",
                "把第 10 行整行删掉再尝试",
            ],
            answer: 0,
            explanation: "line 10 给出发现问题的位置，SyntaxError 提示格式有问题。真正的错误可能在上一行，例如漏写符号。先检查附近，避免乱删正确代码。",
            source: { file: "public/courseware/innovation/第05课_AI错了.html", hint: "红字只看最后两行" },
        },
    ],
    '/hardware/esp32/6': [
        {
            id: "esp32-6-1",
            prompt: "提问里已有「MicroPython、ESP32、LED 接 GPIO2、闪出自己的暗号」。哪一句补上了课件说的第五要素？",
            options: [
                "「我用的是 ESP32」",
                "「我希望 LED 闪起来」",
                "「LED 接在 GPIO2」",
                "「只能用 while 和 time.sleep，注释用中文」",
            ],
            answer: 3,
            explanation: "第五要素是约束，要写清允许的工具或要求的写法。其他选项分别在重复硬件、效果和接线。",
            source: { file: "public/courseware/innovation/第06课_好问题vs坏问题.html", hint: "提问五要素" },
        },
        {
            id: "esp32-6-2",
            prompt: "AI 给了暗号灯代码。按课件，点上传前要做哪三项检查？",
            options: [
                "查板子型号、电脑型号和 USB 口颜色",
                "对照实际引脚、检查有无超纲写法、逐行核对暗号效果",
                "只看按钮能不能点、编译有没有红字、文件名够不够短",
                "只数循环、注释和空行的数量",
            ],
            answer: 1,
            explanation: "先对齐代码和硬件，再找没学过或违反约束的写法，最后顺着程序核对节奏。这三项都需要自己看，代码短或没有红字不能代替它们。",
            source: { file: "public/courseware/innovation/第06课_好问题vs坏问题.html", hint: "验收三查：上传前 30 秒" },
        },
    ],
    '/hardware/esp32/7': [
        {
            id: "esp32-7-1",
            prompt: "DHT11 温湿度模块用 PH2.0 三针线连接。哪种接法符合本课？",
            options: [
                "S 接 GPIO14，V 接 3V3，G 接 GND",
                "S 接 GPIO2，V 接 3V3，G 接 GND",
                "S 接 GPIO14，V 接 GND，G 接 3V3",
                "S 接 GPIO22，V 接 3V3，G 接 GND",
            ],
            answer: 0,
            explanation: "GPIO14 读取 DHT11 的信号，V 和 G 分别接 3V3 和 GND。GPIO2 留给报警灯，GPIO22 是 OLED 的 SCL。",
            source: { file: "public/courseware/innovation/第07课_温度播报员.html", hint: "接线速查卡（先拔 USB）" },
        },
        {
            id: "esp32-7-2",
            prompt: "温度刚好是 30°C，THRESHOLD 也等于 30。执行这段判断时，画面准备了什么文字，灯是什么状态？",
            code: `if temp >= THRESHOLD:
    oled.text("! ALARM !", 0, 50)
    led.value(1)
else:
    oled.text("Normal", 0, 50)
    led.value(0)`,
            options: [
                "准备 Normal，灯灭，因为必须超过 30 才报警",
                "准备 ! ALARM !，灯灭，因为刚好相等",
                "不准备新文字，灯保持原样",
                "准备 ! ALARM !，灯亮，因为 30 满足大于或等于",
            ],
            answer: 3,
            explanation: ">= 包含相等，所以条件成立，报警文字和点灯指令都在同一个分支里。Normal 和灭灯属于另一条分支。",
            source: { file: "public/courseware/innovation/第07课_温度播报员.html", hint: "完整代码 · 主循环" },
        },
    ],
    '/hardware/esp32/8': [
        {
            id: "esp32-8-1",
            prompt: "给本课的三针光敏模块接 PH2.0 端子线，哪组脚位正确？",
            options: [
                "S 接 GPIO2、V 接 3V3、G 接 GND",
                "S 接 GPIO34、V 接 GND、G 接 3V3",
                "S 接 GPIO34、V 接 3V3、G 接 GND",
                "S 接 GPIO34、V 和 G 都接 3V3",
            ],
            answer: 2,
            explanation: "S 把光线读数送到可读模拟值的 GPIO34。V 是 3V3 供电，G 要接 GND。GPIO2 是本课的 LED 信号脚。",
            source: { file: "public/courseware/innovation/第08课_光感小夜灯.html", hint: "接线速查卡（先拔 USB）" },
        },
        {
            id: "esp32-8-2",
            prompt: "光敏模块从很亮时读到 4000，变为遮住时读到 100。计算出的 brightness 怎么变化？",
            code: `brightness = (4095 - value) // 4
led.duty(brightness)`,
            options: [
                "从 23 升到 998，LED 变亮",
                "从 998 降到 23，LED 变暗",
                "从 4000 降到 100，LED 变暗",
                "两次都等于 1023，LED 一直最亮",
            ],
            answer: 0,
            explanation: "先用 4095 减读数，读数越小，差反而越大。// 4 将差值整除换算成灯的档位。两次结果分别是 23 和 998，所以遮住后更亮。",
            source: { file: "public/courseware/innovation/第08课_光感小夜灯.html", hint: "核心代码逐行翻译" },
        },
    ],
    '/hardware/esp32/9': [
        {
            id: "esp32-9-1",
            prompt: "初始灯带全灭。执行下面两行，会点亮哪颗灯、显示什么颜色？",
            code: `np[0] = (80, 0, 0)
np.write()`,
            options: [
                "第 1 颗，绿色",
                "第 1 颗，红色",
                "第 2 颗，红色",
                "没有灯亮，因为编号 0 不存在",
            ],
            answer: 1,
            explanation: "第 1 颗灯的编号是 0。颜色 (80, 0, 0) 打开的是红色，np.write() 会把准备好的颜色送给灯带。",
            source: { file: "public/courseware/innovation/第09课_彩虹灯带.html", hint: "点亮一颗" },
        },
        {
            id: "esp32-9-2",
            prompt: "灯带接线正确，程序循环给 10 颗灯填了颜色，运行无报错却全黑。按课件要补哪一行？",
            options: [
                "再次给 np[0] 填同样的颜色",
                "把循环改成从 1 开始",
                "只加 time.sleep(1)",
                "填完颜色后调用 np.write()",
            ],
            answer: 3,
            explanation: "给 np[i] 赋值只是在准备颜色。write() 才把颜色发给灯带，改编号、重复填写或只做等待都没有完成发送。",
            source: { file: "public/courseware/innovation/第09课_彩虹灯带.html", hint: "灯怎么一颗都不亮？" },
        },
    ],
    '/hardware/esp32/10': [
        {
            id: "esp32-10-1",
            prompt: "同学的抢答器需求只有「按下按钮灯亮」。哪一句把本课范例中的触发时机、动作和蜂鸣时长交代清楚？",
            options: [
                "「按下按钮的一瞬间，LED 点亮，蜂鸣器响约 0.2 秒」",
                "「按按钮时，灯和蜂鸣器要配合工作」",
                "「松手后 LED 点亮，蜂鸣器也要工作」",
                "「使用 ESP32 和 MicroPython 来写」",
            ],
            answer: 0,
            explanation: "课件要求说明什么时候、做什么、持续多久。正确的句子把按下瞬间、亮灯和约 0.2 秒的蜂鸣交代清楚。其他句子漏掉时长、改了触发时机或只讲工具。",
            source: { file: "public/courseware/innovation/第10课_需求文档大挑战.html", hint: "需求文档范例：一键抢答器" },
        },
        {
            id: "esp32-10-2",
            prompt: "抢答器已经处理完一次按下。等下一轮读到按钮松开时，按本课的完整程序会发生什么？",
            options: [
                "再次响 0.2 秒，然后退出",
                "LED 保持亮着，直到重新上传",
                "LED 熄灭，程序继续循环等待下一次按下",
                "LED 熄灭，while True 结束",
            ],
            answer: 2,
            explanation: "松手读到的值不等于 0，程序执行 else 让灯熄灭。蜂鸣已在按下的分支里结束，while True 还会重复检查按钮。",
            source: { file: "public/courseware/innovation/第10课_需求文档大挑战.html", hint: "松开复位 ＋ 一直循环" },
        },
    ],
    '/hardware/esp32/11': [
        {
            id: "esp32-11-1",
            prompt: "哪一句同时说清了谁、什么时候、遇到的麻烦和希望怎样？",
            options: [
                "「我想用 ESP32 做一个有用的小灯」",
                "「晚上楼道太黑，要想办法帮一帮」",
                "「我想让奶奶的生活更方便」",
                "「奶奶晚上下楼看不清台阶，希望下楼时能有灯照亮」",
            ],
            answer: 3,
            explanation: "这句说清了对象是奶奶，场景是晚上下楼，麻烦是看不清台阶，希望有灯照亮。只讲器材、愿望或笼统场景，都还有关键细节没说。",
            source: { file: "public/courseware/innovation/第11课_我的问题我的方案.html", hint: "问题定义四要素" },
        },
        {
            id: "esp32-11-2",
            prompt: "想做「有人经过就亮灯」，但本课工具箱没有能感知人经过的元件。怎样调整才符合可行性三问？",
            options: [
                "保留原想法，让 AI 自己猜要用什么传感器",
                "收窄为「天黑就亮灯」，用光敏模块感知亮暗",
                "先写方案和代码，做不出来再补感知段",
                "让 OLED 直接代替传感器，仍然判断人经过",
            ],
            answer: 1,
            explanation: "先确认手上的元件能感知需要的变化。光敏能测亮暗，OLED 用于显示。让 AI 猜或跳过感知都不能补上缺少的硬件。",
            source: { file: "public/courseware/innovation/第11课_我的问题我的方案.html", hint: "可行性三问" },
        },
    ],
    '/hardware/esp32/12': [
        {
            id: "esp32-12-1",
            prompt: "同学画了「光敏读到值 → 灯亮」。按本课范例，设计图中间要补什么？",
            options: [
                "再写一次光敏模块的名字",
                "把 LED 接脚写成一个更大的数字",
                "补上「如果读数低于阈值就亮，否则灭」",
                "再画一个始终亮着的 LED",
            ],
            answer: 2,
            explanation: "中间缺的是决策，要写清什么条件下亮、否则怎么办。元件名和引脚分别说明用什么、接哪里，重复写也不能产生这条判断规则。",
            source: { file: "public/courseware/innovation/第12课_系统设计.html", hint: "好设计 vs 坏设计" },
        },
        {
            id: "esp32-12-2",
            prompt: "做桌面温度警报器时，下列哪种职责分配符合课件的三段式？",
            options: [
                "DHT11 读温度 → 比较温度和阈值 → 蜂鸣器按结果响或停",
                "蜂鸣器读温度 → DHT11 判断 → 直接结束",
                "先让蜂鸣器响 → 再测温 → 不做判断",
                "DHT11 读温度 → 无论多少都响 → 把条件留空",
            ],
            answer: 0,
            explanation: "传感器负责感知，比较条件是决策，蜂鸣器负责执行。先响再测、跳过比较或让蜂鸣器读温度，都把职责或先后顺序搞错了。",
            source: { file: "public/courseware/innovation/第12课_系统设计.html", hint: "范例二：桌面温度警报器" },
        },
    ],
    '/hardware/esp32/13': [
        {
            id: "esp32-13-1",
            prompt: "光敏代码不报错，灯也还没接入控制。串口一直是 4095，遮住光敏也不变。按本课的示例，优先查什么？",
            options: [
                "把夜灯的亮灭条件反过来",
                "删除打印，直接进入完整联调",
                "先给 OLED 换个显示坐标",
                "看光敏初始化有没有写 light.atten(ADC.ATTN_11DB)",
            ],
            answer: 3,
            explanation: "课件的示例漏设光敏量程，读数卡在 4095。此时先查感知部分。后面的亮灭判断、OLED 坐标都不能让光敏读数恢复变化。",
            source: { file: "public/courseware/innovation/第13课_搭积木上_感知与显示.html", hint: "能跑，不等于正确" },
        },
        {
            id: "esp32-13-2",
            prompt: "温度组这节课要验证「感知＋显示」。怎么确认这两部分都正常？",
            options: [
                "代码能运行、不报错就通过",
                "打印或显示温度，给 DHT11 哈气，确认数值会变",
                "只看到固定数字就开始加报警条件",
                "先做完整外壳，等下节课再验证读数",
            ],
            answer: 1,
            explanation: "本课要看到真实读数，而且环境变了读数也应变化。没有红字或只有固定数字都不能说明测量有效，完成外壳也代替不了这一步。",
            source: { file: "public/courseware/innovation/第13课_搭积木上_感知与显示.html", hint: "验证感知：遮一遮光敏 / 哈口气到 DHT11，看数值变化。" },
        },
    ],
    '/hardware/esp32/14': [
        {
            id: "esp32-14-1",
            prompt: "联调时不亮灯。你已经单独确认光敏读数会变，现在该怎么检查决策段？",
            options: [
                "加一句打印，看该亮的时候是否进了亮灯分支",
                "先把光敏模块换掉，再改接线",
                "给 LED 加一段一直亮的代码，就认为决策没问题",
                "把三个部分一起改掉再看",
            ],
            answer: 0,
            explanation: "打印判断结果能区分「条件没成立」和「条件成立但灯不动」。单独点亮 LED 是检查执行段，换传感器或一起改会干扰已经验证过的部分。",
            source: { file: "public/courseware/innovation/第14课_搭积木下_决策与组装.html", hint: "联调排错三步法" },
        },
        {
            id: "esp32-14-2",
            prompt: "同一位置实测开灯时读到 3000，遮住时读到 500。按课件的方法，哪项适合用作第一轮试验？",
            options: [
                "直接照抄别组的 1000，不用再测",
                "选 3500，因为它比两次读数都大",
                "先设 1750，再遮住和放开验证亮灭",
                "把阈值设为 0，再把打印删掉",
            ],
            answer: 2,
            explanation: "1750 在两次实测读数中间，是课件示范的起点。遮住和放开再验证，可以判断需不需要继续调。别组的数据、超出实测范围的数字和删打印都不利于这次调试。",
            source: { file: "public/courseware/innovation/第14课_搭积木下_决策与组装.html", hint: "阈值怎么定？先打印，再定" },
        },
    ],
    '/hardware/esp32/15': [
        {
            id: "esp32-15-1",
            prompt: "按本课的「三句话模板」，30 秒电梯陈述应该依次讲什么？",
            options: [
                "元件型号、代码行数、花了多久",
                "组员名单、接线过程、请大家投票",
                "报错、接线、所有代码",
                "发现的问题、做的方案、邀请大家看演示",
            ],
            answer: 3,
            explanation: "开场先让人知道为什么做，再讲做了什么，最后请对方看它工作。零散细节、人员名单或整段代码不能替代这三句话。",
            source: { file: "public/courseware/innovation/第15课_讲好你的故事.html", hint: "三句话模板" },
        },
        {
            id: "esp32-15-2",
            prompt: "哪条反馈符合「两颗星一个愿望」？",
            options: [
                "「讲得好、作品棒、下次还加油」",
                "「开头说清了楼道的问题，遮光演示也看懂了。希望结尾再说一句阈值怎么定」",
                "「给你两颗星，我没有任何建议」",
                "「我有四条要改的地方，先从接线讲起」",
            ],
            answer: 1,
            explanation: "两颗星要指出两个具体优点，一个愿望要给一个能操作的建议。笼统称赞没说清哪里好，只打分或堆很多意见也不符合练习方法。",
            source: { file: "public/courseware/innovation/第15课_讲好你的故事.html", hint: "结对互讲：两颗星一个愿望" },
        },
    ],
    '/hardware/esp32/16': [
        {
            id: "esp32-16-1",
            prompt: "发布会上演示突然不工作。课件里的主持人建议按哪种顺序现场排查？",
            options: [
                "先改执行，再一起重接全部元件",
                "先测决策，再删掉所有感知代码",
                "先测感知，再测决策，最后测执行",
                "先重写路演稿，再检查是否有时间",
            ],
            answer: 2,
            explanation: "先确认读得到，再看条件能不能成立，最后看执行件是否能动。按这条顺序检查，才容易找出问题卡在哪一段。",
            source: { file: "public/courseware/innovation/第16课_科创发布会.html", hint: "作品路演" },
        },
        {
            id: "esp32-16-2",
            prompt: "按发布会的评委评分维度，哪两项合起来占总分的一半？",
            options: [
                "表达清晰和现场演示",
                "接线整齐和代码长度",
                "现场演示和观众投票",
                "元件数量和开发时间",
            ],
            answer: 0,
            explanation: "评分共有四项，每项 5 分。表达清晰和现场演示共 10 分。观众投票另有用途，元件数量、时间和代码行数也不单独计分。",
            source: { file: "public/courseware/innovation/第16课_科创发布会.html", hint: "评委评分维度" },
        },
    ],
};
