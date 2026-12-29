import type { Toy } from '../types/content'

/**
 * 小游戏登记表（只收站长原创）。
 *
 * 两种嵌入方式（在 src/pages/ToyPlayPage.tsx 里用 <iframe> 加载）：
 * 1. 本地嵌入（不填 embedUrl）：把构建好的静态文件放进 app/public/toys/<slug>/，
 *    跟着主站一起部署。不依赖外部服务器，但每次游戏更新都要重新拷文件、重发主站。
 *    → 修仙外卖用这个（主站里的版本比 GitHub 仓库新）。
 * 2. 远程嵌入（填 embedUrl）：iframe 直接加载 GitHub Pages 在线地址，
 *    对应仓库 push 到 main 后 GitHub Actions 自动更新线上版本，主站无需任何改动。
 *    → 正在持续更新的游戏用这个（盲盒、滚炉、别蒸我、净毯）。
 */
export const toys: Toy[] = [
  {
    slug: 'cultivation-express',
    name: '我在修仙界送外卖',
    nameEn: 'Cultivation Express',
    description: '穿越修仙界重操旧业：接单、择路、渡劫，雇佣骑手离线跑单，还有因果链与多结局轮回。',
    tags: ['文字经营', '修仙', '放置挂机', '本地嵌入'],
    original: true,
    repo: 'https://github.com/Brian-Lin-C/cultivation-express',
  },
  {
    slug: 'blind-box-fever',
    name: '盲盒上头中',
    nameEn: 'Blind Box Fever',
    description: '解压拆盒 × 潮玩收集 × 陈列经营：三货源混摆、双隐藏池保底、90 款公仔配齐六大工艺系列，装满你的玻璃展柜。',
    tags: ['解压拆盒', '收集陈列', '放置经营', '自动更新'],
    original: true,
    embedUrl: 'https://brian-lin-c.github.io/blind-box-fever/',
    repo: 'https://github.com/Brian-Lin-C/blind-box-fever',
  },
  {
    slug: 'gunlu',
    name: '滚炉 · 金铺大亨',
    nameEn: 'Goldsmith Tycoon',
    description: '从一块粗铜坯开始挥锤锻造：搏锤还是稳锤？收手拿钱落袋为安，还是再赌一把冲帝王玉胚？Godot 4 网页版。',
    tags: ['锻造博弈', '增量', '概率心跳', '自动更新'],
    original: true,
    embedUrl: 'https://brian-lin-c.github.io/gunlu/',
    repo: 'https://github.com/Brian-Lin-C/gunlu',
  },
  {
    slug: 'biezhengwo',
    name: '别蒸我！灌汤包跑酷',
    nameEn: 'Bie Zheng Wo',
    description: '小笼包里出跑酷：后厨大逃亡、喷气背包穿云海、果冻塔下坐弹上天——三关完整版，3D 物理平台跳跃。',
    tags: ['3D跑酷', '键盘鼠标', '三关', '自动更新'],
    original: true,
    embedUrl: 'https://brian-lin-c.github.io/game-prototypes/biezhengwo/',
    repo: 'https://github.com/Brian-Lin-C/game-prototypes',
  },
  {
    slug: 'rug-ritual',
    name: '净毯事务所',
    nameEn: 'Rug Ritual',
    description: '超解压的洗地毯模拟：硬毛刷、泡沫枪、刮水器三件套轮番上阵，把脏地毯一块块刷回本色。',
    tags: ['解压清洁', '鼠标操作', '治愈', '自动更新'],
    original: true,
    embedUrl: 'https://brian-lin-c.github.io/game-prototypes/rug-ritual/',
    repo: 'https://github.com/Brian-Lin-C/game-prototypes',
  },
]
