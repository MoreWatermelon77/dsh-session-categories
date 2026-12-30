# DSH Session Categories / 会话归类

一个为 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 打造的本地插件：在侧边栏提供 **「原始」** 与 **「归类」** 两个独立模块。**原始** 模块保留 DSH 原生工作区浏览器 UI，让未归类的工作继续留在原始的工作区列表中；**归类** 模块单独展示自定义的工作区归类、工作区内的会话归类以及归入其中的会话。

A local plugin for DeepSeek Harness that keeps the native workspace browser intact and adds a separate categorized view: organize workspaces and their sessions into collapsible custom categories in the sidebar.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 功能

- **原始 / 归类双模块**：侧边栏「工作区」区域顶部常驻切换条。选择「原始」时直接渲染 DSH 原生 `ui-workspace` 工作区浏览器，原生搜索、分组/平铺、排序、拖拽、视图选项和行内操作全部保留；选择「归类」时仅展示已归类的内容。
- **工作区归类**：自定义名称、重命名、折叠/展开、删除。归类只保存已归入的工作区。
- **会话归类**：每个工作区独立维护自己的会话归类，可自定义名称、重命名、折叠/展开、删除。归类模块按「工作区归类 → 工作区 → 会话归类 → 会话」嵌套展示。
- **右键 / ⋯ 菜单归类**：在工作区或会话的原生上下文菜单中提供 **归入工作区归类 ▸**、**归入会话归类 ▸** 子菜单，以及管理工作区/会话归类的入口；原生重命名、删除、置顶、归档、分叉等操作保留。
- **管理抽屉**：点击侧边栏底部的 **会话归类** 打开，可新建、重命名、删除归类，并在行内选择器中移动/移出成员。抽屉与归类模块共用同一份数据并实时同步。
- **界面**：浅色 / 深色主题、键盘导航与焦点回退、折叠栏模式、国际化文案（简体中文 / English）。
- **纯本地、零第三方运行时依赖**：归类数据保存在插件目录的 `state/categories.json`，不访问外部网络，不读取或写入凭据。

## 两个模块

```text
[原始]  DSH 原生工作区浏览器 UI
  ├─ ws-alpha（可折叠）
  │  ├─ 会话 A
  │  └─ 会话 B
  ├─ ws-beta（可折叠）
  │  └─ 会话 C
  ├─ 未分组会话（不隶属于任何工作区的会话）
  └─ 已归档会话

[归类]  只显示已归类内容
  ├─ 重点开发（工作区归类，可折叠）
  │  └─ ws-alpha（工作区，可折叠）
  │     ├─ 登录与支付（会话归类，可折叠）
  │     │  └─ 会话 A
  │     └─ 文档整理（会话归类，可折叠）
  │        └─ 会话 B
  └─ 公司项目（工作区归类，可折叠）
     └─ ws-gamma
```

- **原始模块**：DSH 原生 `WorkspaceBrowser`。未归类的工作直接留在原生列表中。
- **归类模块**：只显示自定义的工作区归类、归入其中的工作区，以及这些工作区里已归入会话归类的会话。未归类的项留在原始模块中，并按 DSH 原始方式保存和展示。
- **不再有「未归类工作区」分区**：未归类的工作区不会写入 `categories.json`，也不会在归类模块或管理抽屉中单独列出。

## 删除规则

- **删除工作区归类**：弹出确认框，只提供「删除归类并释放工作区」。归类被移除，其中的工作区回到原始工作区列表；工作区注册、目录和会话都不会被删除。
- **删除会话归类**：弹出确认框，标题标明所属工作区，并让用户选择：
  - **仅删除归类**：归类被移除，其中的会话释放回所属工作区，会话内容不变。
  - **删除全部会话（归档，可恢复）**：通过 DSH 的归档实现；归类中尚未归档的会话会被归档（运行中的会话先停止），随后移除归类。归档会保留会话记录与本地文件，可在 DSH 的已归档会话中恢复。
- 删除工作区归类不提供「删除工作区」选项；删除会话归类不会删除工作区。

## 安装

1. 从本仓库获取源码（`git clone` 或下载 ZIP）。
2. 打开 DSH 的 **插件 / Plugins** 页面，点击 **添加插件 / Add plugin**，选择本仓库的 `plugins/dsh-session-categories` 目录。
3. 确认「会话归类 / Session categories」处于启用状态。
4. 刷新 DSH 窗口或重开会话，侧边栏「工作区」区域顶部即出现 **原始 / 归类** 切换条。

## 使用

1. 在侧边栏「工作区」标题下切换到 **归类** 模块；在 **原始** 模块中可继续使用 DSH 原生工作区列表。
2. 在原始模块的工作区行上右键（或点击行内 **⋯**），选择 **归入工作区归类 ▸**，再选择已有归类；若还没有归类，先点击 **管理工作区归类…** 新建。
3. 在归类模块中展开归类与工作区；在会话行上右键或点击 **⋯**，选择 **归入会话归类 ▸** 把会话放进当前工作区的某个会话归类。
4. 点击归类标题折叠或展开。点击侧边栏底部的 **会话归类** 打开管理抽屉，可重命名、删除归类或批量移动成员。

## 兼容性与限制

- 当前针对 DSH `0.3.0-rc.5` 开发（`engines.dsh: ^0.3.0-rc.5`）。
- 归类模块使用插件自带的紧凑列表，不渲染 DSH 原生行内插槽（如 `sidebar.session.row.trailing` 的第三方内容），但保留 DSH 原生上下文菜单（重命名、删除、置顶、归档、分叉等）和新建/打开会话。
- 一个工作区、一个会话各自最多属于一个同级归类；不支持嵌套归类。
- 归类模块仅显示普通非空会话：空白新会话只在它是当前会话时显示，子代理会话与侧边会话不显示；已归类但已归档的会话不出现在归类模块中，可在原始模块的归档视图中查看。
- 不隶属于任何工作区的会话只在原始模块中显示，不能加入会话归类。

## 验证

在 DSH `0.3.0-rc.5` 下使用仓库自带测试做存储层验证：

```powershell
node --test plugins/dsh-session-categories/tests/core.test.mjs
node --check plugins/dsh-session-categories/index.js
node --check plugins/dsh-session-categories/client.js
```

核心测试覆盖状态归一化、重名/非法数据处理、原子写入、过期修订冲突与并发写入串行化。界面行为请以实际运行的 DSH 为准。

## 项目结构

```text
.
├─ plugins/
│  └─ dsh-session-categories/     可安装的 DSH Bundle
│     ├─ index.js                 Host 入口：同源状态 API
│     ├─ lib/core.js              归类数据归一化与原子存储
│     ├─ client.js                Web 客户端（侧边栏模块、抽屉、样式）
│     ├─ cordis.patch.yml         Bundle patch
│     ├─ locale/{zh,en}.json      插件管理页元数据
│     ├─ icon.svg                 原创图标
│     ├─ tests/core.test.mjs      核心测试
│     ├─ README.md                完整插件文档
│     ├─ LICENSE                  MIT
│     └─ package.json             DSH Bundle 清单
├─ LICENSE                        MIT
├─ README.md
└─ .gitignore
```

运行时生成的 `plugins/dsh-session-categories/state/` 不纳入版本控制，其中包含当前机器的归类数据。

## 许可

[MIT](LICENSE)。
