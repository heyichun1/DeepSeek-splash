# dsh-splash — DeepSeek Harness 4 秒开屏动画

一个 DeepSeek Harness（DSH）客户端插件：每次启动应用时，在整个窗口上播放 4 秒开屏动画。

## 效果

- 0.0s　主题底色 + 淡蓝光晕铺满全屏
- 0.0–0.9s　中心出现「旋转圆环 + 四角星」标记，放大淡入
- 0.25–1.3s　`DeepSeek Harness` 文字出现，字距由宽收拢
- 0.35–4.0s　下方进度条从左走到右
- 3.4–4.0s　整体淡出，满 4 秒卸载

## 行为

| 项目 | 说明 |
|---|---|
| 时长 | 4 秒（淡出 0.6 秒） |
| 跳过 | 点击任意位置，或按 `Esc` / `Enter` / `空格` |
| 频率 | 每次启动应用播放一次；F5 刷新页面不重播 |
| 主题 | 只使用 DSH 主题变量 `--dsw-alias-*`，浅色/深色自动适配 |
| 系统“动画效果”关闭时 | **仍然完整播放 4 秒动画**（见下方说明） |
| 交互 | 动画期间接管鼠标和键盘焦点，底层控件点不到、Tab 不会跑出去 |

> **为什么不等同于 `prefers-reduced-motion`**：Windows 关闭“动画效果”（`MinAnimate=0`）时，Chromium 会报告 `prefers-reduced-motion: reduce`。v1.0.0 曾据此把动画缩短到 0.9 秒并停掉 CSS 动画，结果在关闭动画效果的电脑上几乎看不到开屏。本插件是用户主动安装的装饰，所以 v1.0.1 起不再缩短，始终播放完整 4 秒。若需要服从系统设置，可以自行改回。

## 安装

### 从本地目录

```sh
dsh plugin --profile desktop add "link:/绝对路径/dsh-splash-4s"
```

或在 DSH 的 **插件 → 添加插件** 里选择本地目录。

### 从 GitHub

在 DSH 的 **插件 → 添加插件** 里粘贴：

```
github:heyichun1/DeepSeek-splash
```

或命令行：

```sh
dsh plugin --profile desktop add "github:heyichun1/DeepSeek-splash"
```

## 文件结构

```
index.js           Host 半个插件（空实现，渲染在 Client）
client.js          Client 组件：通过 window.__ModuleLoader__.load 注册
cordis.patch.yml   插件行声明
locale/en.json     英文标题/描述
locale/zh.json     中文标题/描述
icon.svg           插件图标（36×36 原创 SVG）
LICENSE            MIT
```

## 实现说明

- 注册在 DSH 的 `shell.overlay` 插槽（root 作用域、最顶层、点击穿透层），占位 `id: dsh-splash`，`order: -100`。
- 因该层默认点击穿透，覆盖层自己设置了 `pointer-events: auto`，动画结束后组件卸载。
- 「是否播过」标记放在 `window.__dshSplashPlayed`（进程内存），**不用 sessionStorage** —— Electron 会把 sessionStorage 持久化到磁盘，导致重启后误判为已播。
- 通过 `performance.getEntriesByType('navigation')[0].type === 'reload'` 识别 F5 刷新，刷新不重播。
- 没有修改 DSH 应用本体（`app.asar`），DSH 升级不影响。

## 已知限制

- 动画从 Web 界面第一帧开始，**覆盖不到**窗口标题栏出现前 Electron 自身的白屏启动阶段（那属于外壳，插件碰不到）。
- 多个窗口各自独立播放一次。
- 在 DSH Desktop 0.3.0-rc.3 上安装并激活过；实时插槽检查确认 `dsh-splash` 处于 active。

## License

MIT
