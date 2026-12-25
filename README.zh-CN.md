# REGULUS Home

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

面向 **Home Assistant** 的可配置 3D 智能家居中控，将可交互户型、家电状态、环境、能源及家庭网络整合在统一的响应式界面中。保留 Home Assistant 原有身份认证、设备集成与权限管理能力，无需额外创建账号或部署服务器。

> **隐私优先。** 开源仓库只包含参数化代码、程序生成的虚构户型和明确标注的演示数据。不包含任何真实家庭模型、照片、设备清单、账单、账号、令牌或网络地址。

## 界面预览

![REGULUS Home 虚构家庭演示](examples/overview-demo.png)

<details>
<summary>移动端预览</summary>

<img src="examples/mobile-demo.png" width="330" alt="虚构移动端界面">

</details>

图片来自独立的模拟数据演示，不代表真实家庭或已连接设备。当前界面主要采用中文，项目提供中英文两套文档。

## 功能特性

| 界面 | 能力 |
| --- | --- |
| 总览 | 已配置及可读取设备、网络连接状态、三维空间、常用设备 |
| 空间 | Three.js WebGL 旋转、缩放、俯视、可点击设备点位，支持本地 GLB 模型 |
| 设备 | 按房间分类、搜索、实体状态、HA 原生详情对话框 |
| 环境 | 配置温湿度、光照等传感器读数与历史趋势 |
| 能源 | 配置电、水、气传感器读数，缺失数据如实显示未知 |
| 网络 | 可配置逻辑连接、节点在线、延迟及丢包等传感器值 |
| 系统 | HA 原生管理入口与当前登录账户 |
| 响应式适配 | PC、平板与移动端布局；WebGL 不可用时显示二维房间轮廓 |

- 运行模块不包含固定家庭设备实体、私网地址、第三方 CDN 依赖或云端凭据。
- 使用原有 HA 会话、状态对象、历史接口和原生详情事件；卡片本身不会自动调用开关、灯具或门锁服务。
- 配置 `monitor_only: true` 可在此卡片中省略该设备的原生详情操作入口，但不能代替 HA 权限管理。
- 通过 Lovelace YAML 配置房间、模型、实体、设备点位、网络节点及逻辑连线。

## 安装指南

### 手动安装

1. 下载 [regulus-home.js](dist/regulus-home.js) 与 [THREE-LICENSE.txt](dist/THREE-LICENSE.txt)。
2. 将文件复制到 Home Assistant 配置目录：

   ```text
   /config/www/regulus-home/regulus-home.js
   /config/www/regulus-home/THREE-LICENSE.txt
   ```

3. 打开 HA 的 **设置 → 仪表盘 → 资源**，添加类型为 **JavaScript 模块** 的资源：

   ```text
   /local/regulus-home/regulus-home.js
   ```

   如看不到资源入口，可在 HA 用户个人资料中启用高级模式。采用 YAML 管理资源的安装可按照现有配置方式，在 `lovelace.resources` 下添加同一路径，类型为 `module`。

4. 新建仪表盘，在**原始配置编辑器**导入 [示例配置](examples/dashboard.yaml)，创建包含 REGULUS Home 卡片的单面板视图。
5. 将所有 `example_*` 实体 ID 替换为自己的 HA 实体；配置房间位置、设备点位及传感器。更新模块版本后刷新浏览器。

默认保留 HA 原生导航。若仅希望展示自定义中控，可明确设置 `hide_native_chrome: true`。卡片提供恢复原生导航的开关；效果受HA前端版本影响，不会修改系统设置。

### 最小配置示例

```yaml
type: custom:regulus-home
title: REGULUS HOME
subtitle: 家庭中控
rooms:
  - id: living
    name: 起居室
    box: [0, 0, 6, 4]
devices:
  - id: lamp
    name: 台灯
    room: living
    group: 照明
    entity: light.example_lamp  # 替换为自己的 HA 实体 ID
    point: [2, 0.8, 2]
environment:
  - id: temperature
    name: 室内温度
    entity: sensor.example_temperature
    icon: temp
    history: true
    days: 1
```

| 参数 | 说明 |
| --- | --- |
| `title`、`subtitle` | 仪表盘品牌及显示标题 |
| `default_page` | `overview`、`space`、`devices`、`environment`、`energy`、`network` 或 `system` |
| `rooms` | 唯一 `id`、名称 `name`、可选 `box: [x,z,width,depth]` 和六位十六进制颜色 `color` |
| `model_url` | 可选本地模型路径 `/local/…/*.glb` 或 `*.gltf`；不指定时根据房间配置生成简化模型 |
| `devices` | `id`、`name`、所属房间 `room`、分组 `group`、`icon`、主要 `entity`、额外 `entities`、三维点位 `point: [x,y,z]`、`model`、`monitor_only` |
| `environment`、`energy` | 指标列表含 `id`、`name`、`entity`、`icon`，可选 `unit`、`history`、`days`（1–90天）；历史为原始实体状态，不计算账单 |
| `network.nodes` | `id`、`name`、`role`，可选 `address`、二元传感器 `entity`、延迟 `latency`、丢包 `loss` |
| `network.links` | 节点ID对，例如 `[gateway, switch]`；逻辑关系需手动配置，并非自动发现 |
| `hide_native_chrome` | 可选，默认 `false` |

可选图标：`home`、`grid`、`device`、`temp`、`energy`、`net`、`settings`、`robot`、`fridge`、`washer`、`fish`、`water`、`gas`、`cloud`。

### 导入自有三维户型

将自己的户型导出为 GLB（建议以米为单位，Y轴向上）。将模型保存在 HA 本地，例如 `/config/www/regulus-home/house.glb`，配置 `model_url: /local/regulus-home/house.glb`，并指定设备在模型世界坐标中的位置。仅允许本地模型路径。房间名称和所属关系由 YAML 配置定义，并非自动分析模型网格生成。请将含个人信息的模型和配置存放在公开仓库之外。

## 本地开发与演示

需要 Node.js 20 或更高版本。

```bash
npm ci
npm run build
npm test
npm run privacy:audit
npm run preview
```

打开预览服务器输出的本地地址。预览界面有黄色 **DEMO ONLY** 标记，使用虚构状态，不连接真实 HA。发布的编译模块不含模拟状态或演示数据生成器。

```text
src/         可编辑源码、样式、配置和三维组件
dist/        独立编译模块与第三方许可
examples/    虚构演示和 Lovelace 配置示例
scripts/     构建、隐私检查与本地预览服务
tests/       配置和状态处理单元测试
```

## 兼容性与限制

- 首个通用发行版保留定制中控的视觉体系和七大菜单，特意排除私人设备绑定、账单读取、摄像头集成、自动化脚本、真实户型与拓扑。
- 独立浏览器测试采用模拟 HA 接口，尚未在各种真实 HA 安装和版本中验证兼容性。WebGL 支持和历史记录保留时间会影响空间及趋势功能。
- 原生详情按 HA 权限运行。本仪表盘不是权限控制层、报警系统或安全控制器，不应作为重要设备唯一的监测手段。
- 请先在 HA 内添加所需集成与传感器。能源页面仅显示实体传感器值，不负责实际计费、推算日用量或供水、供电、燃气平台同步。
- 仅使用可信且自包含的本地 GLTF 模型；不要公开个人户型和配置。
- 浏览器或 HA 更新如影响可选的原生导航隐藏功能，可设置 `hide_native_chrome: false` 或移除自定义资源恢复原生界面。

## 贡献与反馈

欢迎提交 Issue、改进建议或 Pull Request。请提供仪表盘版本、HA 与浏览器版本、复现步骤及**脱敏示例配置**，不要上传私人户型、监控截图、真实网络清单、完整私人 HA 备份或账号凭据。提交变更前运行构建、测试和隐私检查，并验证桌面端及移动端预览。

## 开源许可

采用 [MIT 许可证](LICENSE)。Three.js 同样采用 MIT 许可证，具体见[第三方许可说明](THIRD_PARTY_NOTICES.md)。Home Assistant 是宿主运行环境，并非打包组件。本项目为独立社区项目，不是 Home Assistant 官方产品。
