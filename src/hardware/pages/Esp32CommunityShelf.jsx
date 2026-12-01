import { Compass } from 'lucide-react';
import {
    ESP32_COMMUNITY_AS_OF,
    esp32Communities,
    esp32Ongoing,
    esp32Projects,
} from '../esp32Community';

function OutLink({ href, children }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-amber-800 underline decoration-amber-800/40 underline-offset-2 hover:text-amber-950">
            {children}
        </a>
    );
}

export default function Esp32CommunityShelf() {
    return (
        <section className="mt-6 rounded-2xl border border-stone-300 bg-[#fffdf8] p-6" aria-labelledby="esp32-watch-title" data-esp32-watch>
            <h2 id="esp32-watch-title" className="flex items-center gap-2 text-lg font-bold">
                <Compass size={20} aria-hidden="true" />去看别人正在做的 ESP32
            </h2>
            <p className="mt-2 text-sm leading-7 text-stone-600">
                课内按上面的目录做。想找新点子，先去这些社区，再打开下面几个最近的成品。整理于 {ESP32_COMMUNITY_AS_OF}。固件认具体板型：1.75 寸圆屏、2.06 寸圆屏、3.5 寸方屏和 ESP32-P4 的 5 寸屏不是同一套固件，刷之前对型号。
            </p>

            <h3 className="mt-5 text-base font-bold">去哪看热门</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {esp32Communities.map((place) => (
                    <li key={place.href} className="rounded-xl border border-stone-200 bg-white px-4 py-3">
                        <OutLink href={place.href}>{place.name}</OutLink>
                        {place.extra && <>
                            <span className="text-stone-400"> · </span>
                            <OutLink href={place.extra.href}>{place.extra.name}</OutLink>
                        </>}
                        <p className="mt-1 text-sm leading-6 text-stone-600">{place.note}</p>
                    </li>
                ))}
            </ul>
            <p className="mt-3 text-sm leading-7 text-stone-600">
                长期还有新作品，只是不一定每天上热门：
                {esp32Ongoing.map((item, index) => (
                    <span key={item.href}>
                        {index > 0 && '、'}
                        <OutLink href={item.href}>{item.name}</OutLink>
                        （{item.note}）
                    </span>
                ))}
                。
            </p>

            <h3 className="mt-6 text-base font-bold">最近能打开看的成品</h3>
            <ul className="mt-3 divide-y divide-stone-200 border-t border-stone-200">
                {esp32Projects.map((project) => (
                    <li key={project.title} className="py-4">
                        <p className="font-bold">{project.title}</p>
                        <p className="mt-1 text-xs font-bold text-stone-500">{project.board}</p>
                        <p className="mt-1 text-sm leading-6 text-stone-600">{project.summary}</p>
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            {project.links.map((link) => (
                                <OutLink key={link.href} href={link.href}>{link.name}</OutLink>
                            ))}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
