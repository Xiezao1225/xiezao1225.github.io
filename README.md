# xiezao1225.github.io

xiezao 的个人网站：一个用 **Material 3 Expressive** 语言手写的单页。
会变形的形状、会换气的动态配色、会回弹的按钮，还有一个真的能玩的实验室。

线上地址：<https://xiezao1225.github.io/>

神人工业整站已迁至 **<https://xiezao1225.github.io/shenrentech.github.io/>**。
这个页面保留迁移记录，同时作为个人介绍和 M3 Expressive 的练习场。

## 设计说明

- **动态配色**：青柠（默认，取自神人工业的信号绿）、鸢尾、珊瑚三套种子色，各有明暗两套 M3 色彩角色；切换时全站变量一起变，并写入 `localStorage`。
- **形状系统**：英雄区和实验室里的形状不是静态 SVG，而是按角度采样、再用逐点弹簧插值出来的。有机、饼干、四叶、太阳、爆炸五种形状可以连续变形。
- **动效**：形状旋转与呼吸、脸部眨眼/视线跟随、卡片悬停回弹、按钮状态层与点击水波、跑马灯、波浪加载指示器。全部尊重 `prefers-reduced-motion`。
- **M3 组件**：按钮 / tonal / outlined / text、split button、FAB menu、segmented button、slider、switch、assist chips、wavy loading indicator、snackbar、mobile bottom sheet。
- **字体**：系统字体栈（Noto Sans SC / HarmonyOS Sans SC / PingFang SC / Segoe UI / Microsoft YaHei），不请求外部字体，首屏没有字体下载。
- **零依赖**：没有框架、没有构建步骤、没有 npm 包。HTML + CSS + 原生 JS。

## 页面结构

```
index.html               单页
assets/css/tokens.css    M3 色彩角色 × 3 套配色 × 明暗；形状 / 类型 / 动效 / 高度令牌
assets/css/site.css      版式与组件（app bar、bento、迁移卡、实验室、联系、底部弹层）
assets/js/site.js        形状弹簧引擎、主题/配色、菜单、复制、snackbar、组件交互
assets/favicon.svg       会笑的 blob 图标
assets/og.png            1200×630 社交预览图
```

样式分层：`tokens.css`（角色变量）→ `site.css`（组件与版式）。JS 不生成正文内容，只增强交互。

## 一些可以玩的地方

- 右上角调色盘：切换三套配色，整个页面实时换气。
- 月亮 / 太阳：明暗主题切换，跟随系统或记住手动选择。
- 点英雄区的大形状：连续变形成下一种形状；眼睛会跟着鼠标。
- 「实验室」：选形状、拖弹性、开自动变形、换配色；所有形状同步变化。
- 实验室右下角的 `+`：展开 FAB menu（换形状 / 换配色 / 复制地址）。
- 点「复制地址」：新地址进剪贴板，底部弹出 snackbar。
- 「十六个席位」：点任意字符查看神人工业的旧坐标。
- 手机端右上角菜单：打开 M3 底部弹层。

## 本地预览

```bash
python -m http.server 8080
```

打开 <http://localhost:8080/>。没有构建步骤，改完刷新即可。

## 兼容与可访问性

- 面向近两年的 Chrome / Edge / Safari / Firefox；使用 `color-mix()`、`<dialog>`、SVG `textPath` 等现代特性。
- 键盘可操作：跳转链接、可见 `:focus-visible`、`aria-pressed` / `aria-expanded` / `aria-live`、原生 `<dialog>` 焦点管理。
- 减少动效：`prefers-reduced-motion: reduce` 时停用跑马灯、旋转、眨眼和弹簧动画，形状直接到位。
- 无 JS：正文、链接和迁移信息仍然可读；纯装饰性控件隐藏，避免出现点不动的按钮。

## 参考

- [Start building with Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)
- [Compose Material 3 package summary](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary)
- 形状语言参考了 Material 3 的 MaterialShapes（cookie / clover / sunny / burst 等）；组件与色彩角色按 M3 Expressive 的公开设计语言重新实现，并非 Google 官方实现。

## 迁移与历史

- 新站：<https://xiezao1225.github.io/shenrentech.github.io/>
- 新仓库：<https://github.com/Xiezao1225/shenrentech.github.io>
- 神人工业迁移前的站点仍留在这个仓库的 Git 历史里（清空仓库前的内容），需要找回可以从提交记录里取。
