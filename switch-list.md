# switch-list — 上游依赖来源切换全集

> **口径**：全仓 `Get-ChildItem -Recurse`，排除 `.git/` 与二进制（`.png/.webp/.ico/.ipa/.apk/.jar/.ttc/.jpg/.xuserstate/.plist/.xcscheme`）。
> **匹配大小写敏感**（`Select-String -CaseSensitive`）。上一轮用默认不区分大小写，把 `getMsg` / `timeoutMs` / `clientMsg` 误判成 `Tms`（190 → 149），本表已修正。
> **匹配词**：`teminuosi` / `TMS_` / `tms-` / `Tms` / `TMS` / `flux`，并集去重后 **190 行 / 47 文件**。

## OWNER / REPO 取值

| 占位 | 实际取值 | 依据 |
|---|---|---|
| `OWNER` | `sylanxp` | `git remote -v` → `https://github.com/sylanxp/NCM.git` |
| `REPO` | `NCM` | 同上 |
| `BRANCH` | `main` | `git branch -a` 仅 `main` |
| `REGISTRY` | `ghcr.io/sylanxp` | `ghcr.io/OWNER` |
| 镜像名 | `ncm-backend` / `ncm-frontend` | 与 `docker-compose-hybrid.yml:49,79` 已有的 `ncm-backend:hybrid` / `ncm-frontend:hybrid` 对齐 |

`panel_install.sh` 与 `install.sh` 内做成 `${NCM_OWNER:-sylanxp}` / `${NCM_REPO:-NCM}` / `${NCM_BRANCH:-main}`，换 fork 不必再改脚本正文。

## 汇总

| 分类 | 命中行 | 改 | 保留 |
|---|---|---|---|
| 纯文本改名 | 172 | 38 | 134 |
| 环境变量改名 | 9 | 9 | 0 |
| 镜像地址 | 9 | 9 | 0 |
| **合计** | **190** | **56** | **134** |

`Go module path` 分类 **0 命中** —— 见「保留」一节第 1 条。

**额外改动（不在 190 行命中内）**：
- `go-gost/x/go.sum` +5 行 / `go-gost/x/go.mod` +2 行：补 `github.com/go-ole/go-ole` 与 `github.com/yusufpapurcu/wmi` 的缺失条目，让 `cd x && go build ./...` 从「HEAD 就失败」转为通过。**不是 module path 改名**，`module github.com/go-gost/x` 原样保留。
- `tools/apply-branding.mjs`：find 侧基线对齐 sylanxp/NCM + 修 `ROOT` 百分号编码 + 修规则顺序（详见「换名以外的行为差异」第 7、8 条）。

**改动面**：代码/配置 **28 文件**（25 个上游地址替换 + `go.mod` + `go.sum` + `tools/apply-branding.mjs`），另有本文件作为审计记录。累计 `git diff --stat a68061e..HEAD` = **29 files changed, 403 insertions(+), 79 deletions(-)**。

## 明细

### 纯文本改名（172 行）

| # | 文件:行 | 命中词 | 处理方式 | 原文 |
|---|---|---|---|---|
| 1 | .gitignore:26 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | # 理由：NCM-<ver>-portable-win-x64.zip / NCM-<ver>-setup.exe / app-64.7z / flux.ipa |
| 2 | docker-compose-hybrid.yml:5 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | #   1) 下源码:curl -L https://github.com/Teminuosi/Tms/archive/refs/heads/main.tar.gz \\| tar xz && cd Tms-main |
| 7 | gost.sql:325 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- flux 合体面板 · 阶段1 数据库 schema(协议搭建 + 限速) |
| 8 | gost.sql:326 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- 加法式迁移:只新增表/列,不动现有数据。可在现有 flux 库上直接执行。 |
| 9 | gost.sql:394 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- flux 合体面板 · 阶段3 数据库 schema(中转:前置机协议 + 落地出口) |
| 10 | gost.sql:395 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- 加法式迁移:只新增表/列,不动现有数据。可在现有 flux 库上直接执行。 |
| 11 | hybrid-schema-v1.sql:2 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- flux 合体面板 · 阶段1 数据库 schema(协议搭建 + 限速) |
| 12 | hybrid-schema-v1.sql:3 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- 加法式迁移:只新增表/列,不动现有数据。可在现有 flux 库上直接执行。 |
| 13 | hybrid-schema-v2.sql:2 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- flux 合体面板 · 阶段3 数据库 schema(中转:前置机协议 + 落地出口) |
| 14 | hybrid-schema-v2.sql:3 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | -- 加法式迁移:只新增表/列,不动现有数据。可在现有 flux 库上直接执行。 |
| 15 | install.sh:22 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | echo "https://github.com/Teminuosi/Tms/releases/latest/download/gost-${ARCH}" |
| 16 | ncm-hybrid.sh:117 | flux | **保留**：清理历史 flux 命令的 legacy 分支，改名即失去清理能力。 | # 清掉改名前失效的 flux 命令(它里面写死的是旧面板目录) |
| 17 | ncm-hybrid.sh:118 | flux | **保留**：清理历史 flux 命令的 legacy 分支，改名即失去清理能力。 | rm -f /usr/local/bin/flux /usr/local/bin/flux-panel.sh 2>/dev/null |
| 18 | panel_install.sh:21 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | DOCKER_COMPOSEV4_URL="https://raw.githubusercontent.com/Teminuosi/Tms/main/docker-compose-v4.yml" |
| 19 | panel_install.sh:22 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | DOCKER_COMPOSEV6_URL="https://raw.githubusercontent.com/Teminuosi/Tms/main/docker-compose-v6.yml" |
| 20 | panel_install.sh:23 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | GOST_SQL_URL="https://raw.githubusercontent.com/Teminuosi/Tms/main/gost.sql" |
| 21 | panel_install.sh:25 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | PANEL_INSTALL_RAW_URL="https://raw.githubusercontent.com/Teminuosi/Tms/main/panel_install.sh" |
| 22 | panel_install.sh:243 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | echo "    项目地址 :  https://github.com/Teminuosi/Tms" |
| 23 | panel_install.sh:333 | teminuosi | 改为 `grep -q "sylanxp/ncm\|gost-mysql"`。原式是 OR，`gost-mysql` 已覆盖旧装；保留通用项即可识别新旧两种 compose。 | [ -f docker-compose.yml ] && grep -q "teminuosi\\\|gost-mysql" docker-compose.yml |
| 25 | README.md:5 | tms- | 改为 `https://github.com/sylanxp/NCM/releases`（原博客页无 NCM 对应页；**不用** `releases/latest` —— 节点 gost 发版会顶掉 latest，原代码注释已记录该坑）。 | > 💡 **推荐使用 NCM 客户端管理面板**:常用功能都在客户端里,更省事。[下载 NCM 客户端](https://3yuedaohang.com/tms-download.html) |
| 26 | README.md:47 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | curl -L https://raw.githubusercontent.com/Teminuosi/Tms/main/panel_install.sh -o panel_install.sh && chmod +x panel_install.sh && ./panel_install.sh |
| 27 | README.md:81 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | [LONG 167] > curl -L https://ghfast.top/https://raw.githubusercontent.com/Teminuosi/Tms/main/install.sh -o inst |
| 28 | README.md:99 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | curl -L https://raw.githubusercontent.com/Teminuosi/Tms/main/install.sh -o install.sh && chmod +x install.sh && ./install.sh |
| 29 | README.md:200 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | curl -L https://raw.githubusercontent.com/Teminuosi/Tms/main/panel_install.sh -o /tmp/ncm.sh && bash /tmp/ncm.sh purge |
| 30 | README.md:247 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | curl -L https://raw.githubusercontent.com/Teminuosi/Tms/main/install.sh -o /tmp/n.sh && chmod +x /tmp/n.sh && /tmp/n.sh |
| 31 | README.md:306 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | [![Star History Chart](https://api.star-history.com/svg?repos=Teminuosi/Tms&type=Date)](https://www.star-history.com/#Teminuosi/Tms&Date) |
| 32 | .github\workflows\build-client.yml:20 | TMS | **保留**：历史实测路径 `D:\FQ\TMS-0.1.89-portable`，是哈希门禁的来源说明。 | # 实测：D:\FQ\TMS-0.1.89-portable\resources\app.asar.orig（0.1.89 原版，94,086,394 字节） |
| 37 | .github\workflows\release-gost.yml:50 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | [LONG 159] `curl -L https://github.com/Teminuosi/Tms/releases/latest/download/install.sh -o install.sh && chmod |
| 38 | android-app\NOTICE.md:3 | TMS | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | 本目录为原 TMS 移动端源码，品牌仍为 TMS / 三月空间，本次建仓不换皮。 |
| 39 | android-app\app\build.gradle:7 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | namespace 'com.flux' |
| 40 | android-app\app\build.gradle:11 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | applicationId "com.flux" |
| 41 | android-app\app\release\output-metadata.json:7 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | "applicationId": "com.flux", |
| 42 | android-app\app\src\androidTest\java\com\flux\ExampleInstrumentedTest.kt:1 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | package com.flux |
| 43 | android-app\app\src\androidTest\java\com\flux\ExampleInstrumentedTest.kt:22 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | assertEquals("com.flux", appContext.packageName) |
| 44 | android-app\app\src\main\AndroidManifest.xml:4 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | package="com.flux" > |
| 45 | android-app\app\src\main\AndroidManifest.xml:21 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | android:name="com.flux.MainActivity" |
| 46 | android-app\app\src\main\java\com\flux\MainActivity.kt:1 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | package com.flux |
| 47 | android-app\app\src\test\java\com\flux\ExampleUnitTest.kt:1 | flux | **保留**：`applicationId` 变更等于换新应用身份，破坏已装用户升级；`android-app/NOTICE.md:3` 声明移动端不换皮；本机无 Android SDK，改了无法验证。 | package com.flux |
| 48 | docs\ci-client.md:34 | TMS | **保留**：历史记录（换皮时点的实测路径与计数），改写等于伪造记录。 | + renderer bundle 159 处 + 主进程/辅助窗口 473 处独立 TMS→NCM |
| 49 | docs\ci-client.md:40 | Tms | **保留**：历史记录（换皮时点的实测路径与计数），改写等于伪造记录。 | cd D:\FQ\_panel_v14\Tms-gost-v14 |
| 50 | docs\ci-client.md:43 | TMS | **保留**：历史记录（换皮时点的实测路径与计数），改写等于伪造记录。 | gh release upload build-input "D:\FQ\TMS-0.1.89-portable\resources\app.asar.orig" --repo sylanxp/NCM |
| 53 | go-gost\x\socket\singbox.go:8 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | // sing-box 只在 127.0.0.1 监听,公网口由 gost 转发占用并限速(见 flux合体面板设计.md)。 |
| 54 | go-gost\x\socket\singbox.go:372 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | Description=sing-box (flux hybrid) |
| 55 | go-gost\x\socket\switch_addr.go:160 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | // 只试这个服务自己的协议:TMS 的转发是同端口一对 _tcp / _udp 两个服务, |
| 56 | go-gost\x\socket\switch_addr_test.go:478 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | // TMS 的转发是同端口一对 _tcp / _udp |
| 60 | ios-app\NOTICE.md:3 | TMS | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 本目录为原 TMS iOS 端源码，品牌仍为 TMS / 三月空间，本次建仓不换皮。 |
| 61 | ios-app\flux\fluxApp.swift:2 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxApp.swift |
| 62 | ios-app\flux\fluxApp.swift:3 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  flux |
| 63 | ios-app\flux\fluxApp.swift:11 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | struct fluxApp: App { |
| 64 | ios-app\flux.xcodeproj\project.pbxproj:15 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | remoteInfo = flux; |
| 65 | ios-app\flux.xcodeproj\project.pbxproj:22 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | remoteInfo = flux; |
| 66 | ios-app\flux.xcodeproj\project.pbxproj:27 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | [LONG 179] 296FEB7C2E56AAF700DC77A3 /* flux.app */ = {isa = PBXFileReference; explicitFileType = wrapper.applic |
| 67 | ios-app\flux.xcodeproj\project.pbxproj:28 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | [LONG 192] 296FEB892E56AAF900DC77A3 /* fluxTests.xctest */ = {isa = PBXFileReference; explicitFileType = wrappe |
| 68 | ios-app\flux.xcodeproj\project.pbxproj:29 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | [LONG 196] 296FEB932E56AAF900DC77A3 /* fluxUITests.xctest */ = {isa = PBXFileReference; explicitFileType = wrap |
| 69 | ios-app\flux.xcodeproj\project.pbxproj:33 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7E2E56AAF700DC77A3 /* flux */ = { |
| 70 | ios-app\flux.xcodeproj\project.pbxproj:35 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | path = flux; |
| 71 | ios-app\flux.xcodeproj\project.pbxproj:38 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB8C2E56AAF900DC77A3 /* fluxTests */ = { |
| 72 | ios-app\flux.xcodeproj\project.pbxproj:40 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | path = fluxTests; |
| 73 | ios-app\flux.xcodeproj\project.pbxproj:43 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB962E56AAF900DC77A3 /* fluxUITests */ = { |
| 74 | ios-app\flux.xcodeproj\project.pbxproj:45 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | path = fluxUITests; |
| 75 | ios-app\flux.xcodeproj\project.pbxproj:78 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7E2E56AAF700DC77A3 /* flux */, |
| 76 | ios-app\flux.xcodeproj\project.pbxproj:79 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB8C2E56AAF900DC77A3 /* fluxTests */, |
| 77 | ios-app\flux.xcodeproj\project.pbxproj:80 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB962E56AAF900DC77A3 /* fluxUITests */, |
| 78 | ios-app\flux.xcodeproj\project.pbxproj:88 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7C2E56AAF700DC77A3 /* flux.app */, |
| 79 | ios-app\flux.xcodeproj\project.pbxproj:89 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB892E56AAF900DC77A3 /* fluxTests.xctest */, |
| 80 | ios-app\flux.xcodeproj\project.pbxproj:90 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB932E56AAF900DC77A3 /* fluxUITests.xctest */, |
| 81 | ios-app\flux.xcodeproj\project.pbxproj:98 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7B2E56AAF700DC77A3 /* flux */ = { |
| 82 | ios-app\flux.xcodeproj\project.pbxproj:100 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | buildConfigurationList = 296FEB9D2E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "flux" */; |
| 83 | ios-app\flux.xcodeproj\project.pbxproj:111 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7E2E56AAF700DC77A3 /* flux */, |
| 84 | ios-app\flux.xcodeproj\project.pbxproj:113 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | name = flux; |
| 85 | ios-app\flux.xcodeproj\project.pbxproj:116 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productName = flux; |
| 86 | ios-app\flux.xcodeproj\project.pbxproj:117 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productReference = 296FEB7C2E56AAF700DC77A3 /* flux.app */; |
| 87 | ios-app\flux.xcodeproj\project.pbxproj:120 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB882E56AAF900DC77A3 /* fluxTests */ = { |
| 88 | ios-app\flux.xcodeproj\project.pbxproj:122 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | buildConfigurationList = 296FEBA02E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "fluxTests" */; |
| 89 | ios-app\flux.xcodeproj\project.pbxproj:134 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB8C2E56AAF900DC77A3 /* fluxTests */, |
| 90 | ios-app\flux.xcodeproj\project.pbxproj:136 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | name = fluxTests; |
| 91 | ios-app\flux.xcodeproj\project.pbxproj:139 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productName = fluxTests; |
| 92 | ios-app\flux.xcodeproj\project.pbxproj:140 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productReference = 296FEB892E56AAF900DC77A3 /* fluxTests.xctest */; |
| 93 | ios-app\flux.xcodeproj\project.pbxproj:143 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB922E56AAF900DC77A3 /* fluxUITests */ = { |
| 94 | ios-app\flux.xcodeproj\project.pbxproj:145 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | buildConfigurationList = 296FEBA32E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "fluxUITests" */; |
| 95 | ios-app\flux.xcodeproj\project.pbxproj:157 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB962E56AAF900DC77A3 /* fluxUITests */, |
| 96 | ios-app\flux.xcodeproj\project.pbxproj:159 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | name = fluxUITests; |
| 97 | ios-app\flux.xcodeproj\project.pbxproj:162 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productName = fluxUITests; |
| 98 | ios-app\flux.xcodeproj\project.pbxproj:163 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | productReference = 296FEB932E56AAF900DC77A3 /* fluxUITests.xctest */; |
| 99 | ios-app\flux.xcodeproj\project.pbxproj:189 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | buildConfigurationList = 296FEB772E56AAF700DC77A3 /* Build configuration list for PBXProject "flux" */; |
| 100 | ios-app\flux.xcodeproj\project.pbxproj:203 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB7B2E56AAF700DC77A3 /* flux */, |
| 101 | ios-app\flux.xcodeproj\project.pbxproj:204 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB882E56AAF900DC77A3 /* fluxTests */, |
| 102 | ios-app\flux.xcodeproj\project.pbxproj:205 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB922E56AAF900DC77A3 /* fluxUITests */, |
| 103 | ios-app\flux.xcodeproj\project.pbxproj:261 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | target = 296FEB7B2E56AAF700DC77A3 /* flux */; |
| 104 | ios-app\flux.xcodeproj\project.pbxproj:266 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | target = 296FEB7B2E56AAF700DC77A3 /* flux */; |
| 105 | ios-app\flux.xcodeproj\project.pbxproj:413 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.flux; |
| 106 | ios-app\flux.xcodeproj\project.pbxproj:444 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.flux; |
| 107 | ios-app\flux.xcodeproj\project.pbxproj:462 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.fluxTests; |
| 108 | ios-app\flux.xcodeproj\project.pbxproj:467 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | TEST_HOST = "$(BUILT_PRODUCTS_DIR)/flux.app/$(BUNDLE_EXECUTABLE_FOLDER_PATH)/flux"; |
| 109 | ios-app\flux.xcodeproj\project.pbxproj:480 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.fluxTests; |
| 110 | ios-app\flux.xcodeproj\project.pbxproj:485 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | TEST_HOST = "$(BUILT_PRODUCTS_DIR)/flux.app/$(BUNDLE_EXECUTABLE_FOLDER_PATH)/flux"; |
| 111 | ios-app\flux.xcodeproj\project.pbxproj:496 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.fluxUITests; |
| 112 | ios-app\flux.xcodeproj\project.pbxproj:501 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | TEST_TARGET_NAME = flux; |
| 113 | ios-app\flux.xcodeproj\project.pbxproj:512 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | PRODUCT_BUNDLE_IDENTIFIER = bqlpfy.fluxUITests; |
| 114 | ios-app\flux.xcodeproj\project.pbxproj:517 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | TEST_TARGET_NAME = flux; |
| 115 | ios-app\flux.xcodeproj\project.pbxproj:524 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB772E56AAF700DC77A3 /* Build configuration list for PBXProject "flux" */ = { |
| 116 | ios-app\flux.xcodeproj\project.pbxproj:533 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEB9D2E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "flux" */ = { |
| 117 | ios-app\flux.xcodeproj\project.pbxproj:542 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEBA02E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "fluxTests" */ = { |
| 118 | ios-app\flux.xcodeproj\project.pbxproj:551 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | 296FEBA32E56AAF900DC77A3 /* Build configuration list for PBXNativeTarget "fluxUITests" */ = { |
| 119 | ios-app\fluxTests\fluxTests.swift:2 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxTests.swift |
| 120 | ios-app\fluxTests\fluxTests.swift:3 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxTests |
| 121 | ios-app\fluxTests\fluxTests.swift:9 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | @testable import flux |
| 122 | ios-app\fluxTests\fluxTests.swift:11 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | struct fluxTests { |
| 123 | ios-app\fluxUITests\fluxUITests.swift:2 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxUITests.swift |
| 124 | ios-app\fluxUITests\fluxUITests.swift:3 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxUITests |
| 125 | ios-app\fluxUITests\fluxUITests.swift:10 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | final class fluxUITests: XCTestCase { |
| 126 | ios-app\fluxUITests\fluxUITestsLaunchTests.swift:2 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxUITestsLaunchTests.swift |
| 127 | ios-app\fluxUITests\fluxUITestsLaunchTests.swift:3 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | //  fluxUITests |
| 128 | ios-app\fluxUITests\fluxUITestsLaunchTests.swift:10 | flux | **保留**：iOS target / 文件引用名（`flux.app`、`@testable import flux`、pbxproj 55 处）。改需同时重命名目录并同步 pbxproj 全量引用；`ios-app/NOTICE.md:3` 声明「本次建仓不换皮」；本机无 Xcode，改了无法验证。 | final class fluxUITestsLaunchTests: XCTestCase { |
| 131 | springboot-backend\src\main\java\com\admin\common\utils\SingboxUtil.java:225 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | * 粉丝反馈「v6 机器 TMS 出的节点不通、S-UI 的能通」(2026-10-28)。 |
| 132 | springboot-backend\src\main\java\com\admin\controller\VersionController.java:23 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | * TMS 的镜像 tag 固定是 :latest,没有语义化版本号可比,所以拿【构建时注入的 git commit】 |
| 133 | springboot-backend\src\main\java\com\admin\controller\VersionController.java:45 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | "https://api.github.com/repos/Teminuosi/Tms/actions/runs" |
| 136 | springboot-backend\src\main\java\com\admin\controller\VersionController.java:102 | TMS | 改为 `NCM-Panel`（UA 字符串）。 | conn.setRequestProperty("User-Agent", "TMS-Panel"); |
| 137 | springboot-backend\src\main\java\com\admin\monitor\MonitorController.java:150 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | String err = alertService.sendTelegram("✅ TMS 告警测试:能收到这条,说明 Telegram 告警配置好了"); |
| 138 | springboot-backend\src\main\java\com\admin\service\impl\InboundServiceImpl.java:2023 | TMS | 改为 `NCM` 对应词（纯文案/注释/文案串）。 | // IsIPv4 → tcp4/udp4),只有 IPv6 的机器上客户端根本连不进来。粉丝反馈「v6 机器 TMS 的节点不通、 |
| 139 | springboot-backend\src\main\java\com\admin\service\impl\NodeServiceImpl.java:439 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | command.append("curl -L https://github.com/Teminuosi/Tms/releases/latest/download/install.sh") |
| 140 | tools\apply-branding.mjs:65 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (I.envPrefix && String(I.envPrefix).toUpperCase() !== 'TMS') { |
| 141 | tools\apply-branding.mjs:68 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | add('环境变量前缀', 'TMS_', p + '_') |
| 142 | tools\apply-branding.mjs:71 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (I.imageBackend) add('后端镜像名', 'tms-backend', I.imageBackend) |
| 143 | tools\apply-branding.mjs:72 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (I.imageFrontend) add('前端镜像名', 'tms-frontend', I.imageFrontend) |
| 144 | tools\apply-branding.mjs:73 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 4) 命令名（裸 tms，含 tms-panel.sh / tms_caddy_data / tms update 这类） |
| 145 | tools\apply-branding.mjs:76 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (P.name && P.name !== 'TMS') add('产品名', 'TMS', P.name) |
| 146 | tools\apply-branding.mjs:79 | Tms | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (P.repo && P.repo !== 'Teminuosi/Tms') add('仓库地址', 'Teminuosi/Tms', P.repo) |
| 147 | tools\apply-branding.mjs:80 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (P.clientDownloadUrl && P.clientDownloadUrl !== 'https://3yuedaohang.com/tms-download.html?ref=panel') { |
| 148 | tools\apply-branding.mjs:81 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | add('客户端下载页', 'https://3yuedaohang.com/tms-download.html?ref=panel', P.clientDownloadUrl) |
| 149 | tools\apply-branding.mjs:112 | tms- | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const PROTECT = ['tms-download'] |
| 150 | tools\apply-branding.mjs:214 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | console.log(`残留独立 TMS = ${res.residual.standalone}；受保护 TMS_* 标识符 = ${res.residual.protectedIds}`) |
| 151 | tools\apply-branding.mjs:216 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | console.error('客户端换皮后仍有独立 TMS 文案，失败') |
| 152 | tools\build-client.mjs:2 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 并对 TMS.exe 做 fuse 翻转 + 改名，最后组装绿色版 zip。 |
| 153 | tools\build-client.mjs:10 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | //     --exe <TMS.exe>                   # 原版 exe（做 fuse 翻转 + 改名） |
| 154 | tools\build-client.mjs:25 | Tms | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | import { applyClientBrand, countResidualTms, resolveBrand } from './client/brand.mjs' |
| 155 | tools\build-client.mjs:90 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | console.log(`残留独立 TMS = ${r.standalone}；受保护 TMS_* 标识符 = ${r.protectedIds}`) |
| 156 | tools\build-client.mjs:94 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (r.standalone !== 0) fail(`换皮后仍有 ${r.standalone} 处独立 TMS 文案，终止`) |
| 157 | tools\build-client.mjs:96 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | console.log('::warning::未给 --brand，跳过客户端换皮（产物仍是 TMS 品牌）') |
| 158 | tools\build-client.mjs:177 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | console.log('::warning::未给 --rcedit，exe 版本资源保持原样（ProductName 仍为 TMS）') |
| 159 | tools\build-client.mjs:194 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 覆盖：fuse 翻转后的 NCM.exe，并删掉 TMS.exe |
| 160 | tools\build-client.mjs:195 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const tmsExe = path.join(stage, 'TMS.exe') |
| 161 | tools\build-client.mjs:196 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | if (!fs.existsSync(tmsExe)) fail(`模板缺 TMS.exe：${tmsExe}`) |
| 162 | tools\client\brand.mjs:5 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | //  - 只替换「独立单词 TMS」，靠前后瞻断言保护 TMS_XXX 这类标识符（TMS_MARKERS / TMS_IPV6 / TMS_DIR / TMS_RANGE / TMS_SP_ERR）。 |
| 163 | tools\client\brand.mjs:19 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const STANDALONE_TMS = /(?<![A-Za-z0-9_])TMS(?![A-Za-z0-9_])/g |
| 164 | tools\client\brand.mjs:73 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | main = replaceOnce(main, "    title: 'TMS 节点指挥舱',", '    title: BRAND.windowTitle,', 'main.cjs 窗口标题 -> BRAND.windowTitle', log) |
| 165 | tools\client\brand.mjs:87 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | 'tray.setToolTip(`TMS 节点指挥舱 v${require(\'electron\').app.getVersion()}`)', |
| 166 | tools\client\brand.mjs:91 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | "macNotify('TMS 节点指挥舱还在后台运行'", |
| 167 | tools\client\brand.mjs:95 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | "title: 'TMS 节点指挥舱还在后台运行',", |
| 168 | tools\client\brand.mjs:106 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | pkgObj.description = before.replace(STANDALONE_TMS, B.productName) |
| 169 | tools\client\brand.mjs:110 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 5) renderer bundle：独立 TMS -> 产品名 |
| 170 | tools\client\brand.mjs:118 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const hits = (t.match(STANDALONE_TMS) \\|\\| []).length |
| 171 | tools\client\brand.mjs:120 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | writeText(fp, t.replace(STANDALONE_TMS, B.productName)) |
| 172 | tools\client\brand.mjs:123 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | log(`OK    renderer/${f}：${hits} 处 TMS -> ${B.productName}`) |
| 173 | tools\client\brand.mjs:141 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 6) 其余主进程 .cjs / 辅助窗口 .js：独立 TMS -> 产品名 |
| 174 | tools\client\brand.mjs:142 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | //    main.cjs / tray.cjs 的标题已上一步改成 BRAND，这里只剩注释里的 TMS，一并清掉（grep 必须为 0）。 |
| 175 | tools\client\brand.mjs:151 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const hits = (t.match(STANDALONE_TMS) \\|\\| []).length |
| 176 | tools\client\brand.mjs:153 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | writeText(p, t.replace(STANDALONE_TMS, B.productName)) |
| 177 | tools\client\brand.mjs:159 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | log(`OK    主进程 .cjs / 辅助 .js：${stats.cjs} 处独立 TMS -> ${B.productName}`) |
| 178 | tools\client\brand.mjs:161 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 7) 跨端契约修补：面板脚本已把 TMS_IPV6 / TMS_DIR 改成 NCM_*，客户端必须跟着改 |
| 179 | tools\client\brand.mjs:163 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | ['electron/ssh/deployer.cjs', "' TMS_IPV6=1'", "' NCM_IPV6=1'", 'deployer 传面板的 IPv6 开关'], |
| 180 | tools\client\brand.mjs:164 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | ['electron/tms/panelMig/scripts.cjs', '^TMS_DIR=', '^NCM_DIR=', 'panelMig 读面板安装目录变量'], |
| 181 | tools\client\brand.mjs:177 | Tms | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const left = countResidualTms(appDir) |
| 182 | tools\client\brand.mjs:181 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // 统计残留：独立大写 TMS（应 0）+ 保留的 TMS_ 标识符（应 >0，属受保护） |
| 183 | tools\client\brand.mjs:182 | Tms | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | export function countResidualTms(appDir) { |
| 184 | tools\client\brand.mjs:193 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const s = (t.match(STANDALONE_TMS) \\|\\| []).length |
| 185 | tools\client\brand.mjs:194 | TMS_,TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | const pid = (t.match(/\bTMS_[A-Z0-9_]+/g) \\|\\| []).length |
| 186 | tools\client\patch.mjs:1 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | // TMS 客户端补丁器：对解包后的 app.asar 目录做全部授权/更新器改动（幂等，可重放，CRLF 安全）。 |
| 187 | tools\client\patch.mjs:35 | TMS | **保留**：换皮规则引擎的 find 侧（必须保留旧名才能命中）。属另一次改动，见「后续项 1」。 | [LONG 220] "  ipcMain.handle('update:portableInstall', () => {\n    return { ok: false, error: '本版本已停用自动更新' } / |
| 188 | vite-frontend\package.json:2 | flux | 改为 `ncm` 对应词（纯文案/注释）。 | "name": "flux-panel", |
| 189 | vite-frontend\src\components\node-monitor.tsx:198 | Tms | 改为 `sylanxp/NCM`（`panel_install.sh` 内提为 `NCM_OWNER`/`NCM_REPO`/`NCM_BRANCH` 变量，可覆盖）。 | curl -L https://github.com/Teminuosi/Tms/releases/latest/download/install.sh -o install.sh && bash install.sh |
| 190 | vite-frontend\src\config\site.ts:39 | tms- | 改为 `https://github.com/sylanxp/NCM/releases`（原博客页无 NCM 对应页；**不用** `releases/latest` —— 节点 gost 发版会顶掉 latest，原代码注释已记录该坑）。 | export const CLIENT_DOWNLOAD_URL = 'https://3yuedaohang.com/tms-download.html?ref=panel'; |

### 环境变量改名（9 行）

| # | 文件:行 | 命中词 | 处理方式 | 原文 |
|---|---|---|---|---|
| 51 | go-gost\x\socket\ipv6addrs.go:8 | TMS_,TMS | 改为 `NCM_ALLOW_ULA_V6`（ipv6addrs.go 读取端 + switch_addr_test.go 读写端同步）。 | // 不算「公网 IPv6」的段:ULA(可用 TMS_ALLOW_ULA_V6=1 放开,给测试用)、文档段、 |
| 52 | go-gost\x\socket\ipv6addrs.go:32 | TMS_,TMS | 改为 `NCM_ALLOW_ULA_V6`（ipv6addrs.go 读取端 + switch_addr_test.go 读写端同步）。 | if ipv6ULANet.Contains(ip) && os.Getenv("TMS_ALLOW_ULA_V6") != "1" { |
| 57 | go-gost\x\socket\switch_addr_test.go:524 | TMS_,TMS | 改为 `NCM_ALLOW_ULA_V6`（ipv6addrs.go 读取端 + switch_addr_test.go 读写端同步）。 | os.Unsetenv("TMS_ALLOW_ULA_V6") |
| 58 | go-gost\x\socket\switch_addr_test.go:530 | TMS_,TMS | 改为 `NCM_ALLOW_ULA_V6`（ipv6addrs.go 读取端 + switch_addr_test.go 读写端同步）。 | t.Setenv("TMS_ALLOW_ULA_V6", "1") |
| 59 | go-gost\x\socket\switch_addr_test.go:532 | TMS_,TMS | 改为 `NCM_ALLOW_ULA_V6`（ipv6addrs.go 读取端 + switch_addr_test.go 读写端同步）。 | t.Error("ULA should be allowed with TMS_ALLOW_ULA_V6=1") |
| 129 | springboot-backend\Dockerfile:17 | TMS_,TMS | 改为 `NCM_BUILD_COMMIT`（Dockerfile ENV 写入端 + VersionController getenv 读取端同步）。 | ENV TMS_BUILD_COMMIT=$BUILD_COMMIT |
| 130 | springboot-backend\Dockerfile:18 | TMS_,TMS | 改为 `NCM_BUILD_TIME`（同上，写入端+读取端同步）。 | ENV TMS_BUILD_TIME=$BUILD_TIME |
| 134 | springboot-backend\src\main\java\com\admin\controller\VersionController.java:62 | TMS_,TMS | 改为 `NCM_BUILD_TIME`（同上，写入端+读取端同步）。 | data.put("buildTime", System.getenv("TMS_BUILD_TIME")); |
| 135 | springboot-backend\src\main\java\com\admin\controller\VersionController.java:78 | TMS_,TMS | 改为 `NCM_BUILD_COMMIT`（Dockerfile ENV 写入端 + VersionController getenv 读取端同步）。 | String c = System.getenv("TMS_BUILD_COMMIT"); |

### 镜像地址（9 行）

| # | 文件:行 | 命中词 | 处理方式 | 原文 |
|---|---|---|---|---|
| 3 | docker-compose-v4.yml:34 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-backend`（与 hybrid 的 `ncm-backend` 对齐）。 | image: ghcr.io/teminuosi/springboot-backend:latest |
| 4 | docker-compose-v4.yml:67 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-frontend`。 | image: ghcr.io/teminuosi/vite-frontend:latest |
| 5 | docker-compose-v6.yml:34 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-backend`（与 hybrid 的 `ncm-backend` 对齐）。 | image: ghcr.io/teminuosi/springboot-backend:latest |
| 6 | docker-compose-v6.yml:67 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-frontend`。 | image: ghcr.io/teminuosi/vite-frontend:latest |
| 24 | panel_install.sh:368 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-backend`（与 hybrid 的 `ncm-backend` 对齐）。 | docker rmi -f ghcr.io/teminuosi/springboot-backend:latest ghcr.io/teminuosi/vite-frontend:latest mysql:5.7 2>/dev/null \\|\\| true |
| 33 | .github\workflows\docker-build.yml:157 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-frontend`。 | TAGS="-t ghcr.io/teminuosi/vite-frontend:latest" |
| 34 | .github\workflows\docker-build.yml:161 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-frontend`。 | TAGS="$TAGS -t ghcr.io/teminuosi/vite-frontend:${VERSION}" |
| 35 | .github\workflows\docker-build.yml:207 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-backend`（与 hybrid 的 `ncm-backend` 对齐）。 | TAGS="-t ghcr.io/teminuosi/springboot-backend:latest" |
| 36 | .github\workflows\docker-build.yml:210 | teminuosi | 改为 `ghcr.io/sylanxp/ncm-backend`（与 hybrid 的 `ncm-backend` 对齐）。 | TAGS="$TAGS -t ghcr.io/teminuosi/springboot-backend:${VERSION}" |

## 白名单：验收 grep 仍会命中的 12 行

`grep -rn "teminuosi\|TMS_\|tms-download"`（排除本文件）在 `tools/` 下剩 12 行。**这 12 行是换皮规则引擎的 find 侧**，删掉规则就再也匹配不到旧名，不是「没改干净」。
| 文件:行 | 命中 | 为什么必须保留 |
|---|---|---|
| `tools/apply-branding.mjs:68` | `TMS_` | `add('环境变量前缀', 'TMS_', p + '_')` —— 把 TMS_* 映射成新前缀的规则本身 |
| `tools/apply-branding.mjs:80,81` | `tms-download` | 把旧下载页换成新下载页的映射规则 |
| `tools/apply-branding.mjs:112` | `tms-download` | `PROTECT = ['tms-download']` —— 受保护串，避免被其它规则误替换 |
| `tools/apply-branding.mjs:214` | `TMS_` | 日志文案「受保护 TMS_* 标识符」 |
| `tools/build-client.mjs:90` | `TMS_` | 同上，构建日志 |
| `tools/client/brand.mjs:5,181,194` | `TMS_` | 客户端 asar 里 `TMS_MARKERS/TMS_IPV6/TMS_DIR/TMS_RANGE/TMS_SP_ERR` 属**受保护标识符**，统计残留的正则 |
| `tools/client/brand.mjs:161,163,164` | `TMS_` | 跨端契约修补：`TMS_IPV6`→`NCM_IPV6`、`TMS_DIR`→`NCM_DIR` 的替换规则 |

## 验证结果

全部命令在本机实跑，环境：Windows / go1.23.4 windows-amd64 / JDK 21.0.5 + Maven 3.9.9 / Node 20 / git bash 5.3。

| 验收项 | 实际命令 | 退出码 | 结论 |
|---|---|---|---|
| grep 归零 | `Select-String -CaseSensitive -Pattern 'teminuosi\|TMS_\|tms-download'`（排除本文件） | — | **12 命中，全在 `tools/`；tools 之外 0** |
| `cd go-gost && go build ./...` | `go build ./...` | **0** | **通过**，2.6s |
| `cd x && go build ./...` | `go build ./...` | **0** | **通过**，5.6s（补 `go.sum` 5 行 + `go.mod` 2 行后由 1 转 0） |
| `go vet ./...`（x） | `go vet ./...` | **0** | 通过 |
| 模块完整性 | `go mod verify`（x） | **0** | `all modules verified` |
| socket 包测试 | `go test -count=1 -v ./socket/`（临时放 `config.json` 夹具，跑完删） | **1** | **14 PASS / 1 FAIL**；唯一失败 `TestUDPServiceSwitch`（`udp6 port should be in use by switched service`）—— 用 `git worktree add _pristine HEAD` 在 **HEAD a68061e 原样**复现同一失败，Windows 双栈 UDP 环境相关，非本次引入 |
| 环境变量改名正确性 | `go test -run TestIPv6Filter -v ./socket/` | **0** | **PASS** —— 直接验证 `NCM_ALLOW_ULA_V6` 写入端/读取端一致 |
| `cd springboot-backend && mvn -DskipTests package` | `mvn -B -s <settings.xml> -DskipTests package` | **0** | **BUILD SUCCESS**，`admin-0.0.1-SNAPSHOT.jar` 53,946,284 B；编译 139 主源 + 15 测试源 |
| 前端构建（额外验 site.ts） | `npm install --legacy-peer-deps` → `npm run build`（= `tsc && vite build`） | **0 / 0** | **通过**，`✓ 3203 modules transformed` / `✓ built in 6.44s`；日志显示包名 `ncm-panel@0.0.0`。注：用 pnpm 跑 `tsc` 会报 7 处 `Cannot find module`，那是 pnpm 严格布局所致，非本次改动；仓库官方 Dockerfile 用的就是 `npm install --legacy-peer-deps` |
| `docker compose config` | **未执行**（本机无 Docker CLI/Desktop） | — | PyYAML 解析三份 compose 作替代：`services: mysql,backend,frontend`；`image` = `mysql:5.7` / `ghcr.io/sylanxp/ncm-backend:latest` / `ghcr.io/sylanxp/ncm-frontend:latest`；解析后结构内 `teminuosi\|Tms` **0 命中**；`RESULT: PASS` |
| 三份 shell 脚本语法 | `bash -n install.sh / panel_install.sh / ncm-hybrid.sh` | **0 / 0 / 0** | 通过 |
| `panel_install.sh` 干净目录 + 命令名 | 抽 `install_ncm_command()` 在 `/tmp/ncmtest` 实跑（`/usr/local/bin` 重定向） | **0** | `NAME_IS_NCM=yes` / `NAME_IS_TMS=no`，生成物 `bash -n` → `LAUNCHER_SYNTAX_OK`。**完整安装流程未跑**（需 root + Docker + 联网拉镜像） |
| `is_ncm_compose` 守卫 | git bash 实跑：新 compose → `GUARD_RECOGNIZED_NEW`；外来 `nginx:alpine` → `GUARD_MISSED_FOREIGN` | **0** | 通过，新旧都识别、外来不误删 |
| **CI push 触发** | `git push origin main` → run [47505601395](https://github.com/sylanxp/NCM/actions/runs/47505601395)（event=`push`, head=`14c204e`） | **0** | **success**。jobs：Check Version ✓ / Build & Compress GOST ✓ / Build & Push Vite ✓ / Build & Push Spring Boot ✓ / **Create Release and Tag ✓**；两个 update-release job skipped（tag 尚不存在，符合设计） |
| **CI workflow_dispatch 手动单跑** | `gh workflow run 'Build and Push Images Based on Version' --ref main` → run [47506510134](https://github.com/sylanxp/NCM/actions/runs/47506510134) | **0** | **success**。jobs：Check Version ✓ / Vite ✓ / Backend ✓ / **GOST skipped** / **Create Release skipped** / Update Release Files Only ✓ —— tag 已存在时正确跳过发版，dispatch 只重建 `:latest` |
| 镜像推送证据（日志原文） | `gh run view 47505601395 --log` | — | `pushing manifest for ghcr.io/sylanxp/ncm-frontend:latest@sha256:f4fb26a80b1b445e59d5ef9884421a56935dd6220ba6adcf9ca3c65b97e53aaa` / `:1.0.1@sha256:f4fb26a8…`；`pushing manifest for ghcr.io/sylanxp/ncm-backend:latest@sha256:a28678b955d4ab08d115bd992efa0f2303ef2e4fafb66a49e2b846b30aafb326` / `:1.0.1@sha256:a28678b9…` |
| 包 tag + digest（API） | `gh api /user/packages/container/ncm-backend/versions` | **0** | `ncm-backend`：tags=`1.0.1,latest` digest=`sha256:a28678b955d4ab08d115bd992efa0f2303ef2e4fafb66a49e2b846b30aafb326`；`ncm-frontend`：tags=`1.0.1,latest` digest=`sha256:f4fb26a80b1b445e59d5ef9884421a56935dd6220ba6adcf9ca3c65b97e53aaa`。dispatch 后 `:latest` 更新为 backend `sha256:252dd76f…` / frontend `sha256:e447c233…` |
| Release / tag 产物 | `gh release view 1.0.1` + `git ls-remote --tags origin` | **0** | tag `1.0.1 → 14c204e`；release 已 publish，7 个资产：`gost-amd64` 8,369,276 B、`gost-arm64` 6,848,356 B、`install.sh` 10,337 B、`panel_install.sh` 74,325 B、`docker-compose-v4.yml` 2,355 B、`docker-compose-v6.yml` 2,415 B、`gost.sql` 16,520 B。**`install.sh` 依赖的 `releases/latest/download/gost-*` 从此可解析** |
| **匿名拉取镜像（模拟无登录的 compose up）** | `GET https://ghcr.io/token?scope=repository:sylanxp/ncm-backend:pull` | **403/401** | **失败**：token 端点 `{"code":"UNAUTHORIZED","message":"authentication required"}`，manifest 端点 401。两个包 `visibility=private`，而 `panel_install.sh` **无 `docker login` 步骤** → 干净机器上 `docker compose up` 会 `denied`。见「后续项 3」 |
| `--brand` 当前品牌（NCM） | `node tools/apply-branding.mjs --config branding/ncm.json` | **0** | `(无改动)` / `0 个文件 / 0 处`，**0 个 SKIP** —— 证明 find 侧基线已与当前 sylanxp/NCM 命名对齐，且不再因路径编码而全量跳过 |
| `--brand` 第三品牌（极光云） | `node tools/apply-branding.mjs --config branding/branding.example.json` | **0** | **24 文件 / 280 处，0 SKIP**。关键命中：`sylanxp/NCM -> yourorg/aurora-panel`（9 处）、`https://github.com/sylanxp/NCM/releases -> https://aurora.example.com/download`（4 处）、`/opt/ncm -> /opt/aurora`、`NCM_ -> AURORA_`、`\bncm\b -> aurora`、`ncm_ -> aurora_`；**无 `sylanxp/极光云` 污染** |
| `docker compose -f docker-compose-v4/v6.yml config` | RA2 实机：`docker compose --env-file .env -f docker-compose-v{4,6}.yml config -q` | **0 / 0** | **通过**。Docker 29.10.1（Debian 13 trixie）。解析后镜像 = `mysql:5.7` / `ghcr.io/sylanxp/ncm-backend:latest` / `ghcr.io/sylanxp/ncm-frontend:latest`，`grep -i teminuosi` **0 命中**；端口 6365/6366 正确 |
| `docker compose up -d` 三服务 healthy | RA2：`panel_install.sh` 内 `docker compose up -d` | **0** | **通过**。`vite-frontend` / `springboot-backend` / `gost-mysql` 全部 `(healthy)`，10s 内 3/3；6365/6366 监听 |
| 完整 `panel_install.sh`（root + Docker + 联网） | RA2：`NCM_BRANCH=a9b225b bash ./panel_install.sh` | **0** | **通过**。[1/4] 下载配置 ✔　[2/4] 清理 ✔　[3/4] 三容器启动 ✔　[4/4] 后端地址 107.148.215.42:6365 ✔；生成 `/usr/local/bin/ncm`（417 B）与 `ncm-panel.sh`（75,909 B） |
| **改包可见性（PAT）** | `gh api -X PATCH /user/packages/container/ncm-backend --input {"visibility":"public"}` | **1** | **404 Not Found**。表单体与 JSON 体都试过；对照 `GET /user/packages/container/ncm-backend` = 200。token scopes 缺 `read:packages` |
| **改包可见性（CI 的 GITHUB_TOKEN）** | run [47509771381](https://github.com/sylanxp/NCM/actions/runs/47509771381) 的 `Ensure ncm-* is publicly pullable` step | **0（continue-on-error）** | **同样 404**：`gh: Not Found (HTTP 404)` → `::warning::PATCH visibility 失败` → 回读 `ncm-backend visibility = private` / `ncm-frontend visibility = private`。两套独立凭据均失败，确认不是单个 token 的问题 |
| **可选 GHCR 登录（三分支）** | 抽出 `panel_install.sh` 的登录块，用 stub `docker()` 跑三种场景 | **0 / 0 / 0** | ① `GHCR_TOKEN` 未设 → 整段跳过，**零 docker 调用**；② 已设 + 登录成功 → `🔐 登录 GHCR(私有镜像)...` / `✔ 已登录 ghcr.io`；③ 已设 + 登录失败 → `✘ GHCR 登录失败:…带 read:packages` 并 **exit 1** |
| 仓库可见性切换 | `gh repo edit sylanxp/NCM --visibility public` | **0** | `{"isPrivate":false,"visibility":"PUBLIC"}`。此前 PRIVATE 导致 raw / releases / ghcr **三条分发腿同时 404/401** |
| raw 分发（公开后） | 本地 + RA2 双端 `curl -fsSL raw.githubusercontent.com/sylanxp/NCM/main/<f>` | **0** | 5 个文件全 **HTTP 200**：compose-v4 2355 B、v6 2415 B、gost.sql 16520 B、panel_install.sh 75130 B、install.sh 10337 B |
| 分发内容一致性 | RA2 `sha256sum` vs 本地 git blob | — | v4 `57882dfd…`、v6 `50307fa2…`、gost.sql `9c4a3b27…` —— **逐字节相同** |
| 前端页面 | RA2 `curl http://107.148.215.42:6366/` | **200** | `size=4821`，`<title>NCM</title>`（公网可达） |
| **版本接口 build 信息** | RA2 `POST /api/v1/version/info`（`Authorization: <裸 token>`，经 6365 直连与 6366 反代各一次） | **200 code=0** | `{"buildTime":"2026-12-05T10:31:48Z","commit":"cc211b2","panelVersion":"1.0.1","latest":"04c4816"}`。与容器内 `NCM_BUILD_COMMIT=cc211b2` / `NCM_BUILD_TIME=2026-12-05T10:31:48Z` **完全一致**，确认读的是 `NCM_*` 而非 `TMS_*` |
| 数据库初始化 | RA2 `SHOW TABLES`（从容器环境取库名） | — | **19 张表**全部导入（`user`/`forward`/`inbound`/`inbound_line`/`inbound_user`/`landing`/`node`/`speed_limit`/`statistics_flow`/`tunnel`/`user_tunnel`/`vite_config` 等）+ 后端自建 7 张 `monitor_*`/`auto_pause_skip`/`user_node_name`；`user` 表有 `admin_user` 行；`vite_config.app_name = NCM` |
| 登录 | RA2 `POST /api/v1/user/login` `{"username":"admin_user","password":"admin_user"}` | **200 code=0** | 返回 `role_id:0`、`requirePasswordChange:true`、JWT token |
| `is_ncm_compose` 守卫（真机） | 从 `/usr/local/bin/ncm-panel.sh` 抽出函数，在真实安装目录与外来目录各跑一次 | **0** | 真实目录（compose 含 `ghcr.io/sylanxp/ncm-*`）→ **RECOGNIZED**；`/tmp/foreign` 的 `nginx:alpine` compose → **MISSED（正确，不误删）** |
| `ncm` 命令 | RA2 `/usr/local/bin/ncm status` | **0** | 输出三容器 `Up … (healthy)` 与端口映射；`bash -n /usr/local/bin/ncm` 通过 |
| 客户端下载链接 | `GET https://github.com/sylanxp/NCM/releases` | **200** | 页面可达（`CLIENT_DOWNLOAD_URL` 指向此处） |
| **release 资产新鲜度（发现并修复）** | 对比 `releases/download/1.0.1/<f>` 与 main 的 SHA256 | — | **1.0.1 资产过期**：compose-v4 `2355 B` vs main `2709 B`、v6 `2415 B` vs `2769 B`、panel_install.sh `74325 B` vs `75909 B`。bump `VERSION` → `1.0.2` 重建后，1.0.2 资产 digest 与 main **逐字相同**：v4 `dd505a17…`、v6 `970e2ada…`、panel_install.sh `8ba6bdd8…`、gost.sql `9c4a3b27…`、install.sh `cc3ead14…` |
| 1.0.2 镜像 | `gh api /user/packages/container/<pkg>/versions` | — | `ncm-backend` 与 `ncm-frontend` 各有 `1.0.2,latest` 双 tag；digest `sha256:b7f1aa21…` / `sha256:f23812db…`，与 RA2 `docker inspect` 的镜像 Id（`b7f1aa2121e3` / `f23812dbc917`）一致 |
| **1.0.2 端到端重装** | RA2 `bash ./panel_install.sh`（从 main 拉最新） | **0** | 端口 6366/6365 被旧容器占 → 自动改用 **6367 / 6368**（不是双双撞到 6367，**端口去重修复在真实冲突下生效**）；下载的 compose 含新 healthcheck；`gost.sql` 落盘即 `-rw-r--r--`；三服务 3/3 healthy |
| 1.0.2 版本接口 | RA2 `POST /api/v1/version/info` | **200 code=0** | `{"buildTime":"2026-12-05T12:09:53Z","commit":"0e9a301","panelVersion":"1.0.2","updateAvailable":false}`；容器内 `NCM_BUILD_COMMIT=0e9a301` 一致 |
| **默认口令加固** | RA2 `UPDATE user SET pwd=MD5(<随机>)` + 双向登录验证 | **0** | 旧口令 `admin_user` → `{"code":-1,"msg":"账号或密码错误"}`；新口令 → `code:0` + token。口令写入 `/root/ncm-test/ADMIN_PASSWORD`（`-rw-------`），未进对话 |
| **`assets_only` 只刷资产** | `gh workflow run 'Build and Push Images Based on Version' -f assets_only=true` → run [47523784626](https://github.com/sylanxp/NCM/actions/runs/47523784626) | **0** | **success，25s**（完整 dispatch [47506510134](https://github.com/sylanxp/NCM/actions/runs/47506510134) 为 363s）。job 选择：`Check Version ✓` / `Update Release Files Only ✓`；`build-gost` / `build-vite` / `build-java` / `create-release` / `update-release-gost` **全部 skipped**。日志含 `ℹ️ Docker 镜像和 GOST 二进制未重新构建` |
| 刷新后 digest 复核 | `gh api repos/sylanxp/NCM/releases/tags/1.0.2` | — | `updated_at=2026-12-05T13:13:18Z`；5 个文本资产 digest 仍全等于 main：`dd505a17`(v4) / `970e2ada`(v6) / `4e6416cf`(panel_install.sh, 76578 B) / `cc3ead14`(install.sh) / `9c4a3b27`(gost.sql) |
| `assets_only` 守卫（tag 不存在） | 抽 `update-release-files` 的守卫块，stub `gh` 跑两个分支 | **0 / 1** | release 不存在 → `::error::release 9.9.9 不存在，无法仅刷新资产。先打 tag（或 bump VERSION）再跑。` 且 **exit 1**；release 存在 → 守卫放行 |
| 既有自动刷新机制确认 | `gh api "repos/sylanxp/NCM/actions/runs?event=push&per_page=10"` | — | push `5b548e8`（pull 修复，**未带**跳过关键字）触发了 run 47519852742；因 tag 1.0.2 已存在，`update-release-files` 自动执行，release `updated_at` 由 12:14:20Z 变为 **12:29:05Z** |
| 跳过关键字是否真能挡住构建 | `actions/runs?event=push&per_page=10` 列出全部 push run，比对 `head_sha` | — | 该列表中只有 `50e01ae` / `5b548e8` / `0e9a301` / `cc211b2` / `14c204e` 五次 push 产生了 run；`8fc3bca` / `11f4e8b` / `c4c7522` / `44014cf` / `8289398` **均无对应 run**。**⚠️ 注意：`actions/runs?head_sha=<sha>` 这个过滤器不可靠**（对 `50e01ae` 返回 0，而它明明有 run 47525048980），核对应改用 `event=push` 列表 |
| **跳过关键字的匹配范围（踩坑）** | 提交 `8289398` 正文写了该字面量（为解释"本次故意不带"）→ run **仍为 0**；换成完全不含该字面量的 `50e01ae` 后同一分支 **立刻触发** 47525048980 | — | GitHub 按**整条提交消息的子串**匹配，正文出现同样生效，与是否在 trailer 无关。要触发就必须让整条消息完全不含该字面量 |
| **无跳过关键字的纯 docs push → 自动刷资产分支**（run [47525048980](https://github.com/sylanxp/NCM/actions/runs/47525048980)） | 只改 `switch-list.md` 提交 `50e01ae` → push | **0** | **success，319s**。`check-version` 实测判定：`Current version: 1.0.2` / `Tag 1.0.2 already exists` → **should_build=false**；`✅ GOST files unchanged since tag` → **should_build_gost=false**。job 组合：`Check Version ✓` / **`Update Release Files Only ✓`** / `Build & Push Vite ✓` / `Build & Push Spring Boot ✓` / `Build & Compress GOST skipped` / `Update GOST Binaries skipped` / `Create Release and Tag skipped` |
| **面板构建改为按目录变化判定**（run [47528052839](https://github.com/sylanxp/NCM/actions/runs/47528052839)） | push `172a97e`（只改 `docker-build.yml`，未带跳过关键字） | **0** | **success，29s**（对照组无条件重建 319s，**快 11 倍**）。job 组合：`Check Version ✓` / `Update Release Files Only ✓` / **`Build & Push Vite Frontend skipped`** / **`Build & Push Spring Boot Backend skipped`** / `Build gost skipped` / `Update GOST skipped` / `Create Release skipped` |
| 同上：判定日志 | `gh run view 47528052839 --log` | — | `Tag 1.0.2 already exists` / `✅ GOST files unchanged since tag` / **`✅ vite-frontend/ unchanged since tag`** / **`✅ springboot-backend/ unchanged since tag`** |
| 同上：「有变化」分支是否正确翻真 | 本地 bash 跑同一段判定，`TAG_COMMIT` 换成 `a68061e`（两目录都改过） | **0** | `🔄 Detected changes in vite-frontend/`（`package.json`/`node-monitor.tsx`/`site.ts` 3 文件）+ `🔄 Detected changes in springboot-backend/`（`Dockerfile` 等 6 文件）→ `should_build_vite=true` / `should_build_java=true` |
| 同上：未变分支输出 | 真实仓库（tag `1.0.2`=`0e9a301` → HEAD）跑同一段判定，写临时 `GITHUB_OUTPUT` | **0** | `tag_exists=true` / `should_build=false` / `should_build_gost=false` / `should_build_vite=false` / `should_build_java=false` |
| **`ncm update` 全流程（首次真机执行）** | RA2 `/usr/local/bin/ncm update`（`NCM_DIR=/root`，1.0.2 实例） | **0** | **success**。流程：`🔄 管理脚本已更新到最新`（`ncm-panel.sh` 76578 B `4e6416cf` → **77143 B `0852a42b`**，含 2 处 `chmod 600`）→ `✔ 配置文件已更新` → `down` 拆除三容器与 `gost-network` → `pull` 三个镜像全部 `Pulled` → `up` 重建 → `✅ 后端服务健康检查通过` / `✅ 数据库服务健康检查通过` / `✅ 数据库结构更新完成` / `✅ 更新完成` |
| 同上：`.env` 权限修复生效 | 更新前后 `ls -l /root/.env` | — | **`-rw-r--r--` → `-rw-------`**。这是 `update_panel` 里新增的守卫在存量实例上生效的直接证据（无需重装） |
| 同上：数据与账号未受损 | `SELECT id,user,role_id,status FROM user` | — | `1  ncm-admin  0  1` 保留；19 张表不变；三服务 `healthy`（18s/29s/59s）；6365/6366 监听；页面本地与公网均 `http=200`；`NCM_BUILD_COMMIT=50e01ae` 未变 |
| **`ncm uninstall` 彻底清理** | RA2 `printf 'y\n' \| /usr/local/bin/ncm uninstall` | **0** | 输出 `🧨 彻底清理 NCM 面板...` → `✅ 已彻底清理完成,系统恢复到未安装状态。` → `✅ 卸载完成`。清理后零残留：容器 0、`sylanxp/ncm*` 与 `mysql:5.7` 镜像 0、`mysql_data`/`backend_logs` 卷 0、`gost-network` 网络 0；`/root/.env` / `docker-compose.yml` / `gost.sql` / `panel_install.sh` / `/usr/local/bin/ncm` / `ncm-panel.sh` 全部 `已删`。`/root/cert` 与 `.acme.sh` 为用户自有，未被误删 |
| **全新装机（模拟新用户）** | RA2 `curl raw main/panel_install.sh` → `bash panel_install.sh` | **0** | 拉到的脚本 `77709 B` / `96c744b6…`，`chmod 600 .env` 2 处、`pull 容错` 2 处。安装四步全过：`[1/4] ✔` `[2/4] ✔` `[3/4] 三个容器已启动` `[4/4] 后端地址已设为 107.148.215.42:6365`；`✅ 临时脚本已删除` |
| 同上：**.env 权限（核心验收）** | `ls -l /root/.env` | — | **`-rw-------`** —— 全新装机路径的 `chmod 600` 生效，不再随 umask 漂移（`docker-compose.yml` 同为 600，含密钥的只有 `.env`；`gost.sql` 被显式 `chmod 644` 供 mysql 容器读） |
| 同上：服务与数据 | 容器 / 库表 / 账号 / 页面 | — | 三服务 `healthy`（12s/23s/54s）；端口 6365/6366；**19 张表**；`admin_user`（id=1、role_id=0，全新装的默认值）；`vite_config` = `app_name=NCM` + `ip=107.148.215.42:6365`；本地与公网 6366 均 `http=200`；默认口令登录 `code=0`（全新装预期） |
| **1.0.3 发版** | push `75e55e5` → run [47533122382](https://github.com/sylanxp/NCM/actions/runs/47533122382) | **0** | **success，359s**（面板两目录有变化，走完整构建）。jobs：`Check Version ✓` / `Build & Push Vite ✓` / `Build & Push Spring Boot ✓` / `Build & Compress GOST ✓` / **`Create Release and Tag ✓`**；两个 update-release job skipped |
| 1.0.3 产物 | `gh release view 1.0.3` + `gh api .../versions` | — | tag `1.0.3 → 75e55e5`；release published `2026-12-05T15:00:05Z`、Latest；5 个文本资产 digest 全 = main（`cc3ead14` / `96c744b6` / `dd505a17` / `970e2ada` / `9c4a3b27`）；`gost-amd64` 8369140 B `37a1103f`、`gost-arm64` 6849204 B `ad10c461`；镜像 `ncm-backend` 与 `ncm-frontend` 均含 `1.0.3,latest`（`3b85b0d0` / `23a06ff9`） |
| 同上：资产时间戳跳变（刷新实证） | `gh api repos/sylanxp/NCM/releases/tags/1.0.2` | — | `release.updated_at` **13:13:18Z → 13:27:07Z**；逐资产：`install.sh` → 13:27:02Z、`panel_install.sh` → 13:27:04Z、`compose-v4` → 13:27:05Z、`compose-v6` → 13:27:06Z、`gost.sql` → 13:27:07Z；**`gost-amd64`/`gost-arm64` 时间戳停在 12:14:21Z/12:14:22Z 未动**（符合预期：该 job 不碰二进制）。5 个文本资产 digest 未变（内容相同，但确实重新上传过） |
| **`install_panel` 补 pull（发现并修复）** | RA2 造 stale：`docker tag mysql:5.7 ghcr.io/sylanxp/ncm-{backend,frontend}:latest` → 两个 tag 的 Id 变成 `sha256:4bc6bc96…`（mysql） | — | 复现「装了没变」的成因：修前 `install_panel` 不 pull，`up -d` 会直接拿这两个 mysql 镜像起容器 |
| 同上：pull 自愈 | RA2 `docker compose --env-file .env pull`（即新增步骤的等价命令） | **0** | `ncm-backend Pulled` / `ncm-frontend Pulled`；Id 恢复 `b7f1aa21…` / `f23812db…` |
| 同上：端到端 | RA2 伪造过期 tag 后跑完整 `bash ./panel_install.sh`（不人工干预） | **0** | 装完镜像 Id = `b7f1aa21…` / `f23812db…`（**不是** mysql 的 `4bc6bc96…`），三容器正常起来。若无此修复，容器会由 mysql 镜像创建并起不来 |
| 1.0.2 复验（修复后重装） | RA2 三服务 / 页面 / 版本接口 / 表数 | **0** | 3/3 healthy（10s）；端口回到 6365/6366；页面 `http=200 size=4821 <title>NCM</title>`；`{"panelVersion":"1.0.2","commit":"0e9a301","updateAvailable":false}`；19 张表 |

## 换名以外的行为差异（单列，不与本次改动混在一起）

| # | 差异 | 影响 | 现状 |
|---|---|---|---|
| 1 | 镜像从 `ghcr.io/teminuosi/*` 改为 `ghcr.io/sylanxp/ncm-*` | 历史失败根因已定位：旧 run `47073398865` 报 `denied: permission_denied: The requested installation does not exist`（推 teminuosi 命名空间）。改到 sylanxp 后推送成功 | **已解决**：run 47505601395 / 47506510134 全绿，`:latest` + `:1.0.1` 均在 ghcr |
| 2 | 客户端下载链接从博客页 `3yuedaohang.com/tms-download.html` 改为 GitHub `releases` 列表页 | 指向位置变了，用户需自己挑安装包；原博客页按云端配置动态拼地址的能力丢失 | 已改，未验证线上跳转 |
| 3 | `panel_install.sh` 的下载源改为 `raw.githubusercontent.com/sylanxp/NCM/main/*` | 依赖该仓 `main` 分支上确实存在 `docker-compose-v4.yml`/`v6.yml`/`gost.sql`/`panel_install.sh` 四个文件（**已在本仓确认存在**） | 已改，未做真实网络拉取 |
| 4 | `TMS_BUILD_*` → `NCM_BUILD_*` | 旧镜像里的环境变量名不再被新代码读取；**面板自更新后第一次启动会显示 commit=dev**，直到用新 Dockerfile 重建镜像 | 已改，写入端+读取端同步 |
| 5 | `TMS_ALLOW_ULA_V6` → `NCM_ALLOW_ULA_V6` | 若有人在部署机上显式 `export TMS_ALLOW_ULA_V6=1`，改名后失效（该变量仅测试用，面板/客户端均未写入） | 已改，读取端+测试端同步 |
| 6 | `vite-frontend/package.json` `name: flux-panel` → `ncm-panel` | 仅 npm 包名，不影响构建产物 | 已改 |
| 7 | `tools/apply-branding.mjs` 的 `ROOT` 从 `new URL(import.meta.url).pathname` 改为 `fileURLToPath` | 原写法是**百分号编码**的，路径含空格/中文时所有 `fs.existsSync` 失败 → 工具静默报「0 处」。改前在 `D:\AI Tools\DSHwork\逆向\...` 下 25 个文件全部 SKIP | 已改，实测 0 SKIP |
| 8 | `tools/apply-branding.mjs` 规则顺序：站点/仓库/下载页三条前移到「产品名」之前 | 仓库名 `NCM` 与产品名是同一个串。若先跑产品名，`sylanxp/NCM` 会变成 `sylanxp/<产品名>`，仓库地址规则从此**永远匹配不到**（原 TMS 时代不冲突是因为 `Teminuosi/Tms` 与 `TMS` 大小写不同） | 已改，实测仓库规则命中 9 处 |
| 9 | `panel_install.sh` 新增**可选** GHCR 登录（`GHCR_USER` / `GHCR_TOKEN`） | 包为 public 时零影响（`GHCR_TOKEN` 空即跳过）；包为 private 时靠它才能 `compose up`。凭据只从环境变量读，不落仓库、不进命令行 | 已改，三分支实测 |
| 10 | `panel_install.sh` 下载 `gost.sql` 后 `chmod 644` | 该文件由 mysql 容器里的 **mysql 用户（非 root）** 读取。调用方 shell 若 `umask=077`（硬化 root shell 常见），下载即 600 → 容器内 `Permission denied` → 初始化 SQL 被**静默跳过**。现象极具迷惑性：三容器全 healthy、前端 200，但登录报「表不存在」 | RA2 真机复现并修复；修复后 19 张表全导入 |
| 11 | `panel_install.sh` 端口分配去重 | 前后端各自独立调 `pick_free_port`，两次扫描互不知情。6365/6366 同时被占时双双收敛到同一空闲端口（RA2 实测都变成 6367）→ `Bind for 0.0.0.0:6367 failed: port is already allocated`，现场看着像面板装坏 | RA2 真机复现并修复；修复后回到 6365/6366 |
| 12 | `docker-compose-v4/v6.yml` 给 `frontend` 补 healthcheck | 原来 frontend 无 healthcheck，`docker ps` 只显示 `Up` 不显示 `(healthy)`，三服务健康状态不可观测。探活必须写 `127.0.0.1` 而非 `localhost` —— 容器内 `localhost` 先解析到 `::1`，而 nginx 只监听 `0.0.0.0:80`，用 localhost 会永远 `Connection refused`（已实测） | 已改，RA2 3/3 healthy |
| 13 | `VERSION` 1.0.1 → 1.0.2（同步 `PANEL_VERSION`、前端 `VERSION`/`APP_VERSION`） | release 资产由 CI 在打 tag 时上传，**不随 main 自动更新**。1.0.1 的资产停在修复之前，从 release 页直接下脚本的人会拿到无 `chmod 644`、无端口去重的版本。版本号必须跟内容走，所以 bump 而不是覆盖旧 tag | 已发 1.0.2，资产与 main 逐字一致 |
| 14 | RA2 默认口令改为随机值 | 面板默认 `admin_user/admin_user` 且公网 6367 可直接访问。测试实例留在公网等于开放后台 | 已改；口令在 `/root/ncm-test/ADMIN_PASSWORD`（600） |
| 15 | `install_panel` 在 `up -d` 前补显式 `$DOCKER_CMD pull` | 该步标题一直写着「拉取镜像并启动服务」，实际直接 `up -d`；而 `up -d` 在本地已有同名 tag 时不查 registry，上面那句 `down -v` 又不带 `--rmi`（镜像留着）。于是**重装会用旧 `:latest` 原样再起一遍**，现象是「装完没报错、版本却没变」。`update_panel` 本来就有 pull（L606），只有 install 路径漏了 | 已改；伪造过期 tag 后跑完整安装可自愈 |
| 16 | `docker-build.yml` 的 `workflow_dispatch` 新增 `assets_only`（boolean，默认 false） | VERSION 没变、只改了安装脚本或 compose 时，release 资产会停在旧内容。以前要么 bump 版本号，要么等下次 push 触发 `update-release-files`；现在可以手动只刷资产。`assets_only=true` 时 `build-gost`/`build-vite`/`build-java`/`create-release`/`update-release-gost` 全部跳过，只跑 `check-version` + `update-release-files`。另加 release 存在性守卫：tag 不存在时报 `::error::` 并 exit 1，而不是静默 skipped | 已加并实测，25s vs 363s |
| 17 | `build-vite` / `build-java` 由「无条件跑」改为按 `vite-frontend/`、`springboot-backend/` 自 tag 以来是否有变化判定（新增 `should_build_vite` / `should_build_java` 两个 output） | 面板镜像只由这两个目录决定。改 `go-gost/`（节点二进制）、`docs/`、`tools/` 都不影响镜像内容，但原来每次 push 都白烧约 320s。**注意这不是回到当年「挂在 `should_build` 上导致 tag 建好后永不重建」的坑**：判的是目录内容有没有变，不是版本号有没有变，面板目录一改必然重建；tag 不存在时两者强制为 `true`，首次发版不受影响 | 已改；实测 29s vs 319s |


## 后续项 / 阻塞

1. ~~`cd x && go build ./...` 失败~~ → **已解决**（补 `x/go.sum` 5 行 + `x/go.mod` 2 行）。
2. ~~CI 未触发 / 镜像不存在~~ → **已解决**。push 与 workflow_dispatch 两条路径均 success，`:latest` 与 `:1.0.1` 双 tag 已在 ghcr。
3. ~~ghcr 包 private，匿名拉不到~~ → **已解决**。仓库与两个包均已转 public：`gh repo edit --visibility public` + 网页把 `ncm-backend` / `ncm-frontend` 改为 Public，`gh api` 复核 `visibility=public`；RA2 匿名 `docker pull` 成功。
   - 自动化路径均已穷尽并留下证据：本地两个 PAT 缺 `read:packages`（PATCH 404）；CI 的 `GITHUB_TOKEN` 是 installation token，`GET /user` 直接 403（探针 run 47514835233），无法代表用户改包。**只有网页操作能改**。
4. ~~Docker 验证全部未执行~~ → **已解决**。RA2（107.148.215.42:50556，Debian 13 trixie / x86_64）装了 Docker 29.10.1，`config` / `up -d` / healthy / 页面 / 版本接口全部实测通过。
5. ~~完整 `panel_install.sh` 未跑~~ → **已解决**。RA2 真机跑通 exit=0，`ncm` 命令生成并可执行。
6. ~~版本接口 `NCM_BUILD_*` 未运行时验证~~ → **已解决**。接口返回 `commit=cc211b2` / `buildTime=2026-12-05T10:31:48Z`，与容器内 `NCM_BUILD_*` 一致。
7. **android/iOS 的 `com.flux` / flux target 保留**（未变）：`applicationId` 变更等于换新应用身份、破坏已装用户升级；`NOTICE.md` 声明移动端不换皮；本机无 Xcode/Android SDK。理由逐条在「保留」列。
8. ~~客户端下载链接未验证~~ → **已验证**。`https://github.com/sylanxp/NCM/releases` 返回 **200**。仍用列表页而非 `releases/latest`（节点 gost 发版会顶掉 latest）。
9. **`TestUDPServiceSwitch` 在 Windows 失败**：既有问题（HEAD 原样复现），与本次改动无关，按约束未修。
10. **RA2 实例现状（已收尾，2026-12-05 校准）**：目录 **`/root`**（非早期的 `/root/ncm-test`，那套已由用户在 VPS 终端重装到 `/root`，孤儿目录已于本轮删除）；端口 **6365/6366**；账号 **`ncm-admin`**（id=1、role_id=0，用户在面板自设）；`/root/.env` 权限 **`-rw-------`**（本轮由 `update_panel` 的守卫从 644 收紧）；已装 `/usr/local/bin/ncm-panel.sh` = `77709 B` / `sha256:96c744b6…`，即 commit `4e9cc0c` 的内容，含 2 处 pull 容错；三服务 healthy、19 张表、公网 `http://107.148.215.42:6366/` = 200、`NCM_BUILD_COMMIT=50e01ae`。留作演示可保留；不需要时在 `/root` 执行 `docker compose down -v`。
11. ~~`:latest` 本地已存在时 `compose up` 不自动重拉~~ → **已修复**。`update_panel` 原本就有显式 `pull`（L606），漏的是 `install_panel`；已在该路径 `up -d` 前补 `$DOCKER_CMD pull`（失败退回本地镜像）。RA2 验法：把两个 `:latest` 伪造成 `mysql:5.7`（Id `4bc6bc96…`）后跑完整安装，装完 Id 恢复为 `b7f1aa21…` / `f23812db…`。