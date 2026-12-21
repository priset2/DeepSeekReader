# DeepSeekReader

> 对话式小说阅读器 · 1:1 仿 DeepSeek Harness 界面 · 摸鱼友好 · 跨平台桌面应用（macOS / Windows）

不用翻页按钮，而是像和 AI 对话一样发指令来读小说：发「继续」读下一段，发「跳到第 2 章第 5 段」直接跳转，发「搜索 花果山」全文搜索并点击跳转，发「这段讲了什么」「前情回顾」「孙悟空是谁」让 AI 帮你读懂。窗口一失焦就自动伪装成工作对话界面，Esc 一键切换。

![阅读界面](docs/screenshots/reading.png)

## 下载安装

到仓库的 **Releases** 页面下载最新版本：

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| macOS（Apple 芯片） | `DeepSeekReader-1.0.0-mac-arm64.dmg` | M 系列芯片 |
| macOS（Intel） | `DeepSeekReader-1.0.0-mac-x64.dmg` | Intel 芯片 |
| Windows（64 位） | `DeepSeekReader-Setup-1.0.0.exe` | 安装向导，可选安装目录 |

安装包未做商业代码签名，首次打开时：

- macOS：在「应用程序」里**右键 → 打开 → 打开**（或系统设置 → 隐私与安全性 → 仍要打开）。
- Windows：SmartScreen 提示时点「更多信息 → 仍要运行」。

不想安装也可以用浏览器直接打开仓库根目录的 `index.html`，功能与桌面版一致（桌面版额外提供：系统另存为对话框、窗口位置记忆、原生菜单栏、独立图标与单实例运行）。

## 功能一览

**阅读**
- 对话驱动：在输入框发指令就能翻页、跳转、回顾、提问，界面与交互仿 DeepSeek Harness。
- 分段阅读 / 整章阅读两种模式；浅色 / 深色主题；多档字号。
- 智能辅助：当前段摘要与解读、前情回顾、人物介绍、词语解释（原型阶段基于内置规则生成）。
- 全文搜索：搜索全书并在对话里列出命中段落（关键词高亮），点击即可跳转。
- 全书进度：进度面板显示全书百分比与每章每条命令的已读色块，支持点击色块、百分比输入、章节按钮跳转；也支持对话指令「全书进度」「跳到 40%」。
- 书签、批注与笔记，支持按章查看。

![全书进度](docs/screenshots/progress.png)

**书库**
- 书架与多书管理：继续阅读、重命名、隐藏、删除、清空进度、排序。
- 导入格式：TXT（自动识别 UTF-8 / GB18030）、EPUB、Markdown（.md）、HTML、FB2。直接把文件拖进窗口也可以导入。
- 导出：全书 TXT、书签与批注 Markdown、当前阅读日志 JSON、整库备份 JSON；整库备份可再次导入恢复（含伪装会话设置）。

**摸鱼**
- **Esc**：一键切换到伪装界面，再按一次恢复。
- 窗口失焦 / 切到后台时自动伪装（可在设置中关闭）。
- 伪装界面可自定义：在「设置 → 伪装会话设置…」里修改标题、上下文文件和对话内容（格式为 `我：…` / `AI：…`），支持直接导入 DeepSeek 导出的对话 JSON 或普通文本文件，可一键预览、恢复默认。

![摸鱼伪装界面](docs/screenshots/decoy.png)

## 对话指令速查

| 类别 | 示例指令 |
| --- | --- |
| 翻页 | `继续`、`上一段`、`第 5 段`、`下一章`、`上一章`、`打开第二回` |
| 全书 | `全书进度`、`跳到第 2 章第 5 段`、`跳到 40%` |
| 理解 | `这段讲了什么`、`前情回顾`、`孙悟空是谁`、`解释 鸿濛` |
| 查找 | `搜索 花果山`、`书签`、`进度`、`目录` |
| 批注 | `收藏`、`批注 这段写得真好`、`笔记` |
| 书库 | `书架`、`换书 孔乙己`、`管理书库`、`导出全书`、`导出书签`、`备份` |
| 设置 | `整章阅读`、`分段阅读`、`重读本章`、`清空对话`、`使用说明` |

**快捷键**：`Esc` 切换伪装 / 关闭弹层，`空格` 或 `→` 继续，`←` 上一段，`B` 收藏当前段。

## 从源码运行与打包

环境要求：Node.js 22+；重新生成 `index.html` 需要 Python 3。

```bash
npm install          # 安装 Electron 与 electron-builder
# 若首次安装卡在下载 Electron 二进制，可换国内镜像：
# ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ npm install
npm start            # 本地启动桌面应用
npm run smoke        # 快速自检（验证页面、localStorage、IndexedDB）
npm run build:html   # 由 src/template.html + 内置正文重新生成 index.html
npm run dist:mac     # 在 macOS 上打包 dmg / zip（arm64 + x64）
npm run dist:win     # 在 Windows 上打包 NSIS 安装包（x64）
```

**自动发布**：推送 `v*` 标签后，GitHub Actions 会分别在 `macos-latest` 和 `windows-latest` 上构建，并把 `.dmg`、`.zip`、`.exe` 一并附加到同名 GitHub Release：

```bash
git tag v1.0.0 && git push origin v1.0.0
```

## 目录结构

```
.
├─ index.html               # 构建产物：单文件应用（页面 + 样式 + 数据）
├─ electron/
│  ├─ main.js               # 主进程：窗口、app:// 协议、菜单、另存为、窗口状态
│  └─ preload.js            # 向页面暴露只读环境信息 window.desktop
├─ src/
│  ├─ template.html         # 页面与交互源码模板（含 __SEGMENTS_JSON__ 占位）
│  ├─ build.py              # 把内置示例正文注入模板，生成 index.html
│  ├─ raw_ch1.txt           # 内置示例：《西游记》第一回
│  └─ raw_kqj.txt           # 内置示例：《孔乙己》
├─ build/icon.png           # 应用图标（1024×1024）
├─ docs/screenshots/        # 截图
├─ .github/workflows/release.yml
└─ package.json
```

## 说明

- 桌面版加载的是仓库根目录的 `index.html`，页面内针对宿主水印的清理规则保留但无副作用（桌面版本身不含任何水印）。
- 内置页面的标题与界面文案刻意保持与 DeepSeek Harness 一致，用于摸鱼伪装；本项目与 DeepSeek 官方无关。
- 应用未签名，如 macOS 提示「已损坏」而非「无法验证开发者」，可执行：`xattr -dr com.apple.quarantine /Applications/DeepSeekReader.app`。

## License

[MIT](LICENSE)