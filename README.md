# 313 周后

**2027 年哪些周末要上班？** 按中国大陆周末双休安排，1 月 31 日、2 月 14 日和 9 月 26 日是周日，5 月 8 日和 10 月 9 日是周六。全年共 5 天。

[下载补班日历 .ics](https://vanilla99.github.io/313weeks/assets/work-weekends-2027.ics) · [核对日期](https://vanilla99.github.io/313weeks/) · [校验其他日历文件](#check-ics)

- **导入一次。** 日历已显示补班就不用导入。否则新建「2027 补班」日历，选它导入 5 个全天事件。无需订阅，文件没有闹钟。
- **移除。** 隐藏或删除这本专用日历。如果导入了主日历，核对这 5 天，只删除刚导入的补班事件。

**Weekend workdays in mainland China, 2027.** [Get the .ics file](https://vanilla99.github.io/313weeks/assets/work-weekends-2027.ics) for Jan 31, Feb 14, May 8, Sep 26 and Oct 9.

[Check a file in your browser](https://vanilla99.github.io/313weeks/check-ics.html). The demo copy repeats Jan 31 in place of Feb 14. Open **Check your own .ics file** and enter the dates you expect. Use the same single-day, all-day format as the download.

2027 年的 2 月 14 日是周日，和 2021 年一样。可是按当年的放假安排，2021 年这天放假，2027 年这天补班。往前翻一周看 2 月 7 日，又刚好相反。

**[打开日历](https://vanilla99.github.io/313weeks/)　[直接看 18 天清单](https://vanilla99.github.io/313weeks/#compare)　[下载整套离线版](https://github.com/Vanilla99/313weeks/releases/download/v1.2/313weeks-1.2.zip)**

![两本二月日历对照](assets/preview.png)

## Make a 2027 desk calendar

[English edition](https://vanilla99.github.io/313weeks/print.html) · [Maker kit](https://github.com/Vanilla99/313weeks/releases/download/v1.2/313weeks-maker-1.2.zip) · [Print notes and fit check](making-the-stand.md)

The weekdays in 2021 and 2027 line up exactly. For a version without regional holidays, print the twelve English cards on [A4](assets/calendar-A4-en.pdf) or [US Letter](assets/calendar-Letter-en.pdf). Use landscape and actual size. Each card is 135 × 90 mm. The matching stand has been checked digitally only.

**[Test the slot first](https://vanilla99.github.io/313weeks/print.html#fit)** · The small [sample STL](assets/fit-sample.stl) keeps the slot and bed orientation of the full model. Hold it and try a 10 mm strip of your stock before printing the whole stand.

## 可以怎么用

- 查一天。点选日期或用方向键翻日历。红点表示两年的班休不同。选好日期就能生成 PNG 图片，或复制链接给朋友，例如 [2 月 7 日](https://vanilla99.github.io/313weeks/#d0207)。
- [再约一次](https://vanilla99.github.io/313weeks/again.html)。把那年同一天的记忆做成邀请卡。遇到补班，可单独改见面时间。自选照片和留言仅在浏览器中处理。
- 改旧日历。[单页校正表](assets/changes.pdf)列出 18 个要改班休的日期，以及另外 4 个只改放假标注的日期。农历、节气和节日需另查。
- 做一本桌历。把 [12 张月历](assets/calendar.pdf)按 A4 横向、实际大小打印在 3 页纸上，沿裁切线剪成 135 × 90 毫米的卡片。可以用自己已有的卡座。
- 想先试松紧，可以只打印[一小段卡槽](assets/fit-sample.stl)。捏稳小样，裁一条 10 毫米宽的同款卡纸试插。小样只看局部配合。
- 有 3D 打印机可以试试[配套 STL](assets/stand-313.stl)。平底朝下，标称槽宽 1.15 毫米。先看[打印和尺寸调整说明](stand-313.txt)。模型做过网格与虚拟插卡检查，还没有实物试打。

![卡座与二月月历的三维渲染，非实拍](assets/stand.webp)

## 计算范围

中国大陆、周六日双休，按国务院办公厅 [2021 年](https://app.www.gov.cn/govdata/gov/202011/26/465359/article.html) 和 [2027 年](https://chinajob.mohrss.gov.cn/c/2026-11-09/635850.shtml) 放假调休安排计算。具体排班、校历请按所在单位通知。

两年都是平年。同月同日相距 2,191 天，正好 313 周。365 天的星期完全一致。其中 8 天从休息变上班，10 天从上班变休息。2 月 6 日、6 月 12 日、6 月 13 日和 9 月 19 日只改标注，两年都休息。

## 离线使用和复核

解压后直接打开 `index.html`。日期在本机计算，无需注册，没有接入第三方统计。网站分享链接指向在线版。运行 `node check.cjs` 可以核对星期与日期差、18 个变化日及另 4 处标注。卡座参数脚本为 `stand_313.py`。

<a id="check-ics"></a>

## 校验其他日历文件

[Try the five-event demo in your browser](https://vanilla99.github.io/313weeks/check-ics.html) · [中文演示](https://vanilla99.github.io/313weeks/check-ics.html?lang=zh)

Restore February 14, then repeat January 31 to see why counting events can miss a date. You can also check a file against your own list of dates. Files stay in your browser. For offline use, open `check-ics.html` from the source ZIP.

在浏览器里恢复 2 月 14 日，再让 1 月 31 日重复一次。也可以自己选文件、填日期，只在本机核对。离线时打开源码包里的 `check-ics.html` 即可。

### 命令行 · Node.js

需要 Node.js 18 或更新版本，无需安装依赖。下面两种方法任选一种。

**单独下载 · Save both files in one folder**

把 [check-ics.cjs](https://vanilla99.github.io/313weeks/check-ics.cjs) 和 [work-weekends-2027.ics](https://vanilla99.github.io/313weeks/assets/work-weekends-2027.ics) 保存在同一文件夹。在这个文件夹里运行

```sh
node check-ics.cjs work-weekends-2027.ics 2027-01-31 2027-02-14 2027-05-08 2027-09-26 2027-10-09
```

**完整仓库 · [Download the source ZIP](https://github.com/Vanilla99/313weeks/archive/refs/heads/main.zip)**

v1.2 离线包里有日历，没有校验脚本。下载上面的源码包并解压，或使用已克隆的仓库。在同时看到 `check-ics.cjs` 和 `assets/` 的目录里运行

Run from the folder containing both `check-ics.cjs` and `assets/`. The v1.2 offline kit does not include the checker.

```sh
node check-ics.cjs assets/work-weekends-2027.ics 2027-01-31 2027-02-14 2027-05-08 2027-09-26 2027-10-09
```

核对通过会显示 `OK:` 和 5 个日期。要校验自己的日历，换掉命令中的文件路径和预期日期即可。日期可以跨年，顺序不限。

这个例子只核对与本站格式相同的单日全天事件。文件用 CRLF 换行，日期不能重复或缺漏。每条事件须有独立 UID、UTC 时间戳、标题和透明状态，起止都用 `VALUE=DATE`，结束日期为次日。拒绝重复规则和闹钟。它不会读取设备日历或查出已经导入的副本。规则参考 [RFC 5545 的事件定义](https://www.rfc-editor.org/rfc/rfc5545#section-3.6.1)。

在完整仓库里运行 `node check.cjs` 对照网页数据，运行 `node --test check-ics.test.cjs` 测试漏日、重复、跨年和闰日等情形。

本项目由 Vanilla99 借助 Codex 制作，网页、图稿和卡座模型均有 AI 参与。欢迎[反馈错漏或打印体验](https://github.com/Vanilla99/313weeks/issues)。
