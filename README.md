# xiezao1225.github.io

「神人工业」个人站点。纯静态 HTML，推上去就由 GitHub Pages 发布，没有构建步骤。

## 目录

```
index.html              首页（Material Design 3，明暗主题，整站唯一还在维护的页面）
404.html                404 页
shenren/index.html      旧链接 /shenren/ 的跳转存根，别删

assets/
  css/home.css          首页全部样式（2026-12 从 index.html 内联样式里拆出来的）
  css/tokens.css        旧设计系统的变量与重置，apps/ 下的页面共用
  css/motion.css        ┐
  css/header.css        │ 旧设计系统的其余部分：
  css/board.css         │ 被 status / admin / profile 等页引用
  css/admin.css         │
  css/liquid-glass.css  │ 液态玻璃效果（目前只有归档页在用）
  css/cursor-egg.css    ┘ 鼠标彩蛋（同上）
  js/theme.js           首页主题引导，必须在 <head> 同步执行，改位置会闪屏
  js/home.js            首页交互
  js/                   其余为旧页面脚本（status.* / board / admin / motion …）
  shenren/*.webp        首页配图

apps/                   子页面，全部沿用旧设计系统（tokens.css 那套）
  status.html           实时状态板
  admin.html            状态后台（写权限只在本机）
  profile.html          人物档案
  anmuxi.html           视频页，播 media/video 里的 mp4
  minecraft.html        我的世界
  codechat.html         CodeChat 聊天界面
  download.html         CheeseStudio 下载页
  pornhub.html          彩蛋：跳转到洛谷

archive/                旧东西，不再维护
  index-2026-11-27.html 上一版首页（图纸·印版·夜班）
  index-2026-11.html    再上一版首页
  oldindex.html         更早的首页
  sbra-2.svg            来历不明的 SVG 导出（原名「造型2.png」，其实不是 png）

media/                  本地素材
  video/                视频（约 89 MB，仓库体积的 96%，见下方说明）
  potato/xiezao.jpg     头像原图
  shots/                首页预览截图，已加入 .gitignore

tools/serve.py          带 Range 支持的本地预览服务器
```

## 本地预览

```bash
python tools/serve.py        # 默认 8080
python tools/serve.py 9000   # 换端口
```

然后打开 <http://localhost:8080/>。视频页要 Range 支持，`python -m http.server` 播不了，
用这个脚本。

## 2026-12 整理时发生的变化

页面都搬进了子目录，线上路径跟着变了；旧链接如果还有人用，需要的话可以补一个跳转存根：

| 旧路径 | 新路径 |
| --- | --- |
| `/status.html` | `/apps/status.html` |
| `/admin.html` | `/apps/admin.html` |
| `/profile.html` | `/apps/profile.html` |
| `/anmuxi.html` | `/apps/anmuxi.html` |
| `/minecraft.html` | `/apps/minecraft.html` |
| `/codechat.html` | `/apps/codechat.html` |
| `/download.html` | `/apps/download.html` |
| `/pornhub.html` | `/apps/pornhub.html` |
| `/index-2026-11.html` | `/archive/index-2026-11.html` |
| `/index-2026-11-27.html` | `/archive/index-2026-11-27.html` |
| `/oldindex.html` | `/archive/oldindex.html` |
| `/造型2.png` | `/archive/sbra-2.svg` |

站内引用统一改成了根路径（`/assets/…`、`/apps/…`），所以页面放在哪一层都不会再算错相对路径。

同时修掉的问题：

- `index.html` 从 90 KB / 1879 行降到 25 KB / 337 行，样式和脚本拆到 `assets/css/home.css`、`assets/js/theme.js`、`assets/js/home.js`，内容原样搬过去，没改写。
- `server.py`（现 `tools/serve.py`）整个文件被一对三引号包住，等于一行可执行代码都没有；已修好，并支持用参数指定端口。
- `download.html` 引用了三个不存在的文件（`cyberpunk.css`、`particles.js`、`neon.js`），已换成真实存在的 `tokens.css`，两个没人调用的脚本标签删掉。
- `.gitignore` 原来写着 6 个页面和 3 个目录，可它们都已经被 Git 跟踪，忽略规则从来没生效过。已改成只忽略真正该忽略的东西。

## 还能再收的

- `media/video/` 两个 mp4 共 89 MB，是仓库体积的主要来源。克隆慢的话可以迁 Git LFS，或者把视频放对象存储、页面里用外链。
- 首页（Material 3）和 `apps/`（旧 tokens.css）是两套设计系统，`assets/css/` 里同时存在两套变量。真要收成一套是个不小的重写。
- `apps/minecraft.html` 没有 `<title>`，`apps/download.html` 里还有重复的 `<meta name="viewport">`。
- `apps/download.html` 的「SilenceFix 下载」按钮是 `href=""`，点了只会刷新页面，得补真实链接。
