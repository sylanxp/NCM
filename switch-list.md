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

**额外改动（不在 190 行命中内）**：`go-gost/x/go.sum` +5 行、`go-gost/x/go.mod` +2 行 —— 补的是 `github.com/go-ole/go-ole` 与 `github.com/yusufpapurcu/wmi` 的缺失条目，让 `cd x && go build ./...` 从「HEAD 就失败」转为通过。**不是 module path 改名**，`module github.com/go-gost/x` 原样保留。

**最终改动面：27 文件**（25 个源码/配置 + `go.mod` + `go.sum`），`git diff --stat` = `+78 / −61`。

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

## 换名以外的行为差异（单列，不与本次改动混在一起）

| # | 差异 | 影响 | 现状 |
|---|---|---|---|
| 1 | 镜像从 `ghcr.io/teminuosi/*` 改为 `ghcr.io/sylanxp/ncm-*` | **v4/v6 compose 会 404，直到 CI 首次推送自有镜像**。`docker-build.yml` 已同步改推送目标，但推送需要 `sylanxp` 账号的 `write:packages` 权限 | 已改，未跑 CI |
| 2 | 客户端下载链接从博客页 `3yuedaohang.com/tms-download.html` 改为 GitHub `releases` 列表页 | 指向位置变了，用户需自己挑安装包；原博客页按云端配置动态拼地址的能力丢失 | 已改，未验证线上跳转 |
| 3 | `panel_install.sh` 的下载源改为 `raw.githubusercontent.com/sylanxp/NCM/main/*` | 依赖该仓 `main` 分支上确实存在 `docker-compose-v4.yml`/`v6.yml`/`gost.sql`/`panel_install.sh` 四个文件（**已在本仓确认存在**） | 已改，未做真实网络拉取 |
| 4 | `TMS_BUILD_*` → `NCM_BUILD_*` | 旧镜像里的环境变量名不再被新代码读取；**面板自更新后第一次启动会显示 commit=dev**，直到用新 Dockerfile 重建镜像 | 已改，写入端+读取端同步 |
| 5 | `TMS_ALLOW_ULA_V6` → `NCM_ALLOW_ULA_V6` | 若有人在部署机上显式 `export TMS_ALLOW_ULA_V6=1`，改名后失效（该变量仅测试用，面板/客户端均未写入） | 已改，读取端+测试端同步 |
| 6 | `vite-frontend/package.json` `name: flux-panel` → `ncm-panel` | 仅 npm 包名，不影响构建产物 | 已改 |


## 后续项 / 阻塞

1. ~~`cd x && go build ./...` 失败~~ → **本轮已解决**。补了 `go-gost/x/go.sum` 5 行（`go-ole` ×2、`yusufpapurcu/wmi` ×2、`x/sys@2019` ×1）和 `go-gost/x/go.mod` 2 行（两个 `// indirect` require）。`go build ./...`、`go vet ./...`、`go mod verify` 均通过。**根因是既有缺陷**（HEAD a68061e 原样复现），本次只是补齐，未改任何 `x/` 协议实现。
2. **Docker 侧完全未验证**：本机无 Docker CLI/Desktop，`docker compose config`、镜像构建、容器启动都没跑。**v4/v6 compose 现在会 404，直到 CI 首次把镜像推到 `ghcr.io/sylanxp/*`** —— 见「换名以外的行为差异」第 1 条。
3. **CI 未触发**：`docker-build.yml` / `release-gost.yml` / `build-client.yml` 均未跑；`ghcr.io/sylanxp/*` 是否存在取决于首次推送（需 `write:packages`）。
4. **完整 `panel_install.sh` 未跑**：需 root + Docker + 联网拉镜像；只验证了语法、命令生成、守卫判定三段。
5. **`tools/apply-branding.mjs` 基线已过期**：`find` 侧写死 `Teminuosi/Tms`、`/opt/tms`、`TMS_`、`tms-backend`、`tms-download.html`。面板正文改成 `sylanxp/NCM` 后再跑 `--brand` 会**匹配不到、静默不替换**。不在 7 类待改点内，未动。
6. **android/iOS 的 `com.flux` / flux target 保留**：`applicationId` 变更等于换新应用身份、破坏已装用户升级，`NOTICE.md` 声明移动端不换皮，本机也无 Xcode/Android SDK 可验证。理由逐条在「保留」列。
7. **客户端下载链接**：已改用 `https://github.com/sylanxp/NCM/releases` 列表页（`releases/latest` 会被 gost 节点发版顶掉）；**线上跳转未验证**。
8. **`TestUDPServiceSwitch` 在 Windows 失败**：既有问题（HEAD 原样复现），与本次改动无关，未修。