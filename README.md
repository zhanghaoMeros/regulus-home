# REGULUS Home

**English** | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A configurable 3D smart-home dashboard for **Home Assistant**. Bring interactive floor plans, device states, climate, energy and network monitoring together in one responsive interface, while keeping Home Assistant's existing authentication, integrations and permissions. No separate account or server is required.

> **Privacy first.** This repository contains configurable code, a procedural fictional floor plan and clearly labeled demo data only. Real household models, photos, device inventories, bills, accounts, tokens and network addresses are not included.

## Preview

![REGULUS Home fictional dashboard preview](examples/overview-demo.png)

<details>
<summary>Mobile preview</summary>

<img src="examples/mobile-demo.png" width="330" alt="Fictional mobile dashboard preview">

</details>

These screenshots use a synthetic fixture, not a real home or connected devices. The current dashboard UI is primarily Chinese; English and Chinese documentation are provided.

## Features

| View | Capabilities |
| --- | --- |
| Overview | Configured and readable devices, network connectivity, 3D space and frequently used devices |
| Space | Interactive Three.js WebGL rotation, zoom, top view, selectable device markers and optional local GLB model |
| Devices | Room grouping, search, entity state and native HA More Info dialogs |
| Environment | Configurable temperature, humidity, light and other sensor values and historical trends |
| Energy | Configurable electricity, water and gas sensor readings; missing readings remain unknown |
| Network | Configured logical links, node connectivity, latency and packet-loss sensor values |
| System | Native Home Assistant administration links and the current signed-in user |
| Responsive layout | Desktop, tablet and mobile layouts; 2D room outlines if WebGL is unavailable |

- The runtime module contains no hard-coded household entities, private addresses, third-party CDN dependency or cloud credentials.
- Uses the existing HA session, state objects, history API and native More Info event. The card itself does not automatically call switch, light or lock services.
- Set `monitor_only: true` to omit native detail actions for a device in this card. This is not a substitute for Home Assistant permissions.
- Rooms, model URLs, entity IDs, markers, network nodes and links are configurable in Lovelace YAML.

## Installation

### Manual installation

1. Download [regulus-home.js](dist/regulus-home.js) and [THREE-LICENSE.txt](dist/THREE-LICENSE.txt).
2. Copy the two files into the Home Assistant configuration directory:

   ```text
   /config/www/regulus-home/regulus-home.js
   /config/www/regulus-home/THREE-LICENSE.txt
   ```

3. Open **Settings → Dashboards → Resources** and add a resource of type **JavaScript module**:

   ```text
   /local/regulus-home/regulus-home.js
   ```

   If Resources is hidden, enable Advanced Mode in your HA user profile. YAML-managed resources can add the same URL under `lovelace.resources` with `type: module` according to the existing HA setup.

4. Create a dashboard and use [examples/dashboard.yaml](examples/dashboard.yaml) in the dashboard's **Raw configuration editor**. It defines a single panel view containing the card.
5. Replace all `example_*` entity IDs with entities from your own HA installation. Configure rooms, marker positions, and sensors for your home. Refresh the browser after changing module versions.

HA navigation remains visible by default. Set `hide_native_chrome: true` only if you want a dashboard-only appearance. The card offers a toggle to restore native navigation; behavior depends on HA's frontend version.

### Minimal configuration

```yaml
type: custom:regulus-home
title: REGULUS HOME
subtitle: Smart home
rooms:
  - id: living
    name: Living room
    box: [0, 0, 6, 4]
devices:
  - id: lamp
    name: Desk lamp
    room: living
    group: Lighting
    entity: light.example_lamp  # Replace with your existing HA entity ID
    point: [2, 0.8, 2]
environment:
  - id: temperature
    name: Indoor temperature
    entity: sensor.example_temperature
    icon: temp
    history: true
    days: 1
```

| Key | Meaning |
| --- | --- |
| `title`, `subtitle` | Dashboard branding and display title |
| `default_page` | `overview`, `space`, `devices`, `environment`, `energy`, `network` or `system` |
| `rooms` | Unique `id`, `name`, optional box `[x,z,width,depth]` and six-digit hex `color` |
| `model_url` | Optional local `/local/…/*.glb` or `*.gltf` path. Otherwise a procedural cutaway is generated from rooms |
| `devices` | `id`, `name`, `room` (room ID), `group`, `icon`, primary `entity`, optional `entities`, `point: [x,y,z]`, `model`, `monitor_only` |
| `environment`, `energy` | Metrics: `id`, `name`, `entity`, `icon`, optional `unit`, `history`, `days` (1–90). History is a raw-state series, not computed billing |
| `network.nodes` | `id`, `name`, `role`, optional `address`, `entity` (binary sensor), `latency`, `loss` |
| `network.links` | Pairs of node IDs, e.g. `[gateway, switch]`. Logical links are manually configured, not automatically discovered |
| `hide_native_chrome` | Optional; defaults to `false` |

Useful icons: `home`, `grid`, `device`, `temp`, `energy`, `net`, `settings`, `robot`, `fridge`, `washer`, `fish`, `water`, `gas`, `cloud`.

### Use your own 3D floor plan

Export your own floor plan as GLB (meter scale and Y-up recommended). Store the asset locally, e.g. `/config/www/regulus-home/house.glb`, configure `model_url: /local/regulus-home/house.glb`, and specify device points in model world coordinates. Only local model URLs are accepted. Room names and grouping come from YAML, not automated mesh analysis. Keep private models and configurations out of public repositories.

## Development and demo

Requires Node.js 20+.

```bash
npm ci
npm run build
npm test
npm run privacy:audit
npm run preview
```

Open the local preview URL printed by the server. The standalone preview has a yellow **DEMO ONLY** banner and uses synthetic fixture states without connecting to HA. The compiled module contains no fixture states or demo generator.

```text
src/         Editable source, styles, configuration and 3D component
dist/        Self-contained compiled resource and third-party license
examples/    Fictional preview and example Lovelace YAML
scripts/     Build, privacy audit and local preview server
tests/       Configuration and state-handling unit tests
```

## Compatibility and limitations

- The first portable release retains the visual system and seven menus of a bespoke HA frontend; household bindings, bill readers, camera integrations, automation scripts, private layouts and topology are intentionally excluded.
- Standalone browser testing uses a simulated HA interface. Compatibility across real Home Assistant installations and versions has not yet been verified. WebGL support and recorder retention affect model and history behavior.
- Native More Info uses the host's permissions. This dashboard is not an access control layer, alarm system or safety controller.
- Integrations and sensors must be configured in Home Assistant first. The generic energy view displays configured sensor values, not utility-specific billing, daily estimates or synchronization.
- Use trusted, self-contained local GLTF assets. Do not publish private configurations or models.
- If HA or browser updates affect optional navigation hiding, set `hide_native_chrome: false` or remove the custom resource to return to native HA.

## Contributing

Issues, suggestions and pull requests are welcome. Include the dashboard version, HA version, browser version, steps to reproduce and a sanitized configuration. Never attach personal floor plans, camera snapshots, real network inventories, full private backups or credentials. Run the build, tests and privacy audit and check desktop and mobile previews before submitting changes.

## License

[MIT](LICENSE). Three.js is distributed under MIT; see [third-party notices](THIRD_PARTY_NOTICES.md). Home Assistant is the host runtime, not a bundled component. REGULUS Home is an independent project, not an official Home Assistant product.
