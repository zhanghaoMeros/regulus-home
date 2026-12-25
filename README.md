# REGULUS Home

**A configurable 3D smart-home dashboard for Home Assistant.** Interactive spaces, device status, environment, energy and network monitoring in one responsive interface.

面向 Home Assistant 的独立家庭中控卡片：把可旋转的三维空间、设备、环境、能源和家庭网络整合到一个界面。保留 Home Assistant 原生认证、设备集成和管理能力，不需要另建账户或服务器。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Privacy first / 隐私优先**：开源版本只包含参数化代码、程序生成的虚构房间和明确标注的演示数据。不包含真实家庭布局、设备资料、账单、照片、账号、令牌或网络地址。公开版与私人部署独立维护。

## Preview / 界面预览

![REGULUS Home fictional UI preview](examples/overview-demo.png)

<details><summary>Mobile preview / 移动端示例</summary>

<img src="examples/mobile-demo.png" width="330" alt="Fictional mobile UI preview">

</details>

*The screenshot is generated using the standalone synthetic UI fixture. It does not depict a real home or connected devices.*

## Features / 功能

| 界面 | 能力 |
|---|---|
| **总览** | 已配置设备、可读取设备、网络连接状态、3D 户型、常用设备 |
| **空间** | Three.js WebGL 旋转、缩放、顶视图、可点击设备点位；支持自己的本地 GLB |
| **设备** | 房间分类、搜索、实体状态、原生 HA 详情对话框 |
| **环境** | 可配置温湿度、光照等传感器及历史数值趋势 |
| **能源** | 可配置电、水、气读数；无数据明确显示，不虚构日用量或账单 |
| **网络** | 配置定义的逻辑连接、节点在线状态、延迟、丢包等实体值 |
| **系统** | Native Home Assistant 管理入口与当前登录账户 |
| **适配** | 桌面和移动布局；WebGL 不可用时显示二维房间轮廓 |

- No hard-coded household entity IDs, IP addresses, external CDN or injected cloud credentials in the runtime module.
- Uses the existing Home Assistant session, state objects, history API and native More Info event. The card itself does not call switch/light/lock control services automatically.
- Set `monitor_only: true` to omit native detail actions on controllable entities from this card (not a substitute for HA permissions).
- Room geometry, local model path, entity IDs, marker coordinates, nodes and logical links are fully configurable in Lovelace YAML.

## Installation / 安装

### Manual installation (recommended)

1. Download `dist/regulus-home.js` and `dist/THREE-LICENSE.txt` from this repository. If building from source, follow the Development section below.
2. Copy these files into your Home Assistant configuration directory, for example:

   ```text
   /config/www/regulus-home/regulus-home.js
   /config/www/regulus-home/THREE-LICENSE.txt
   ```

3. In Home Assistant, open **Settings → Dashboards → Resources**, add a JavaScript Module resource:

   ```text
   /local/regulus-home/regulus-home.js
   ```

   If Resources is hidden, enable Advanced Mode in your HA user profile. YAML-managed resources can instead add the same URL under `lovelace.resources` with `type: module` following your existing HA configuration.
4. Create a dashboard and use the sample [dashboard configuration](examples/dashboard.yaml) in its **Raw configuration editor**. The example creates one panel view containing REGULUS Home.
5. Replace all `example_*` entity IDs with your own entities. Select device/room coordinates and sensor sources appropriate to your house. Refresh the browser after changing module versions.

The default card keeps HA navigation visible. If you want the dashboard-only appearance, explicitly set `hide_native_chrome: true`; the card offers a toggle for restoring the original navigation. Native navigation DOM varies between HA versions, so this optional feature is best-effort and will not change system settings.

### Configuration / 配置

Minimal card YAML:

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
    entity: light.example_lamp   # Replace with an existing HA entity ID
    point: [2, 0.8, 2]
environment:
  - id: temperature
    name: 室内温度
    entity: sensor.example_temperature
    icon: temp
    history: true
    days: 1
```

| Key | Meaning |
|---|---|
| `title`, `subtitle` | Dashboard brand and display title |
| `default_page` | `overview`, `space`, `devices`, `environment`, `energy`, `network` or `system` |
| `rooms` | List of unique `id`, `name`, optional `box: [x,z,width,depth]` and six-digit hex `color` |
| `model_url` | Optional self-hosted `/local/…/*.glb` or `*.gltf` path. When unset, a procedural cutaway model is generated from rooms |
| `devices` | `id`, `name`, `room` (room ID), `group`, `icon`, primary `entity`, optional `entities`, `point: [x,y,z]`, `model`, `monitor_only` |
| `environment`, `energy` | Metric list: `id`, `name`, `entity`, `icon`, optional `unit`, `history` and `days` (1–90). History is a raw-state series, not computed billing. |
| `network.nodes` | `id`, `name`, `role`, optional `address`, `entity` (binary sensor), `latency`, `loss` |
| `network.links` | Logical connections as pairs of node IDs, e.g. `[gateway, switch]`. These are not automatically discovered. |
| `hide_native_chrome` | Optional, defaults to false. |

Useful icons: `home`, `grid`, `device`, `temp`, `energy`, `net`, `settings`, `robot`, `fridge`, `washer`, `fish`, `water`, `gas`, `cloud`.

### Use your own floor plan / 导入自有三维模型

Export your **own** floor plan as GLB (metre scale recommended, Y up). Store it locally, e.g. `/config/www/regulus-home/house.glb`, configure `model_url: /local/regulus-home/house.glb` and supply each device point in GLB world coordinates. Only local model URLs are accepted. Room labels/room grouping come from the YAML, not from automated mesh analysis. Keep models and configs containing private information outside this repository.

## Development / 开发与演示

Requires Node.js 20+.

```bash
npm ci
npm run build
npm test
npm run privacy:audit
npm run preview
```

Open the local preview URL printed by the server. The preview has a yellow **DEMO ONLY** banner, uses only synthetic fixture states and does not connect to a real HA. The shipped `dist/regulus-home.js` contains no fixture state values and no demo data generator.

```text
src/         Editable source, styles, configuration and 3D component
dist/        Self-contained compiled resource and third-party license
examples/    Fictional preview and example Lovelace YAML
scripts/     Build and local preview server
tests/       Configuration/state handling unit tests
```

## Compatibility & limitations / 兼容性与限制

- This is the first portable open-source release derived from a bespoke private HA frontend. The visual system and seven menus have been retained, but the household-specific bindings, bill readers, camera integrations, automation scripts, real 3D models and topology are intentionally excluded.
- The standalone browser preview and its simulated HA interface are separate from the live HA installation. This release's actual integration compatibility across HA versions has not yet been verified; WebGL availability and recorder retention affect model/history behavior.
- Native More Info opens only through the host's normal permission model. This dashboard is not an access control layer, alarm system or safety controller. Do not rely on it as the only way to monitor safety-critical equipment.
- No platform API keys or utilities are auto-configured. Add integrations and sensors through Home Assistant first. Energy displays sensor values; monthly totals, pricing, bills and utility-specific sync are outside the generic module.
- HA config permissions are authoritative. Do not put private entity/config files or private model assets in your public GitHub repository. Custom local GLTF assets should be trusted and self-contained.
- Browser or HA updates may affect optional native navigation hiding; if necessary set `hide_native_chrome: false` or remove that resource to return to native HA.

## Contributing / 贡献

Issues, suggestions and pull requests are welcome. Please include the dashboard version, HA and browser versions, concise reproduction steps, and a **sanitized** sample configuration. Never attach account credentials, real network inventories, personal floor plans, camera snapshots, addresses or full private HA backups. For changes, run `npm run build` and `npm test`, and verify desktop/mobile preview before submitting.

## License / 许可

[MIT](LICENSE). Three.js is distributed under the MIT license; see [third-party notices](THIRD_PARTY_NOTICES.md). Home Assistant is the host runtime, not a bundled component. This is an independent project, not an official Home Assistant product.
