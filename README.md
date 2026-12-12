# xiezao1225.github.io

xiezao 的个人页：一块写着「神人工业搬走了」的指路牌。

神人工业整站已经迁到独立仓库，线上地址：
**<https://xiezao1225.github.io/shenrentech.github.io/>**

## 页面结构

```
index.html              单页：公告条 / 主角 / 迁移 / 现状 / 页脚
assets/css/tokens.css   Lucian 的 --ux-* 设计令牌与 .ux 基础规则
assets/css/site.css     这个页面自己的版式（不含元素内部样式）
assets/js/site.js       复制新地址 → 弹 toast
assets/lucian/*.css|js  用到的 Lucian 元素，一个元素一对文件，首行保留许可证注释
```

样式分层：`tokens.css`（变量）→ `assets/lucian/*.css`（元素）→ `site.css`（版式，最后加载用来覆盖尺寸）。

## 用到的 Lucian UX/UI 元素

| ID | 元素 | 用在哪 |
| --- | --- | --- |
| #073 | Rolling announcement banner | 页顶公告条，滚动三条迁移信息，悬停暂停，可关闭 |
| #226 | Grid-beam hero background | 主角背景，网格 + 沿格线流动的光束，鼠标附近网格点亮 |
| #245 | Scramble-decoding headline | 主角右侧 DECODE 卡片，三句话乱码解码 |
| #229 | Self-typing terminal demo | 迁移区的终端，演示 `git push` 与 `Ready on <新地址>` |
| #435 | Toast notifications | 点「复制」后从底部弹出的确认提示，可滑动关闭 |
| #447 | Day–night dark mode toggle | 页头的日夜开关，切换全站明暗并记住选择 |

元素代码来自 <https://lucianlabs.dev/uxui-prompt/>，MIT License © 2026 Seokwoooo。
每个元素的许可证注释保留在对应文件首行。

移植时做过的调整（都属于「适配容器」，没改元素的尺寸、曲线和时长）：

- #073 去掉演示用的假导航和卡片，只留公告条，改成整宽；
- #226 从 340×340 卡片改成整屏背景，画布尺寸改为跟随容器并在 resize 时重算；
- #229 命令换成迁移日志，最后一行链接点了直接打开新站（去掉了假的浏览器预览气泡）；
- #435 去掉自带的 Save 按钮和 Undo，改成由页面按钮通过 `window.uxToast()` 触发；
- #447 开关状态改为驱动整页 `data-theme`，并写入 localStorage。

## 本地预览

```bash
python -m http.server 8080
```

打开 <http://localhost:8080/>。没有构建步骤，改完刷新即可。

## 这个仓库里的历史

迁出前的神人工业站点仍留在这个仓库的 Git 历史里（清空仓库前的内容），需要找回可以从历史里取。
