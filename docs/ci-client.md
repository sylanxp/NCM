# CI 客户端出包通道（方案 A）

本文说明「原版二进制不上仓库、但 CI 要拿到它」这条通道怎么走，以及何时该走它、何时退回手动。

## 1. 通道原理

- 客户端构建的门禁输入是 **原版 `app.asar.orig`**（0.1.89，94,086,394 字节）。
- 按 `.gitignore`（`*.asar.*`）它不进仓库、不进 git 历史。
- 方案 A：把它作为 **私有 draft release 资产** 放在本仓一个固定 tag `build-input` 下。
  - draft release 不出现在公开 releases 列表，仅仓库成员可下载资产。
  - 工作流里 `gh release download build-input --pattern app.asar.orig` 用 `GITHUB_TOKEN` 拉回。
- 门禁：`app.asar.orig` 的 SHA256 硬编码在工作流 `env.ORIG_ASAR_SHA256`，拉回后校验，不等即 `exit 1`。

## 2. 固定哈希

```
app.asar.orig（0.1.89 原版，94,086,394 字节）
SHA256 = 0948369764856B5BA303BB1FB1B74EBB2019B60A58E5BAE35A841ACDEF22430E
```

部署件（A 阶段补丁后 `app.asar`，无换皮，B2 回归门禁目标）实测：

```
SHA256 = EC0D2D947EE4EB68E1A71D39210C747E1F49E3976315E65C5C4FBEFE64FED1C1
```

客户端换皮后（P1–P10 + `branding/ncm.json` 客户端品牌段），重建门禁目标：

```
SHA256 = 3540ee77e7296cd9a72b4ea1bf926b63fb9fb43f79ed05179afe2f4e023a5c55
来源：tools/build-client.mjs --brand branding/ncm.json 两次独立构建同值；
      同一脚本不带 --brand 时仍产出 EC0D2D94…，证明换皮是唯一增量。
包含：10 处补丁 + branding.gen.cjs + main.cjs/tray.cjs 标题读 BRAND + renderer/dist/index.html <title>
      + renderer bundle 159 处 + 主进程/辅助窗口 473 处独立 TMS→NCM
```

## 3. 首次上传（只做一次）

```
cd D:\FQ\_panel_v14\Tms-gost-v14
gh release create build-input --repo sylanxp/NCM --draft \
  --title "build input (do not publish)" --notes "app.asar.orig — 仅作方案 A 构建门禁输入，勿 publish。"
gh release upload build-input "D:\FQ\TMS-0.1.89-portable\resources\app.asar.orig" --repo sylanxp/NCM
```

校验（两边对齐）：

```
gh release view build-input --repo sylanxp/NCM --json isDraft,tagName,assets
# 资产里 app.asar.orig 的 size=94086394，digest=sha256:09483697…（GitHub 自己算的）
```

## 4. 覆盖 / 轮换资产

原版二进制换了（例如官方再发新版，`app.asar.orig` 更新）时，**必须同步改三处**：

1. 重传资产（覆盖同名）：
   ```
   gh release upload build-input "<新的 app.asar.orig 绝对路径>" --repo sylanxp/NCM --clobber
   ```
2. 更新 workflow 的 `env.ORIG_ASAR_SHA256` 为新值。
3. 更新本文第 2 节的哈希与字节数。

## 5. 方案 A vs 手动出包 取舍

| | 方案 A（hosted runner + 私有 draft 资产） | 手动出包（本地 build.cjs + gh release upload） |
|---|---|---|
| 触发 | `workflow_dispatch` 或推 `v*-ncm.*` tag | 人在本机跑 |
| 原版二进制去向 | GitHub 私有 draft release 资产（仓库成员可见） | 只留在本机 |
| 成本 | 私有仓 Free 计划 2,000 分钟/月，Windows 按 2× 计；单次约 4–12 计费分钟 | 0 |
| 适用 | 需要连续出多版、要留 CI 证据 | 偶尔发一版、不想让原版二进制碰 GitHub 任何一层 |
| 当前状态 | 通道已建、门禁已写；B2 未接入（工作流止于门禁校验） | 可用（等 B2 出 build-client.mjs） |

**默认走手动**；只有「需要连续出多版」时才切方案 A。
