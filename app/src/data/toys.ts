import type { Toy } from '../types/content'

/**
 * 小游戏登记表（只收站长原创）。
 *
 * 嵌入方式（在 src/pages/ToyPlayPage.tsx 里用 <iframe> 加载）：
 * 统一走「远程嵌入」——embedUrl 填 GitHub Pages 在线地址，对应游戏仓库 push 到 main
 * 后自动更新 Pages，主站无需任何改动。如需改回本地嵌入，删掉 embedUrl 并把静态文件
 * 放进 app/public/toys/<slug>/ 即可。
 */
export const toys: Toy[] = [
  {
    slug: 'cultivation-express',
    name: '我在修仙界送外卖',
    nameEn: 'Cultivation Express',
    description: '穿越修仙界重操旧业：接单、择路、渡劫，雇佣骑手离线跑单，还有因果链与多结局轮回。',
    tags: ['文字经营', '修仙', '放置挂机', '自动更新'],
    original: true,
    embedUrl: 'https://brian-lin-c.github.io/cultivation-express/',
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
