import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { projects, type Project } from '../../data/projects'
import { SectionHeading } from './AboutSection'
import RollingText from '../../components/motion/RollingText'

/** 为每个项目画一张代码级「结构示意缩略图」（不伪造运行截图） */
function ProjectDiagram({ index }: { index: number }) {
  const stroke = 'currentColor'
  return (
    <svg viewBox="0 0 320 180" className="block w-full text-fg" aria-hidden>
      <rect width="320" height="180" fill="var(--bg-2)" />
      {/* 网格点 */}
      {Array.from({ length: 14 }, (_, x) =>
        Array.from({ length: 8 }, (_, y) => (
          <circle key={`${x}-${y}`} cx={14 + x * 22} cy={14 + y * 21} r="0.8" fill={stroke} opacity="0.12" />
        )),
      )}
      {index % 3 === 0 ? (
        /* 管线示意：采集 → 处理 → 审核 → 产出 */
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect
                x={18 + i * 76}
                y={52}
                width={52}
                height={34}
                rx={4}
                fill="var(--bg)"
                stroke={i === 2 ? 'var(--oasis)' : stroke}
                strokeWidth={i === 2 ? 1.8 : 1.2}
              />
              {i < 3 && <path d={`M${74 + i * 76},69 H${90 + i * 76}`} stroke={stroke} strokeWidth="1.2" opacity="0.5" />}
            </g>
          ))}
          <path d="M24 128 H296" stroke={stroke} strokeOpacity="0.2" />
          {[38, 72, 106, 148, 180, 222, 264].map((bx, i) => (
            <rect key={bx} x={bx} y={128 - (14 + ((i * 19) % 34))} width={14} height={14 + ((i * 19) % 34)} fill={i === 3 ? 'var(--oasis)' : stroke} opacity={i === 3 ? 0.9 : 0.18} />
          ))}
        </g>
      ) : index % 3 === 1 ? (
        /* 系统看板示意：侧栏 + 指标块 + 列表 */
        <g>
          <rect x="20" y="22" width="280" height="136" rx="5" fill="var(--bg)" stroke={stroke} strokeOpacity="0.25" />
          <rect x="20" y="22" width="62" height="136" rx="5" fill="var(--bg-2)" stroke={stroke} strokeOpacity="0.2" />
          <rect x="32" y="38" width="38" height="6" rx="3" fill="var(--oasis)" />
          <rect x="32" y="54" width="30" height="5" rx="2.5" fill={stroke} opacity="0.2" />
          <rect x="32" y="68" width="34" height="5" rx="2.5" fill={stroke} opacity="0.2" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={98 + i * 64} y={40} width={52} height={28} rx="3" fill="var(--bg-2)" stroke={stroke} strokeOpacity="0.2" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="98" x2="292" y1={90 + i * 14} y2={90 + i * 14} stroke={stroke} strokeOpacity={i === 0 ? 0.4 : 0.18} strokeWidth="2" strokeDasharray="34 8 20 8" />
          ))}
        </g>
      ) : (
        /* 数据模型示意：散点 + 拟合 + 预测虚线 */
        <g>
          <path d="M30 144 H296 M36 24 V150" stroke={stroke} strokeOpacity="0.25" />
          <path d="M36 118 C90 112, 130 86, 182 72 S252 58, 292 42" fill="none" stroke="var(--oasis)" strokeWidth="2" />
          <path d="M210 64 C242 56, 268 40, 296 26" fill="none" stroke="var(--oasis)" strokeWidth="1.6" strokeDasharray="4 4" />
          {[[54, 122], [84, 114], [112, 96], [142, 92], [168, 76], [196, 74], [222, 58], [252, 52]].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="4" fill="var(--bg)" stroke={stroke} strokeWidth="1.8" />
          ))}
        </g>
      )}
    </svg>
  )
}

export default function ProjectsSection() {
  const [active, setActive] = useState<number | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { bounce: 0, duration: 0.3 })
  const sy = useSpring(my, { bounce: 0, duration: 0.3 })

  const onMouseMove = (e: React.MouseEvent) => {
    mx.set(Math.min(e.clientX + 26, window.innerWidth - 360))
    my.set(Math.max(84, e.clientY - 195))
  }

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label="精选项目"
      onMouseMove={onMouseMove}
      onMouseLeave={() => setActive(null)}
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="flex items-end justify-between gap-4">
        <SectionHeading en="01 · Selected work" zh="精选项目" />
        <Link to="/projects" className="mb-12 inline-flex shrink-0 items-center gap-1.5 text-sm text-muted hover:text-fg md:mb-14">
          <RollingText text="全部项目" />
          <ArrowUpRight aria-hidden size={15} />
        </Link>
      </div>

      <div className="border-b border-[color:var(--line)]">
        {projects.slice(0, 3).map((project: Project, index: number) => (
          <article key={project.slug} onMouseEnter={() => setActive(index)}>
            <Link
              to={`/projects/${project.slug}`}
              className="group grid items-baseline gap-3 rounded-sm py-7 transition-colors duration-150 hover:bg-[color:var(--bg-2)] md:grid-cols-12 md:gap-6 md:py-8"
            >
              <span className="font-mono2 text-xs text-muted md:col-span-2 md:pl-2">{project.period}</span>
              <div className="md:col-span-8">
                <h3 className="font-display text-2xl font-semibold leading-snug text-fg transition-colors duration-150 group-hover:text-oasis md:text-3xl">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{project.subtitle}</p>
                <p className="mt-3 font-mono2 text-[11px] text-muted/80">{project.tech.slice(0, 3).join(' / ')}</p>
              </div>
              <span className="flex items-center justify-end gap-2 text-sm text-muted transition-colors duration-150 group-hover:text-fg md:col-span-2 md:pr-2">
                <span className="hidden font-mono2 text-[11px] sm:inline">详情</span>
                <ArrowUpRight aria-hidden size={20} className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </article>
        ))}
      </div>

      {/* 悬停浮出的示意图预览：外框材质连续，内部内容交叉淡入；位置弹簧跟手不弹跳 */}
      <AnimatePresence>
        {active !== null && (
          <motion.div
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99, transition: { duration: 0.12, ease: 'easeOut' } }}
            transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
            className="pointer-events-none fixed left-0 top-0 z-40 hidden w-80 overflow-hidden rounded-lg border border-[color:var(--line)] bg-[color:var(--bg)] shadow-[0_18px_44px_-16px_rgba(0,0,0,0.22)] lg:block"
            aria-hidden
          >
            <div className="relative h-[145px] w-80">
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                  className="absolute inset-0"
                >
                  <ProjectDiagram index={active} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between px-3 py-2 text-[11px] text-muted">
              <span className="truncate">{projects[active].status}</span>
              <span className="font-mono2">↗</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
