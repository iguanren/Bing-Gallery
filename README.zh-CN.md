# Bing Gallery（4K 高清美图壁纸画廊）

一个安静的必应每日壁纸画廊 —— 4K、无水印、全量归档。[English](README.md) | **中文简体**

[![壁纸数据自动更新](https://github.com/iguanren/Bing-Gallery/actions/workflows/wallpaper.yml/badge.svg)](https://github.com/iguanren/Bing-Gallery/actions/workflows/wallpaper.yml)
[![归档壁纸](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Figuanren%2FBing-Gallery%40main%2Fdata.json&query=%24.count&label=%E5%BD%92%E6%A1%A3%E5%A3%81%E7%BA%B8&color=orange&maxAge=3600)](https://iguanren.eu.org/)
[![演示网站](https://img.shields.io/badge/%E6%BC%94%E7%A4%BA%E7%BD%91%E7%AB%99-iguanren.eu.org-brightgreen)](https://iguanren.eu.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

![今日必应壁纸](https://cn.bing.com/th?id=OHR.BlancMassif_ZH-CN6091760978_1920x1080.jpg)

必应每天都会放出一张官方高清壁纸，第二天却悄悄换掉。本项目做的事很简单：把它们留下来。

首屏今日大图 · 卡片流 + 4K 灯箱 · 历史按月归档 · 纯静态站点、零图片存储（图片热链必应官方 CDN）。

🔗 **演示站点**：[iguanren.eu.org](https://iguanren.eu.org/) · [About](https://iguanren.eu.org/about.html)

---

## 📖 由来

这个项目源于一个老习惯。以前做博客的时候，我喜欢拿必应每日壁纸当网页背景 —— 但必应第二天就会把它换掉，想再找就很麻烦。于是我决定把它们收集起来、归档存好，闲暇时还能翻出来品鉴一番。

## ✨ 功能

- **定时自动更新** — GitHub Actions 每 3 小时抓取 15 个市场，每轮同步做链接体检（近 30 天全检 + 更早数据轮换抽样）；失效图自动标记、前端跳过，不会出现空图。仅在数据或生成文件真正变化时部署，`sitemap.xml` 的 lastmod 随每次更新同步
- **首屏整屏大图** — 今日壁纸铺满首屏，国区优先、美区兜底
- **卡片流 + 灯箱** — 最近 30 张壁纸，点击预览 4K 原图，键盘或点击屏幕两侧翻页
- **历史归档** — 点 Archive 按月份浏览，数据全量留存、永不删除
- **整站中英双语** — 导航栏、筛选条、归档、页脚到 About 页全部双语，一键静默切换、不刷新；首次访问按浏览器语言自动匹配，手动选择始终优先
- **真·英文内容** — 英文模式下，壁纸标题与版权描述取自必应英文市场**同一张图**的数据（按图片指纹匹配），不是机器翻译
- **快而顺滑** — 今日壁纸内联在 HTML 中首屏秒开；About 页将英文版权内联进 `bg-meta`（零 `data.json` 请求）；带内容版本号的本地缓存让回访免请求；灯箱快速翻页自动取消旧 4K 下载；去掉大面积背景模糊，滚动更轻快
- **体验细节** — 无闪烁夜间模式、移动端整屏适配（含 iPhone 安全区）、SEO 全套

## 🗂 项目结构

纯静态文件，按职责拆分，无需构建：

```
index.html              首页（结构与 SEO 元信息，逻辑都在 JS 文件里）
about.html              About 页
style.css               两页共用的全部样式
site.js                 公共逻辑：语言切换 / 夜间模式 / 悬浮按钮 / 运行天数
gallery.js              首页逻辑：数据加载、卡片流、按月归档、灯箱
about.js                About 页逻辑：今日壁纸、动态归档统计、版权描述双语
data.json               全部壁纸数据（自动生成，已剔除可推导字段）
scripts/fetch_bing.py   壁纸抓取 + 链接体检 + HTML 元信息注入
.github/workflows/      定时自动更新
sitemap.xml             站点地图（每次发布同步 lastmod）
```

## 🚀 快速开始

纯静态站点，无需构建。

```bash
pip install requests
python3 scripts/fetch_bing.py        # 抓取 + 更新 data.json
python3 -m http.server 8899          # 本地预览 http://localhost:8899
```

## 📦 部署

EdgeOne Pages 连接仓库、绑定域名即用。

关于构建次数的说明：每次 push 都会触发一次 EdgeOne Pages 构建，免费版额度是 500 次/月。所以工作流采用「按时抓取、按需部署」—— 抓取照常高频跑，只有数据或生成文件真发生变化时才提交，既保证更新及时，也不会把构建额度烧在空跑上。

若想进一步优化回访速度，可在托管平台为带版本号的静态资源（`*.js?v=*`、`*.css?v=*`、`*.svg?v=*`、`data.json?v=*`）配置 `Cache-Control: public, max-age=31536000, immutable`，HTML 仍保持协商缓存；`v` 本身就是数据内容哈希，数据一变版本号即变。

---

## 📄 许可与免责

**源码**采用 [MIT 协议](LICENSE) 开源 —— 欢迎学习、修改、部署，商用也没有问题。

**数据与图片另当别论** —— MIT 协议仅适用于本项目的**源码**，不覆盖采集到的壁纸数据。壁纸数据来自必应（Bing）官方接口，图片热链官方 CDN，版权归 **Microsoft / 必应 / 原作者** 所有，本项目仅供个人收藏与展示。

> ⚠️ **任何人若将采集到的壁纸数据用于商业场景**（如搭建收费壁纸站、二次分发、嵌入商业产品等），**须自行获得版权方的合法授权，并自行承担由此产生的全部法律责任，与本项目作者无关。**

> ℹ️ 2026 年 8 月维护升级时部分历史数据丢失。自重建归档以来，已收录数据全量留存、只增不减，当前收录从 2026 年 8 月起算。

## 💬 反馈

有建议欢迎开 [GitHub Issue](https://github.com/iguanren/Bing-Gallery/issues)。
