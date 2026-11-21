# 过拟合的炸鱼薯条

> 个人主页、项目证据与资源索引。博客正文由独立的 Astro 站点维护。

**主站：[aioasis.top](https://aioasis.top)**  
**博客：[blog.aioasis.top](https://blog.aioasis.top)**

## 页面结构

- **首页**：个人介绍、精选项目、精选文章、关于与 AI 绿洲资源入口。
- **项目**：内容管线、运维原型与硕士毕业设计，展示 TL;DR、实现、取舍和证据边界。
- **资源**：合并原驿站、小径、指南与小实验；AI 绿洲只作为资源区。
- **博客**：链接到独立的 Astro 博客；主站只保存精选文章摘要与链接，不重复维护正文。

词典已下架。资源区保留的外部链接不代表本轮已重新逐项审核其时效、内容或许可证。

## 技术栈

- React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- HashRouter 与静态部署，Vercel Root Directory 为 `app`
- Vitest：21 个测试文件、60 个用例
- 独立博客：Astro 静态站点，源码位于私有 `aioasis-blog` 仓库

## 本地运行

```bash
cd app
npm install
npm run dev
npm test
npm run build
```

主站集中配置位于 `app/src/config/site.ts`。正式环境默认使用：

```text
VITE_BLOG_URL=https://blog.aioasis.top
VITE_BLOG_RSS_URL=https://blog.aioasis.top/rss.xml
VITE_NOINDEX=false
```

本地跨站联调可以覆盖上述变量；不要把本地地址或预览 `noindex` 配置发布到生产环境。

## 内容边界

- 公开邮箱与 GitHub，不公开手机号、完整简历 PDF 或求职状态。
- 项目按真实原型、短期测试和证据边界描述，不声称未发生的正式上线或业务成效。
- 修改精选文章时，同步核对博客 slug 和日期；跨站验证脚本会检查一致性。
