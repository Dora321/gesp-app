export const arduinoExitChecks = {
    '/hardware/arduino/1': [
        {
            id: "arduino-1-1",
            prompt: "这段 Blink 循环里，每轮灯会亮多久、灭多久？",
            code: `void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(2000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(200);
}`,
            options: [
                "亮 0.2 秒，灭 2 秒",
                "亮 2 秒，灭 0.2 秒",
                "亮 2 秒，灭 2 秒",
                "亮 2000 秒，灭 200 秒",
            ],
            answer: 1,
            explanation: "HIGH 后的 2000 毫秒是亮的时间，LOW 后的 200 毫秒是灭的时间。两个等待各管自己的状态，数字单位是毫秒。",
            source: { file: "public/courseware/arduino/第01课_看懂Blink.html", hint: "③ 读：老师指一行，你说它干什么" },
        },
        {
            id: "arduino-1-2",
            prompt: "只把 Blink 的 // 后面的英文换成中文，重新上传后灯会怎样？",
            options: [
                "灯会变慢，因为中文字更多",
                "灯会常亮，因为注释里写了「亮」",
                "上传会失败，因为注释只能用英文",
                "闪烁节奏和原来一样",
            ],
            answer: 3,
            explanation: "// 后面是写给人看的注释。板子既不会执行注释，也不会因为注释变长而多等一会儿。中文可以写在注释里。",
            source: { file: "public/courseware/arduino/第01课_看懂Blink.html", hint: "37 行里，板子只看 9 行" },
        },
    ],
    '/hardware/arduino/2': [
        {
            id: "arduino-2-1",
            prompt: "复制短闪时，漏了第一次灭灯后的 delay。只看下面这段，肉眼会看到什么？",
            code: `digitalWrite(LED_BUILTIN, HIGH);
delay(200);
digitalWrite(LED_BUILTIN, LOW);
digitalWrite(LED_BUILTIN, HIGH);
delay(200);
digitalWrite(LED_BUILTIN, LOW);
delay(600);`,
            options: [
                "前两次亮几乎连成一次较长的亮光",
                "两次亮之间仍然能看到 0.2 秒的黑暗",
                "第二次亮灯指令会被跳过",
                "验证会报错，因为每条 LOW 后都必须有 delay",
            ],
            answer: 0,
            explanation: "第一次 LOW 执行后，程序马上又执行 HIGH，灭得太短，肉眼看不见。两次亮灯指令都照常执行，少写等待不会引起语法错误。",
            source: { file: "public/courseware/arduino/第02课_SOS灯语.html", hint: "如果漏了一个 delay，会怎样？" },
        },
        {
            id: "arduino-2-2",
            prompt: "IDE 提示第 15 行的 digitalWrite 前缺少分号，第 15 行本身写对了。接下来该先做什么？",
            options: [
                "在第 15 行末尾再加一个分号",
                "把第 15 行删掉再上传",
                "看第 14 行的语句末尾有没有分号",
                "从底部最后一条红字开始，按顺序改每一条",
            ],
            answer: 2,
            explanation: "电脑可能读到下一句才发现上一句没结束。先查报错行和它的上一行，第 15 行已经写对，删掉或加分号都修不到原因。",
            source: { file: "public/courseware/arduino/第02课_SOS灯语.html", hint: "红字怎么读：先找行号，再读第一句英文" },
        },
    ],
    '/hardware/arduino/3': [
        {
            id: "arduino-3-1",
            prompt: "把「红灯亮、等 3 秒、红灯灭」三行全部移进 setup，绿灯和黄灯的代码还在 loop。开机后会怎样？",
            options: [
                "红灯每轮都亮，因为它排在最前面",
                "只有红灯反复亮，绿灯和黄灯被跳过",
                "红灯只在开机时亮一次，之后绿灯和黄灯轮流亮",
                "红灯在第一轮之后才亮一次",
            ],
            answer: 2,
            explanation: "开机先执行 setup 一次，然后反复执行 loop。移进去的红灯动作先做且只做一次，留在 loop 的绿灯和黄灯会一直轮流。",
            source: { file: "public/courseware/arduino/第03课_交通灯.html", hint: "把红灯的 3 行搬进 setup，会怎样？" },
        },
        {
            id: "arduino-3-2",
            prompt: "交通灯的黄灯线和绿灯线插反了，代码仍然让 8 号脚在绿灯阶段输出 HIGH。这时实际亮的是哪一盏？",
            options: [
                "黄灯",
                "绿灯",
                "红灯",
                "三盏都不亮",
            ],
            answer: 0,
            explanation: "绿灯阶段向 8 号脚输出，但插到 8 号脚的是黄灯线。程序不会按变量的名字辨认颜色，红灯线也没有被换动。",
            source: { file: "public/courseware/arduino/第03课_交通灯.html", hint: "Y 和 G 两根线插反了，会怎样？" },
        },
    ],
    '/hardware/arduino/4': [
        {
            id: "arduino-4-1",
            prompt: "把计数盒子搬到 loop 的开头后，串口前三行依次是什么？",
            code: `void loop() {
  int count = 0;
  count++;
  Serial.println(count);
  delay(1000);
}`,
            options: [
                "0、1、2",
                "0、0、0",
                "1、2、3",
                "1、1、1",
            ],
            answer: 3,
            explanation: "每轮都会把 count 初始化为 0，count++ 后才打印，所以每一行都是 1。想让它接着数，就要把保存计数的盒子放在 loop 外。",
            source: { file: "public/courseware/arduino/第04课_串口计数器.html", hint: "只挪了一行，为什么永远是 1？" },
        },
        {
            id: "arduino-4-2",
            prompt: "程序用 Serial.begin(9600)，串口监视器选了 115200。数字显示异常时，该先改哪一项？",
            options: [
                "把所有 println 改成 print",
                "把监视器的波特率选为 9600",
                "把两次打印间隔改成 9600 毫秒",
                "把 count 的初值改成 9600",
            ],
            answer: 1,
            explanation: "板子和监视器要用同样的串口速度。print 和 println 的区别是是否换行，等待间隔和计数初值也不会改变串口速度。",
            source: { file: "public/courseware/arduino/第04课_串口计数器.html", hint: "让板子说话：串口两句照抄" },
        },
    ],
    '/hardware/arduino/5': [
        {
            id: "arduino-5-1",
            prompt: "按键模块使用上拉接法。按住按键时，下面的程序会让红灯怎样？",
            code: `if (digitalRead(BTN) == LOW) {
  digitalWrite(RED, HIGH);
} else {
  digitalWrite(RED, LOW);
}`,
            options: [
                "亮起，因为读到 LOW，会走 if",
                "熄灭，因为按下按钮时会读到 HIGH",
                "先亮再熄，因为 if 和 else 都会执行",
                "保持原样，因为 LOW 让整段程序跳过",
            ],
            answer: 0,
            explanation: "按下时信号被接到 G，读到 LOW。条件成立就执行 if 里的亮灯指令，这一轮不会再走 else。",
            source: { file: "public/courseware/arduino/第05课_按键开灯.html", hint: "③ 读：按下做哪几行？松开呢？" },
        },
        {
            id: "arduino-5-2",
            prompt: "用 PH2.0 端子线接本课的按键模块时，哪种接法正确？",
            options: [
                "G 接 GND、V 接 5V、S 接红灯用的 10 号",
                "G 接 5V、V 接 GND、S 接 2 号",
                "G 接 GND、V 接 5V、S 接 2 号",
                "G 接 2 号、V 接 5V、S 接 GND",
            ],
            answer: 2,
            explanation: "G 是地，V 是供电，S 才是按键信号。本课用 2 号读取按键，10 号留给红灯。接好前先拔 USB。",
            source: { file: "public/courseware/arduino/第05课_按键开灯.html", hint: "① 接线：按键模块插 2 号" },
        },
    ],
    '/hardware/arduino/6': [
        {
            id: "arduino-6-1",
            prompt: "一次按下已经让计数加了 1。程序接着执行到下面这行，按键稳定保持按下时会怎样？",
            code: "while (digitalRead(BTN) == LOW) { }",
            options: [
                "跳过这一行，立刻回到外层 loop 再加 1",
                "留在 while 里读取按键，松开后才往下走",
                "程序把按键读数写成 HIGH",
                "while 每读一次就把 count 清零",
            ],
            answer: 1,
            explanation: "按住时读到 LOW，条件一直成立。大括号里没有计数或写入指令，程序会反复检查按键，等松手读到 HIGH 才离开。",
            source: { file: "public/courseware/arduino/第06课_按键计数.html", hint: "拆开这一行：等松手" },
        },
        {
            id: "arduino-6-2",
            prompt: "删掉按下和松开后的两处 delay(20)，快速手按 20 次，为什么串口有时会显示超过 20？",
            options: [
                "计数到了 20 就会自动回到 0",
                "串口每换一行，计数就额外加 1",
                "每次去掉 20 毫秒，计数会固定多 20",
                "按键触点会短暂抖动，有些抖动会被误算成又按了一次",
            ],
            answer: 3,
            explanation: "触点在按下或松手时可能抖几毫秒，板子来得及看到这些变化。两个短等待是为了等抖动结束，计数和串口换行都不会凭空加数。",
            source: { file: "public/courseware/arduino/第06课_按键计数.html", hint: "④ 改：删掉两行 delay(20)，快速连按 20 下" },
        },
    ],
    '/hardware/arduino/7': [
        {
            id: "arduino-7-1",
            prompt: "每执行一次循环体就点亮对应的灯再熄灭。下面这段会依次点亮哪些引脚的灯？",
            code: `for (int pin = 5; pin <= 10; pin = pin + 2) {
  digitalWrite(pin, HIGH);
  delay(200);
  digitalWrite(pin, LOW);
}`,
            options: [
                "5、6、7",
                "6、8、10",
                "5、7、9",
                "5、7、9、11",
            ],
            answer: 2,
            explanation: "从 5 开始，每轮加 2，所以接下来是 7、9。下一次的 11 已经大于 10，不会进入循环体。",
            source: { file: "public/courseware/arduino/第07课_流水灯.html", hint: "④ 改：每次加 2，哪几个灯会亮？" },
        },
        {
            id: "arduino-7-2",
            prompt: "希望引脚 5 到 10 的灯都亮过一遍，条件却写成了 pin < 10。漏掉哪一号？",
            code: `for (int pin = 5; pin < 10; pin++) {
  digitalWrite(pin, HIGH);
  delay(200);
  digitalWrite(pin, LOW);
}`,
            options: [
                "10 号",
                "5 号",
                "9 号",
                "没有漏掉",
            ],
            answer: 0,
            explanation: "pin 从 5 起每次加 1，5 到 9 都小于 10。到了 10，严格小于的条件就不成立。要包含 10，写 pin <= 10。",
            source: { file: "public/courseware/arduino/第07课_流水灯.html", hint: "小于等于" },
        },
    ],
    '/hardware/arduino/8': [
        {
            id: "arduino-8-1",
            prompt: "本课的 yellow 函数还定义着。把 loop 中的 yellow(); 删掉后，下一轮会怎样？",
            code: `void loop() {
  red();
  green();
}`,
            options: [
                "黄灯仍然亮，因为函数留在文件里",
                "三盏灯都不亮，因为少一个调用就无法运行",
                "黄灯先亮，接下来才是红灯和绿灯",
                "只剩红灯和绿灯轮流亮，黄灯动作没有被调用",
            ],
            answer: 3,
            explanation: "函数定义只是写下要做的动作。删掉调用后，red() 和 green() 照常执行，程序不会自己去运行没被调用的 yellow。",
            source: { file: "public/courseware/arduino/第08课_交通灯重写.html", hint: "④ 改：删掉 yellow(); 积木还在下面，黄灯亮吗？" },
        },
        {
            id: "arduino-8-2",
            prompt: "想把绿灯从亮 3 秒改成亮 5 秒，同时保留 loop 的三行调用。应该改哪里？",
            options: [
                "把 red() 里的 delay 改成 5000",
                "把 green() 函数里的 delay 改成 5000",
                "把调用写成 green(5000);，保留无参数的定义",
                "把 yellow() 里的 delay 改成 5000",
            ],
            answer: 1,
            explanation: "绿灯亮多久由 green 函数里的等待时间决定。另两个函数各管自己的灯，而本课的 green() 没有可传入的参数。",
            source: { file: "public/courseware/arduino/第08课_交通灯重写.html", hint: "③ 读：red(); 一执行，程序跳到哪？" },
        },
    ],
    '/hardware/arduino/9': [
        {
            id: "arduino-9-1",
            prompt: "下面这个函数被调用时，tone 收到的音高与时长分别是多少？",
            code: `void note(int freq, int ms) {
  tone(BUZZ, freq, ms);
  delay(ms * 1.3);
}
void loop() {
  note(392, 600);
}`,
            options: [
                "392 赫兹，600 毫秒",
                "600 赫兹，392 毫秒",
                "392 赫兹，780 毫秒",
                "600 赫兹，600 毫秒",
            ],
            answer: 0,
            explanation: "参数按位置填，392 进 freq，600 进 ms。等待时间可以比发声时长长，delay 的计算不会把 tone 的时长改成 780 毫秒。",
            source: { file: "public/courseware/arduino/第09课_音乐盒.html", hint: "③ 读：note(392, 600) 一执行，盒子里是几？" },
        },
        {
            id: "arduino-9-2",
            prompt: "连写三条 tone 指令，中间没有等待。为什么不容易听清前两个音？",
            options: [
                "tone 会等每个音播完，三个音之间隔太久",
                "tone 只会接受程序里的第一条指令",
                "tone 发出指令就往下走，后面的音会顶掉前面的音",
                "音高必须从小到大排列才会依次播放",
            ],
            answer: 2,
            explanation: "tone 不会等这个音唱完才继续。加一个合适的 delay，就能给前一个音留出时间，顺序和能否听清与音高大小无关。",
            source: { file: "public/courseware/arduino/第09课_音乐盒.html", hint: "tone 发完指令就走：后一个音把前一个顶掉了" },
        },
    ],
    '/hardware/arduino/10': [
        {
            id: "arduino-10-1",
            prompt: "调光程序把 map 的最后两个数字交换了。旋钮读数 raw 为 1023 时，level 是多少？",
            code: `int level = map(raw, 0, 1023, 255, 0);
analogWrite(RED, level);`,
            options: [
                "255，灯最亮",
                "1023，保持原读数",
                "128，灯约半亮",
                "0，灯熄灭",
            ],
            answer: 3,
            explanation: "1023 是原范围的末端，会对应新范围的末端 0。输出方向已经反转，255 对应的是 raw 为 0 的那一端。",
            source: { file: "public/courseware/arduino/第10课_旋钮调亮度.html", hint: "④ 改：map 里 0 和 255 调换，会怎样？" },
        },
        {
            id: "arduino-10-2",
            prompt: "为什么本课把旋钮读到的 0～1023 先换算成 0～255？",
            options: [
                "为了让模拟读取变成只读 0 或 1",
                "因为 analogWrite 用 0～255 表示要设置的亮度",
                "因为串口监视器不能显示大于 255 的数",
                "因为灯越亮，旋钮的原始读数必须越小",
            ],
            answer: 1,
            explanation: "analogRead 读到的是旋钮的位置，analogWrite 需要的是 0～255 的亮度值。换算保留中间档位，串口可以照常显示原始读数。",
            source: { file: "public/courseware/arduino/第10课_旋钮调亮度.html", hint: "map：把 0～1023 换算成 0～255" },
        },
    ],
    '/hardware/arduino/11': [
        {
            id: "arduino-11-1",
            prompt: "本课用 PH2.0 三针端子线接光敏模块。现有旋钮仍插在 A0，光敏模块的 S 要接哪里？",
            options: [
                "接 A1，用它读光线",
                "接 A0，跟旋钮共用读数",
                "接 9 号，让光敏模块直接驱动黄灯",
                "接 GND，让读数随着亮度变化",
            ],
            answer: 0,
            explanation: "本课用 A1 读光敏模块的信号，用 A0 读旋钮。9 号控制黄灯，GND 是接地端，不能拿来代替 S 的输入引脚。",
            source: { file: "public/courseware/arduino/第11课_自动小夜灯.html", hint: "① 接线：光敏模块插 A1" },
        },
        {
            id: "arduino-11-2",
            prompt: "你量到「捂住时读数更大」。想让灯在捂住时亮，已经设好了两种读数之间的 limit。if 里该怎么比较？",
            options: [
                "light < limit",
                "light == limit",
                "light > limit",
                "只看 limit，不读 light",
            ],
            answer: 2,
            explanation: "捂住时读数在阈值的较大一侧，要用大于号。小于号会把方向写反，等于号只抓到刚好等于阈值的读数。",
            source: { file: "public/courseware/arduino/第11课_自动小夜灯.html", hint: "③ 读：limit 和 light，谁在变？" },
        },
    ],
    '/hardware/arduino/12': [
        {
            id: "arduino-12-1",
            prompt: "这行舵机代码做了什么？",
            code: "door.attach(6);",
            options: [
                "把舵机转到 6°",
                "让舵机等 6 秒",
                "把 door 对象和信号引脚 6 关联起来",
                "给舵机的 V 端设置成 6 伏",
            ],
            answer: 2,
            explanation: "attach 指定舵机信号脚，连一次就够。转角由 write 指定，接线本身决定供电，这行也没有等待。",
            source: { file: "public/courseware/arduino/第12课_舵机门.html", hint: "三行新代码，各干什么？" },
        },
        {
            id: "arduino-12-2",
            prompt: "舵机已经接好。要让 door 转到 90°，应写哪一行？",
            options: [
                "door.write(90);",
                "door.attach(90);",
                "Servo door(90);",
                "delay(90);",
            ],
            answer: 0,
            explanation: "write(90) 传入的是目标角度。attach 指定信号引脚，Servo door 创建对象，delay 只会等待。",
            source: { file: "public/courseware/arduino/第12课_舵机门.html", hint: "新句型 ②：对象.方法()——给 door 下命令" },
        },
    ],
    '/hardware/arduino/13': [
        {
            id: "arduino-13-1",
            prompt: "课件里的 readDistance() 在没收到回声时返回 999。按下面的判断，当读到 999 时红灯会怎样？",
            code: `if (cm < 20) {
  digitalWrite(RED, HIGH);
} else {
  digitalWrite(RED, LOW);
}`,
            options: [
                "亮，因为 999 代表测到物体",
                "亮，因为 999 大于 20",
                "程序跳过 if 和 else，保持原样",
                "灭，因为 999 不小于 20",
            ],
            answer: 3,
            explanation: "本课只有 cm 小于 20 才点亮红灯。999 会走 else。若把缺失的回声当成 0，反而会被误判成有物体靠得很近。",
            source: { file: "public/courseware/arduino/第13课_测距报警.html", hint: "③ 读：cm 里装的是什么？999 会怎样？" },
        },
        {
            id: "arduino-13-2",
            prompt: "readDistance() 做了什么来算出距离？",
            options: [
                "测量 Trig 发出的 10 微秒本身",
                "发出超声波，等回声，再按时间换算成厘米",
                "只看有没有回声，有回声就返回 20",
                "把串口的波特率换算成厘米",
            ],
            answer: 1,
            explanation: "Trig 的短脉冲负责触发，测距用的是回声对应的时间。课件把微秒数除以 58 换成厘米，串口只负责显示结果。",
            source: { file: "public/courseware/arduino/第13课_测距报警.html", hint: "readDistance() 在里面干了什么？叫一声，等回声" },
        },
    ],
    '/hardware/arduino/14': [
        {
            id: "arduino-14-1",
            prompt: "验证时提示 expected ';' before 'digitalWrite'。下面要怎么修？",
            code: `digitalWrite(RED, HIGH);
delay(3000)
digitalWrite(RED, LOW);`,
            options: [
                "在 delay(3000) 后补上英文分号",
                "把最后一行的分号删掉",
                "把 delay 的数字改成 300",
                "把最后一行的 LOW 改成 HIGH",
            ],
            answer: 0,
            explanation: "delay 这一句还没结束，电脑读到下一行才发现缺了分号。后面那行格式正确，改时间或亮灭都不能补齐前一句。",
            source: { file: "public/courseware/arduino/第14课_找茬课.html", hint: "讲评 找茬 1：红字说第 14 行，错在第 13 行" },
        },
        {
            id: "arduino-14-2",
            prompt: "按键计数能上传，按了 6 下却没有任何串口输出。已经记下预期和实际现象后，按课件该怎么接着找？",
            options: [
                "先把每处 delay 都改短，再一起测试",
                "看到能上传就把问题记为已经修好",
                "在可疑位置用 Serial.println 查看读数，一次只改一处再试",
                "先改按键引脚、波特率和变量初值，看看哪一项有效",
            ],
            answer: 2,
            explanation: "能上传只说明通过了验证。逐段打印有助于找到信号在哪一段消失。一次改多处，即使修好，也很难知道原来错在哪里。",
            source: { file: "public/courseware/arduino/第14课_找茬课.html", hint: "修「不听话」：四步" },
        },
    ],
    '/hardware/arduino/15': [
        {
            id: "arduino-15-1",
            prompt: "盖子关上后，程序为什么还要等 1 秒才重新测距？",
            options: [
                "让舵机在开盖时多等一秒",
                "给手离开的时间，避免刚关上又马上被触发",
                "把开盖的距离条件从 20 改成 21 厘米",
                "用这一秒反复发送开盖指令",
            ],
            answer: 1,
            explanation: "这一秒发生在关盖之后，是冷却时间。手还在附近时，立刻测距可能再次触发开盖。它不改变开盖时的等待或距离条件。",
            source: { file: "public/courseware/arduino/第15课_智能垃圾桶_上.html", hint: "写代码之前，先画一圈流程" },
        },
        {
            id: "arduino-15-2",
            prompt: "舵机和超声波已经接上，但完整垃圾桶还没开始联调。课件的「分开测」怎么做？",
            options: [
                "只看串口读数，有数字就算舵机和超声波都过关",
                "先上传整套程序，再同时更改两种元件的接线",
                "只让盖子转一次，超声波等全部装好再试",
                "先单独测试舵机开合，再单独看超声波读数，最后组合",
            ],
            answer: 3,
            explanation: "舵机能开合，只证明执行端能动。超声波有合理读数，只证明测距能用。分别确认，合起来出问题时才知道从哪里查。",
            source: { file: "public/courseware/arduino/第15课_智能垃圾桶_上.html", hint: "③ 分开测：先各管各的，再合起来" },
        },
    ],
    '/hardware/arduino/16': [
        {
            id: "arduino-16-1",
            prompt: "按最终验收要求，下面哪种观察说明垃圾桶还有问题？",
            options: [
                "手伸到 20 厘米内，盖子打开",
                "开盖后约 3 秒，盖子自动关上",
                "人在 30 厘米外走过，盖子也打开了",
                "连试 10 次，次次都正常",
            ],
            answer: 2,
            explanation: "30 厘米外经过时，盖子应保持关闭。手靠近能开、3 秒后能关、多次运行稳定，都是课件列出的通过表现。",
            source: { file: "public/courseware/arduino/第16课_智能垃圾桶_下.html", hint: "先测一遍：你们的垃圾桶过得了这 5 关吗？" },
        },
        {
            id: "arduino-16-2",
            prompt: "盖子开着，since 里存着上次发现人那一刻的 millis() 读数：1200。现在 millis() 返回 4200，且这轮没发现人。下面的条件成立吗？",
            code: "millis() - since >= 3000",
            options: [
                "成立，因为已经过去 3000 毫秒",
                "不成立，因为要超过 3000 毫秒才关盖",
                "不成立，因为 millis() 必须正好返回 3000",
                "成立，因为上次发现人时 since 比 3000 小",
            ],
            answer: 0,
            explanation: "4200 减 1200 等于 3000。>= 包含相等，所以现在就到时间了。比较的是经过的时间，单看当前时刻或 since 都不能得出结果。",
            source: { file: "public/courseware/arduino/第16课_智能垃圾桶_下.html", hint: "★★★ 新思路：看表，而不是干等" },
        },
    ],
};
