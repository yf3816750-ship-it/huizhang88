# Epx-Badge PNG 徽章包（映匣可用版）

把 `6otho/EPlayerX-TagStyler` 的 `fusion-tags.json` 改成了映匣能识别的 PNG 版。

## 内容

| 文件 | 说明 |
|---|---|
| `badges/` | 36 枚透明底 PNG，统一高 200px（由 Epx-Badge 等仓库的 SVG 栅格化而来） |
| `fusion-tags.json` | 改好的徽章配置：36 条规则全是 `.png`，`HEVC` / `AVC` 已启用，DDP 与 5.1 换成 Epx-Badge 原版（`dolby-digitalplus-x`、`5.1-6`）以对齐截图 |
| `build.py` | 换图片域名用：`python3 build.py "https://你的图片目录/badges"` 重新生成 `fusion-tags.json` |
| `preview.png` | 36 枚徽章的预览图 |
| `source-fusion-tags.json` | 6otho 原始配置（未改动） |

## 为什么原来只能识别 2 枚

映匣 `Sources/TVCore/BadgePack.swift` 解析时会丢掉 `imageURL` 以 `.svg` 结尾的规则（iOS Image I/O 解不了 SVG）。
原配置 36 条里 34 条是 SVG，只有 `10bit.png`、`8bit.png` 两枚是位图，所以只剩 2 枚。
另外原配置里 `HEVC`、`AVC` 两条 `isEnabled` 是 `false`，本包已打开。

## 使用步骤

1. 把整个 `epx-badges-png` 文件夹传到你的 GitHub 仓库根目录（public）。
2. 用你的用户名/仓库名重新生成 JSON（二选一）：
   - raw：`python3 build.py "https://raw.githubusercontent.com/<用户>/<仓库>/main/epx-badges-png/badges"`
   - jsDelivr（国内一般更快）：`python3 build.py "https://cdn.jsdelivr.net/gh/<用户>/<仓库>@main/epx-badges-png/badges"`
   - 不想跑脚本：直接把 `fusion-tags.json` 里的 `YOUR_GITHUB_USER/YOUR_REPO` 全局替换成你的用户名和仓库名。
3. 把 `fusion-tags.json` 的地址填进映匣：
   - 设置 → 播放标签样式 → **Badge Pack URL**（徽章包地址）
   - raw：`https://raw.githubusercontent.com/<用户>/<仓库>/main/epx-badges-png/fusion-tags.json`
   - jsDelivr：`https://cdn.jsdelivr.net/gh/<用户>/<仓库>@main/epx-badges-png/fusion-tags.json`

## 说明

- 映匣每个视频最多显示 8 枚徽章（`BadgePack.limit = 8`），按配置里 groups 顺序取先命中的。
- `10bit` 用的是 Epx-Badge 原版金色 `10bit.png`；截图里那枚白字「10BIT / COLOR DEPTH」原仓库没有，如需完全一致，把 `badges/10bit.png` 换成你自己裁的图即可。
- 如果托管在自己的服务器/Nginx，只要保证 `badges/` 和 `fusion-tags.json` 都能公网访问，把 base 换成对应地址即可。