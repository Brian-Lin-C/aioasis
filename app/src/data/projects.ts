export interface ProjectLink {
  label: string
  href: string
}

export interface Project {
  slug: string
  title: string
  subtitle: string
  period: string
  status: string
  summary: string
  tldr: string
  tech: string[]
  highlights: string[]
  decisions: { title: string; body: string }[]
  boundaries: string[]
  links?: ProjectLink[]
}

export const projects: Project[] = [
  {
    slug: 'toutiao-content-pipeline',
    title: '头条内容生产与数据复盘管线',
    subtitle: '把采集、写作衔接、人工审核与复盘串成一条可追溯的半自动流程',
    period: '2026.06—2026.07',
    status: '2026.06—2026.07 · 短期测试，已归档',
    summary: '个人短期测试项目：自动生成写作任务与审核信息，选题、终审和发布仍由人确认。',
    tldr: '一条已归档的半自动内容管线：自动整理任务和审核信息，人始终负责选题、终审与发布。',
    tech: ['Python', 'Hermes Agent', 'FAL', 'JSON / JSONL', 'Cron'],
    highlights: [
      '完成多信源采集、去重、规则过滤，并生成供 Hermes Agent 使用的写作清单。',
      '以 Pressure Test 标记待审核项，保留草稿、邮件通知、内容库、CTR 快照和周报复盘。',
      '接入 FAL 图片生成，保留定时任务与运行日志，用失败记录定位调度和抓取问题。',
    ],
    decisions: [
      {
        title: '半自动，而不是无人值守',
        body: '代码默认要求人工发布；自动上传路径也只保存平台草稿。选题、终审与发布均保留人工确认，不把流程编排称作多 Agent 在线协同。',
      },
      {
        title: '让失败可见',
        body: '归档日志中保留了 hermes 命令未找到、数据抓取超时等真实问题。它们说明这套流程仍需要稳定运行环境与人工兜底，而不是“上线后零故障”。',
      },
    ],
    boundaries: [
      '这是已结束的个人短期测试，不声称持续日更、多平台自动发布或严格 A/B 测试。',
      '公开页面不展示业务账号、文章数据明细或私有配置；代码仓库暂未公开。',
    ],
  },
  {
    slug: 'puri-ai-ops',
    title: '医院设备运维管理系统原型',
    subtitle: '从巡检、报修到设施台账，练习把业务流程拆成可实现、可测试的模块',
    period: '2026.07—2026.10',
    status: '个人全栈原型 · 未获公司正式采用',
    summary: '在 Agent 辅助下完成需求梳理、原型实现与调试，重点练习数据模型、异步 API、权限与通知可靠性。',
    tldr: 'Agent 辅助完成的个人全栈原型，用轻量 PostgreSQL 方案串起巡检、报修、权限与通知；未获公司正式采用。',
    tech: ['FastAPI', 'PostgreSQL 15', 'SQLAlchemy 异步 ORM', 'Vue3 企业微信 H5', 'Docker Compose'],
    highlights: [
      '围绕巡检、报修、设施台账等场景设计数据模型、异步 API 与数据库迁移。',
      '前端包含 Vue3 企业微信 H5 与桌面管理后台；实现参数偏离和电气状态等规则计算。',
      '在 Agent 辅助下完成原型实现与调试，并补充后端测试、Docker Compose 配置和项目文档。',
    ],
    decisions: [
      {
        title: '轻量基础设施',
        body: '原型使用 PostgreSQL 与应用内任务，没有引入 Redis 或消息队列；通知采用数据库 outbox、即时任务与定时兜底的组合。',
      },
      {
        title: '权限和失败处理也是功能',
        body: '代码包含 token_version 会话校验、开发模式生产启动保护和通知重试等设计。它们体现的是原型中的工程取舍，不等于真实生产业绩。',
      },
    ],
    boundaries: [
      '项目已于 2026.10 结束，未获公司正式采用，不声称支撑真实医院生产业务。',
      '当前实现以巡检参数偏离和设施电气状态规则为准；公开页面不展示私有代码、业务数据或账号配置。',
    ],
  },
  {
    slug: 'nilm-dissertation',
    title: 'CNN-Transformer 非侵入式负荷分解',
    subtitle: '硕士毕业设计：从总功率序列分解五类电器的功率与开关状态',
    period: '2025.04—2025.09',
    status: '硕士毕业设计 · 现存版本与论文待对齐',
    summary: '围绕 UK-DALE Building 1 设计三路 1D CNN 与 Transformer 的多任务模型，整理论文、代码与结果之间的证据链。',
    tldr: '硕士毕业设计的多任务负荷分解方案；重点呈现研究设计与版本复核，不把论文指标冒充现存代码的复现结果。',
    tech: ['Python', 'PyTorch', 'CNN', 'Transformer', 'UK-DALE'],
    highlights: [
      '围绕六秒级功率序列设计五电器功率 / 状态双头模型，形成数据预处理、窗口划分、训练配置与基线比较的论文方案。',
      '形成 16 页论文与答辩材料，梳理自建多任务基线、误差来源、后处理和跨住宅泛化等后续方向。',
      '找回 Colab 旧版代码、数据处理文件、权重与评估结果后，重新核对模型版本和 Overall 指标定义。',
    ],
    decisions: [
      {
        title: '版本比单个指标更重要',
        body: '现存代码与论文最终配置和结果尚未完全对齐，因此公开页面只展示研究方案与复核过程，不把论文中的指标写成已复现结果。',
      },
      {
        title: '先定义评估口径，再比较数字',
        body: '旧版评估先将五电器预测功率与真实功率分别求和，再计算 Overall 误差；它不是五个电器 MAE 的简单平均。数据划分方式也必须随版本一起说明。',
      },
    ],
    boundaries: [
      '论文最终指标目前没有对应的完整复现包，不声称达到 SOTA 或完成跨住宅验证。',
      '公开链接为论文与答辩材料；旧版实验代码仍需整理后才能作为可复现项目发布。',
    ],
    links: [
      {
        label: '查看论文材料',
        href: 'https://github.com/Brian-Lin-C/msc-dissertation-nilm',
      },
    ],
  },
]

export function getProject(slug?: string) {
  return projects.find((project) => project.slug === slug)
}
