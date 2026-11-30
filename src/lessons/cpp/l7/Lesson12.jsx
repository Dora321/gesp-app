import React, { useState } from 'react';
import { AlertTriangle, GitFork, Table2, Trash2 } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '抽象接口与动态绑定', category: '区分静态类型与实际对象' },
    { id: 2, title: '虚表和虚指针', category: '沿调用路径找实现' },
    { id: 3, title: '通过基类指针销毁对象', category: '虚析构的条件与顺序' },
    { id: 4, title: '多重继承与菱形二义性', category: '对照消歧和共享基类' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

const callPaths = [
    { label: 'Widget* → Dial', pointer: 'p', staticType: 'Widget', actualType: 'Dial', draw: 'dial', kind: 'widget' },
    { label: 'Dial* → Dial', pointer: 'q', staticType: 'Dial', actualType: 'Dial', draw: 'dial', kind: 'dial' },
    { label: 'Widget* → Lamp', pointer: 'r', staticType: 'Widget', actualType: 'Lamp', draw: 'lamp', kind: 'widget' },
];

const buttonClass = 'rounded-lg border border-fuchsia-300 px-3 py-1.5 text-sm font-bold text-fuchsia-950 aria-pressed:bg-fuchsia-200';

function VirtualLab() {
    const [index, setIndex] = useState(0);
    const { pointer, staticType, actualType, draw, kind } = callPaths[index];

    return (
        <div className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50 p-5">
            <h3 className="text-lg font-black text-slate-950">追踪同名调用</h3>
            <div role="group" aria-label="指针类型与目标对象" className="mt-4 flex flex-wrap gap-2">
                {callPaths.map(({ label }, option) => (
                    <button key={label} type="button" className={buttonClass} aria-pressed={index === option} onClick={() => setIndex(option)}>{label}</button>
                ))}
            </div>
            <div aria-live="polite">
                <CompareTable headers={['调用式', '概念上的查找过程', '输出']} rows={[
                    [pointer + '->draw()', staticType + ' 中找到虚函数 draw → 对象的 vptr → ' + actualType + ' 虚表的 draw 槽 → ' + actualType + '::draw', draw],
                    [pointer + '->kind()', '按静态类型解析到 ' + staticType + '::kind', kind],
                ]} />
            </div>
        </div>
    );
}

function DiamondLab() {
    const [shared, setShared] = useState(false);
    const [ids, setIds] = useState({ camera: 0, radio: 0 });

    function chooseSharing(mode) {
        setShared(mode);
        setIds({ camera: 0, radio: 0 });
    }

    function writeId(path, value) {
        setIds((previous) => shared ? { camera: value, radio: value } : { ...previous, [path]: value });
    }

    return (
        <div className="mt-5 rounded-2xl border border-fuchsia-200 bg-fuchsia-50 p-5">
            <h3 className="text-lg font-black text-slate-950">沿两条继承路径读写 id</h3>
            <div role="group" aria-label="继承方式" className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={buttonClass} aria-pressed={!shared} onClick={() => chooseSharing(false)}>普通继承</button>
                <button type="button" className={buttonClass} aria-pressed={shared} onClick={() => chooseSharing(true)}>虚继承</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={buttonClass} onClick={() => writeId('camera', 7)}>从 Camera 写入 7</button>
                <button type="button" className={buttonClass} onClick={() => writeId('radio', 9)}>从 Radio 写入 9</button>
            </div>
            <div aria-live="polite">
                <CompareTable headers={['访问式', 'Device 子对象', '读取结果']} rows={[
                    ['station.Camera::id', shared ? '共享的 Device' : 'Camera 路径上的 Device', String(ids.camera)],
                    ['station.Radio::id', shared ? '共享的 Device' : 'Radio 路径上的 Device', String(ids.radio)],
                    ['station.id', shared ? '共享的 Device' : '两条路径各有一份', shared ? String(ids.camera) : '编译错误：有二义性'],
                ]} />
            </div>
        </div>
    );
}

export default function Lesson12() {
    return (
        <CppLessonShell
            lessonNumber={12}
            lessonTitle="虚函数表机制与多重继承辨析"
            lessonSubtitle="沿着虚表找函数，沿着继承路径找基类子对象"
            accent="fuchsia"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/11"
            nextPath="/lesson/7/13"
            prerequisites={['会用基类指针指向派生对象', '能辨析覆盖与同名隐藏', '了解构造和析构的执行顺序']}
            topSupport={<CppL7LessonSupport lessonId={12} />}
            bottomSupport={<CppL7LessonSupport lessonId={12} placement="bottom" />}
            hero={{
                title: '运行时调用哪个函数，取决于什么',
                description: '先比较同一个派生对象经不同静态类型调用的结果，再跟踪虚析构和菱形继承中的两条基类路径。',
            }}
            goals={['能用 vptr 和 vtable 解释虚调用', '能写纯虚接口和虚析构函数', '能用作用域限定符消歧并判断何时需要虚继承']}
            childrenBySection={{
                1: (
                    <>
                        <Callout icon={Table2} title="纯虚函数定义接口契约" tone="blue">
                            draw 末尾的 = 0 表示它是纯虚函数。Widget 因此是抽象类，可以声明 Widget* 或 Widget&，但不能直接创建 Widget 对象。Dial 和 Lamp 提供 draw 的覆盖后，就可以创建实例。override 会让编译器检查覆盖的签名，包括这里的 const。
                        </Callout>
                        <CodeBlock>{`#include <iostream>
using namespace std;

class Widget {
public:
    virtual void draw() const = 0;
    const char* kind() const { return "widget"; }
    virtual ~Widget() = default;
};

class Dial : public Widget {
public:
    void draw() const override { cout << "dial\\n"; }
    const char* kind() const { return "dial"; }
};

class Lamp : public Widget {
public:
    void draw() const override { cout << "lamp\\n"; }
};

int main() {
    Dial dial;
    Lamp lamp;
    Widget* p = &dial;
    Dial* q = &dial;
    Widget* r = &lamp;
    p->draw();
    cout << p->kind() << '\\n';
    q->draw();
    cout << q->kind() << '\\n';
    r->draw();
    cout << r->kind() << '\\n';
}`}</CodeBlock>
                    </>
                ),
                2: (
                    <>
                        <VirtualLab />
                        <Callout icon={Table2} title="vptr → vtable → 最终覆盖函数" tone="blue">
                            常见实现用对象中对应基类子对象的隐藏指针（vptr）找到虚表（vtable），再通过虚函数槽找到实际执行的函数。静态类型决定能访问哪些成员以及该调用是不是虚调用；完整对象的动态类型决定虚调用的最终覆盖。在多重继承下可能涉及多个基类子对象和虚表指针，C++ 标准规定调用语义，具体布局由实现决定。
                        </Callout>
                        <PredictCheck
                            className="mt-6"
                            prompt="对同一个 Dial 对象，Widget* p 与 Dial* q 各调用 draw() 和 kind()。哪些结果会变？"
                            options={['只有 draw()', '只有 kind()', '两者都会变', '两者都不会变']}
                            correctIndex={1}
                            explanation="draw 是虚函数，两次都找到 Dial::draw。kind 是非虚函数，p 调 Widget::kind，q 调 Dial::kind。"
                            misconception="同一个对象经过不同指针访问时，虚调用会保留动态类型，非虚调用还要查看指针的静态类型。"
                        />
                    </>
                ),
                3: (
                    <>
                        <CodeBlock>{`struct Task {
    virtual ~Task() { cout << "~Task\\n"; }
};

struct Download : Task {
    int* buffer = new int[16];
    ~Download() override {
        delete[] buffer;
        cout << "~Download\\n";
    }
};

// 在 main 中执行：
// Task* p = new Download;
// delete p;       // 依次打印 ~Download 和 ~Task`}</CodeBlock>
                        <Callout icon={Trash2} title="多态删除需要可访问的虚析构函数" tone="amber">
                            当通过 Task* 删除 new Download 创建的对象时，虚析构保证先执行 Download 的析构函数来释放缓冲区，然后自动销毁成员和基类子对象。如果改为非虚析构，这里的 delete 会产生未定义行为，程序的输出和资源状态都没有保证。
                        </Callout>
                        <MiniQuiz items={[
                            { question: 'Base 构造函数调用有基类实现的虚函数 f，创建 Derived 时会执行谁？', answer: '执行 Base 的实现。', reason: '构造和析构过程中，虚调用以当前正在构造或析构的类为准。基类构造时派生部分还未完成，基类析构时派生部分已经销毁。' },
                        ]} />
                    </>
                ),
                4: (
                    <>
                        <CodeBlock>{`struct Device { int id = 0; };
struct Camera : public Device {};
struct Radio : public Device {};
struct Station : public Camera, public Radio {};

Station station;
// station.id = 7;           // 二义性：Station 有两份 Device
station.Camera::id = 7;       // 选择 Camera → Device
station.Radio::id = 9;        // 选择 Radio → Device`}</CodeBlock>
                        <p className="mt-4 leading-7 text-slate-700">作用域限定符选择访问路径，两份 Device 仍各自存储 id。将 Camera 和 Radio 的声明都改成 <code className="font-mono">: virtual public Device</code> 后，每个 Station 中便共享一份 Device，此时两条路径访问的是同一个 id。</p>
                        <DiamondLab />
                        <Callout icon={GitFork} title="转换指针时要选定基类子对象" tone="blue">
                            Station* 转为 Camera* 和 Radio* 时分别指向各自子对象，转换可能调整地址。在普通菱形中，直接把 Station* 转成 Device* 有二义性，先转成 Camera* 或 Radio* 就能指定路径。若两条路径都虚继承同一个 Device，Station* 可以直接转成 Device*，转换会定位唯一的共享子对象。
                        </Callout>
                        <Callout icon={AlertTriangle} title="有同名覆盖时还要检查最终覆盖函数" tone="amber">
                            虚继承会让菱形共享基类子对象。若两个分支分别覆盖共享基类的同一个虚函数，最派生类还需给出自己的覆盖，才能确定唯一的最终实现。
                        </Callout>
                    </>
                ),
                5: (
                    <>
                        <StepList title="动手任务" steps={[
                            '给 Widget 加一个纯虚函数。先只在 Dial 中覆盖，观察继续创建 Lamp 会出现什么诊断。',
                            '运行虚析构示例，检查析构顺序。把非虚析构版本留作静态分析，指出经 Task* 删除时为何触发未定义行为。',
                            '在普通菱形中分别给两条路径的 id 赋值，然后改为虚继承，重新检查两个读取值和基类指针转换。',
                        ]} />
                        <TransferCheck
                            className="mt-6"
                            prompt="Station* 转为 Device* 时编译报错。分别在需要保留两个独立 id、需要全站共享一个 id 的情况下，怎样修改？"
                            hint="先数 Station 包含几份 Device，再决定选择一条路径还是让两条路径共享。"
                            answer="要保留两个 id，可先转成 Camera* 或 Radio* 再转成 Device*，或者用 station.Camera::id、station.Radio::id 分别访问。若整站只需一个 id，把 Camera 和 Radio 都改为虚继承 Device。这样 Station 有唯一的 Device 子对象，可以直接转换到 Device*，两条路径读写同一份 id。"
                        />
                        <MasteryCheck className="mt-6" items={[
                            '我能沿静态类型和虚表追踪调用，说明纯虚函数如何让类成为抽象类。',
                            '我能判断经基类指针删除派生对象所需的虚析构，并写出析构顺序。',
                            '我能数出菱形中的基类子对象，用作用域限定符消歧，并解释虚继承如何共享基类。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
