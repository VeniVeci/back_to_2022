# back-to-2022

一键关闭 AI。

把搜索、GitHub、Notion、Office 暂时调回没有 AI 打扰的状态。

`back-to-2022` 是一个轻量浏览器插件。

它不是反对 AI，也不是复古玩具，而是给现代互联网加一个 `Off` 开关：当你只想查资料、看代码、写文档时，先把那些 AI 入口、AI 助手、AI 总结按钮关掉，让页面重新安静下来。

## 效果预览

关闭前

<img src="assets/google-before.png" alt="Google before" width="860" />

关闭后

<img src="assets/google-after.png" alt="Google after" width="860" />

## 为什么做这个

很多工作流页面已经默认把 AI 放到最显眼的位置：

- 搜索页出现 `AI 模式`
- 文档工具里到处是 `Ask AI`
- 代码平台默认推荐 `Copilot`

很多时候，我们不是不想用 AI，而是这一次只是想安静地完成手头工作。

`back-to-2022` 做的事情很简单：

- 一键隐藏常见 AI 入口
- 不重排网站主结构
- 按站点独立开关
- 让你暂时回到更克制的互联网界面

## 当前支持

- Google Search
- GitHub
- Notion
- Microsoft 365

当前版本是一个可运行的 MVP：

- Chrome / Edge Manifest V3 扩展
- 总开关 + 分站点开关
- 使用“静态选择器 + 关键词识别”的混合规则隐藏常见 AI 入口

## 项目结构

```text
.
|-- assets/
|-- manifest.json
|-- content.js
|-- popup.html
|-- popup.css
|-- popup.js
`-- docs/
    `-- plans/
```

## 快速开始

目前是开发预览版，可通过“加载已解压扩展”直接体验。

1. 下载或克隆本仓库
2. 打开 Chrome 或 Edge 扩展管理页
3. 开启“开发者模式”
4. 选择“加载已解压的扩展程序”
5. 选中当前项目目录
6. 打开 Google、GitHub、Notion 或 Microsoft 365 测试效果

Chrome:

- `chrome://extensions/`

Edge:

- `edge://extensions/`

## 设计原则

首版只做减法，不做重排：

- 隐藏 AI 按钮、AI 入口、AI 助手相关模块
- 尽量不碰原站点主布局
- 允许按站点独立开关

这意味着它会很轻，也意味着规则需要持续迭代。不同页面结构变化很快，当前版本更适合作为一个有方向感的开源起点。

## Roadmap

- 为每个站点补更稳定的选择器与回归测试样例
- 增加命中统计，让用户知道今天隐藏了多少 AI 元素
- 增加“仅工作时开启”的场景模式
- 支持更多中文社区常用站点
- 提供 Chrome Web Store / Edge Add-ons 安装版本

## Contributing

如果你发现某个站点还有 AI 入口没有被隐藏，欢迎提 issue 或直接提 PR。

最有帮助的反馈包括：

- 页面链接
- 截图
- 没有被隐藏的按钮或模块名称
- 对应元素的 HTML 片段
