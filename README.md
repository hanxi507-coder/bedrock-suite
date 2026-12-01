<p align="center">
  <img src="icons/icon-128.png" width="84" height="84" alt="Bedrock Labs">
</p>

<h1 align="center">Bedrock Labs · 四个工具整合成一个入口</h1>

<p align="center">
  <a href="https://hanxi507-coder.github.io/bedrock-suite/"><img alt="online" src="https://img.shields.io/badge/online-GitHub%20Pages-6366F1"></a>
  <img alt="minecraft" src="https://img.shields.io/badge/Minecraft-Bedrock-34D399">
  <img alt="single file" src="https://img.shields.io/badge/%E5%8D%95%E6%96%87%E4%BB%B6-%E6%97%A0%E5%A4%96%E9%83%A8%E4%BE%9D%E8%B5%96-F59E0B">
</p>

把四个原本各自独立的单文件工具放进同一个入口，共用一套主题与界面缩放；每个模块仍跑在自己的 iframe 里，切走不销毁，切回来还是原来的状态。

| 模块 | 源站目录 | 独立端口 |
| --- | --- | --- |
| 动画叠加 | `bedrock-anim-lab/` | 8765 |
| 几何结构 | `bedrock-geo-lab/` | 8767 |
| 动画查询 | `bedrock-anim-query/` | 8768 |
| 控制器 | `bedrock-ctrl-lab/` | 8769 |

四个源站默认与本仓库**同级**（改动前先各自 `node build.js`，再用 `sync.js` 同步进来）；目录名不同时用参数或环境变量指定源站根目录，见下文「用法」。

整合外壳自己跑在 **8770**：`http://127.0.0.1:8770/`

**线上版本：<https://hanxi507-coder.github.io/bedrock-suite/>**（GitHub Pages，`main` 分支根目录直出）。
线上把同一份 `pages/*.html` 直接内嵌，四个模块显示为「内置」；本地跑时「关于」里给的是上面那四个独立端口。

![桌面截图](preview.png)

## 为什么不合成一个页面

四个站点各自带一整套 CSS 变量、同名 ID（`#list`、`#tree`、`#stage`…）和同名全局函数（`render`、`boot`…），合并就要重写命名空间；`动画查询` 单个产物已经 900 KB+，全塞进一个文件既难维护也拖慢首屏。所以这里做的是**同源 iframe 外壳**：

- 同源 → 外壳可以直接写 `iframe.contentDocument.documentElement.dataset.theme` 和 `.style.zoom`，**四个子站一行代码都不用改**；
- 子站仍可独立访问、独立构建、独立部署；
- 切模块只是隐藏 iframe，滚动位置、选中项、输入框内容都留着。

## 目录

```
bedrock-suite/
  index.html          外壳（站点抽屉、主题、缩放、关于、统一的单行导航）
  server.js           静态服务，默认 8770
  sync.js             从四个源站拷构建产物
  pages/
    anim.html  geo.html  query.html  ctrl.html
    manifest.json     每个模块的标题 / 构建时间 / 大小 / 内容指纹
    avatar.png  bili.png
  preview.png
```

`pages/*.html` 是**产物**，不要手改；要改就去源站改 `app.src.html` 再重新同步。


## 统一的界面与底栏

四个工具共用同一套外观约定，切换时不会有「换了套 UI」的感觉：

- **底栏**：四个站点底部都有 28px 高的信息条（`--bg` 背景 + 顶部 1px 描边，等宽字体 11.5px），左侧是各自的当前状态，右侧是数据来源与作者卡片。
- **作者卡片**：右下角「汉西 · Hancy」头像卡片可以点，弹出「关于」——作者与 B 站、这个工具做什么、数据来源（上游 / 范围 / 构建号）、四合一入口与 GitHub 仓库链接。`Esc` 或点遮罩关闭。
- **站点切换**：四个模块不再各占一个顶部 tab，而是收进左侧抽屉（模块导航条左侧的 ≡，或按 `` ` ``）。默认收起，不占地方。
- **只有一行顶栏**：外壳不再单独占一行。左上角是 ≡（工具列表，品牌之前），右侧依次是界面缩放 / 主题 / 关于（与模块自己的按钮用一段竖线分隔）——这组控件被注入到**模块自己的导航条**里，所以永远只有一行。导航条统一 60px、按钮 30px 高、图标 16px 线性 SVG（`stroke-width:1.75`），动效 280ms 并尊重 `prefers-reduced-motion`；默认深色主题，外壳与四个模块会互相跟随。
- **界面缩放**：导航条右侧的百分比可 80%–150% 缩放，会同时作用到内嵌模块（`zoom` 写在各自的 `<html>` 上）。
- **不出现两套控件**：模块被嵌进来时，它们自己那份同名按钮（界面缩放、主题、关于、右下角作者卡片）会被注入的 `<style id="suite-chrome">` 藏掉，只留注入的 `#suiteBarL`（≡）与 `#suiteBar`（缩放 / 主题 / 关于）（各模块的撤销/重做、导出、重排这类专属按钮照常保留）。

> 几何结构与控制器两个站点原本没有底栏，这次补齐了同款底栏与作者卡片；控制器站原来的 `⟳ ⤢ ◐` 文字按钮也换成了统一的 SVG 图标按钮。
## 部署到 GitHub Pages

```
# 在仓库根目录
node sync.js            # 先同步四个源站的最新构建产物
git add -A && git commit -m "chore: 同步构建产物"
git push origin main    # Pages 会在 30 秒左右重建
```

Pages 设置：`Settings → Pages → Build and deployment` 选 **Deploy from a branch**，分支 `main`、目录 `/ (root)`。
本仓库已按此配置，访问 <https://hanxi507-coder.github.io/bedrock-suite/>。
外壳全部资源走相对路径（`pages/…`），所以放在 `/<repo>/` 子目录下也能正常工作。

## 用法

```bash
# 1) 改完任意源站后，先把源站构建一遍（各站有自己的 build 脚本）
cd bedrock-anim-query && node build.js     # 举例

# 2) 同步到外壳（默认去同级目录找四个源站）
cd ../bedrock-suite && node sync.js
#   ok anim 176 KB · geo 85 KB · query 922 KB · ctrl 207 KB

#    源站不在同级时指定根目录：
#   node sync.js /path/to/sites
#   SUITE_SRC=/path/to/sites node sync.js

# 3) 起服务
node server.js            # 或 node server.js 8771
#   Bedrock Labs → http://127.0.0.1:8770/
```

`sync.js` 会顺手记下每个页面的 `<title>`、`构建 MM-DD HH:MM`（有就记）、字节数和 sha1 前 8 位到 `pages/manifest.json`，方便确认线上跑的是哪一版。

## 外壳里的操作

- 导航条左侧的 ≡（或 `` ` ``）拉开站点抽屉：四个模块的名称、编号与一句话说明都在里面，点一下就切过去并自动收起；数字键 `1`–`4` 也能直接切；`#geo` 这类 hash 可以直接定位到模块。
- 导航条右侧 `100%`：界面缩放 80%–150%（先点开、拖滑块或点 90 / 100 / 125），外壳和四个 iframe 一起缩放。
- 月亮/太阳：切换暗 / 亮主题，同样一次性作用到外壳与所有 iframe；在某个模块里点主题，外壳也会跟着变。
- `关于`：作者、四个模块与端口、数据来源与实现说明（`Esc` 或点遮罩关闭）。
- 状态记在 localStorage：`bedrock-suite.state`（当前模块、抽屉开合）、`.theme`、`.ui`。

## 服务端

`server.js` 只做静态读取：`no-store`、`nosniff`，路径先 `path.resolve` 再校验必须落在本目录内（`..`、`%2e%2e`、`%00` 一律 400/403）。

## License

MIT © 2026 汉西 Hancy，见 [LICENSE](LICENSE)。四个模块的构建产物来自各自仓库（`bedrock-anim-lab` / `bedrock-geo-lab` / `bedrock-anim-query` / `bedrock-ctrl-lab`），数据来自 Mojang 官方的 `bedrock-samples`。
