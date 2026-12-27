# 313 周后

2027 年的 2 月 14 日是周日，和 2021 年一样。可是按当年的放假安排，2021 年这天放假，2027 年这天补班。往前翻一周看 2 月 7 日，又刚好相反。

**[打开日历](https://vanilla99.github.io/313weeks/)　[直接看 18 天清单](https://vanilla99.github.io/313weeks/#compare)　[下载整套离线版](https://github.com/Vanilla99/313weeks/releases/download/v1.1/313weeks-1.1.zip)**

![两本二月日历对照](assets/preview.png)

## Make a 2027 desk calendar

[English edition](https://vanilla99.github.io/313weeks/print.html) · [Maker kit](https://github.com/Vanilla99/313weeks/releases/download/v1.1/313weeks-maker.zip) · [Print notes and fit check](making-the-stand.md)

The weekdays in 2021 and 2027 line up exactly. For a version without regional holidays, print the twelve English cards on [A4](assets/calendar-A4-en.pdf) or [US Letter](assets/calendar-Letter-en.pdf). Use landscape and actual size. Each card is 135 × 90 mm. The matching stand has been checked digitally only.

## 可以怎么用

- 查一天。点选日期或用方向键翻日历。红点表示两年的班休不同。选好日期就能生成 PNG 图片，或复制链接给朋友，例如 [2 月 7 日](https://vanilla99.github.io/313weeks/#d0207)。
- [再约一次](https://vanilla99.github.io/313weeks/again.html)。把那年同一天的记忆做成邀请卡。遇到补班，可单独改见面时间。自选照片和留言仅在浏览器中处理。
- 改旧日历。[单页校正表](assets/changes.pdf)列出 18 个要改班休的日期，以及另外 4 个只改放假标注的日期。农历、节气和节日需另查。
- 做一本桌历。把 [12 张月历](assets/calendar.pdf)按 A4 横向、实际大小打印在 3 页纸上，沿裁切线剪成 135 × 90 毫米的卡片。可以用自己已有的卡座。
- 有 3D 打印机可以试试[配套 STL](assets/stand-313.stl)。平底朝下，标称槽宽 1.15 毫米。先看[打印和尺寸调整说明](stand-313.txt)。模型做过网格与虚拟插卡检查，还没有实物试打。

![卡座与二月月历的三维渲染，非实拍](assets/stand.webp)

## 计算范围

中国大陆、周六日双休，按国务院办公厅 [2021 年](https://app.www.gov.cn/govdata/gov/202011/26/465359/article.html) 和 [2027 年](https://chinajob.mohrss.gov.cn/c/2026-11-09/635850.shtml) 放假调休安排计算。具体排班、校历请按所在单位通知。

两年都是平年。同月同日相距 2,191 天，正好 313 周。365 天的星期完全一致。其中 8 天从休息变上班，10 天从上班变休息。2 月 6 日、6 月 12 日、6 月 13 日和 9 月 19 日只改标注，两年都休息。

## 离线使用和复核

解压后直接打开 `index.html`。日期在本机计算，无需注册，没有接入第三方统计。网站分享链接指向在线版。运行 `node check.cjs` 可以核对星期与日期差、18 个变化日及另 4 处标注。卡座参数脚本为 `stand_313.py`。

本项目由 Vanilla99 借助 Codex 制作，网页、图稿和卡座模型均有 AI 参与。欢迎[反馈错漏或打印体验](https://github.com/Vanilla99/313weeks/issues)。
