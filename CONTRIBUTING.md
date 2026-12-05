# 贡献与 CI 约定

本仓的 CI 成本并不均匀：一次 push 可能只花 29 秒，也可能花 5 分钟以上。
这份文档说明**改动哪个目录会触发什么**，以及提交时该不该带跳过关键字。

> 下面的数字都是实测值（2026-12-05，run `47528052839` = 29s / run `47525048980` = 319s）。

## 一、改动目录 → CI 行为

| 你改了哪里 | 会跑的 job | 实测耗时 |
|---|---|---|
| 只改 `docs/`、`*.md`、`tools/` | `check-version` + `update-release-files` | **约 30s** |
| `go-gost/`（节点二进制） | 上面两个 + `build-gost` + `update-release-gost` | 数分钟，**不重建面板镜像** |
| `vite-frontend/` | 上面 + `build-vite` | **约 320s** |
| `springboot-backend/` | 上面 + `build-java` | **约 320s** |
| 改了 `docker-build.yml:5` 的 `VERSION` | 全量 + `create-release`（建 tag 与 release） | 最长 |

两条判定原则：

- **面板镜像只由 `vite-frontend/` 与 `springboot-backend/` 决定。** 这两个目录自 tag 以来没变化时，
  `build-vite` / `build-java` 会被跳过（判定见 `docker-build.yml` 的 `should_build_vite` / `should_build_java`）。
- **`go-gost/` 是节点二进制，跟面板镜像无关。** 改它不会重建面板镜像，只会重发 `gost-amd64` / `gost-arm64`。

## 二、什么时候带跳过关键字

GitHub 的跳过关键字会让整个 push 不跑任何 workflow。

| 场景 | 带不带 | 理由 |
|---|---|---|
| 纯文档 / 注释，且不需要刷 release 资产 | **带** | 0s |
| 改了 `docs/` 或 `*.md`，但希望 release 资产顺手刷一遍 | 不带 | 约 30s，`update-release-files` 会重传 5 个文本资产 |
| 改了 `go-gost/` | **绝不带** | 否则节点二进制不会重发，机器装到的还是旧 gost |
| 改了 `vite-frontend/` 或 `springboot-backend/` | **绝不带** | 否则 `:latest` 不更新，重装面板拿到旧镜像 |
| 改了 `VERSION` | **绝不带** | 否则不会建 tag 与 release |

## 三、跳过关键字是子串匹配

它按**整条提交消息**做子串匹配，写在正文里同样生效，不需要是 trailer。

踩过的实例：某次提交正文为了说明「本次故意不带」，把那个字面量写进了消息，结果整个 run 没触发。

**要触发，就必须让整条消息完全不含该字面量。**

## 四、发版

`VERSION` 分布在 3 个文件、4 个位置，改完要一起改：

| 位置 | 常量 |
|---|---|
| `.github/workflows/docker-build.yml:5` | `VERSION` |
| `springboot-backend/src/main/java/com/admin/controller/VersionController.java:35` | `PANEL_VERSION` |
| `vite-frontend/src/config/site.ts:7` | `VERSION` |
| `vite-frontend/src/config/site.ts:8` | `APP_VERSION` |

`android-app` / `ios-app` 的版本号不在本流程内（移动端不随面板发版）。

### 只改脚本或 compose、不想 bump 版本

用「仅刷资产」模式：

```bash
gh workflow run 'Build and Push Images Based on Version' --ref main -f assets_only=true
```

它只跑 `check-version` + `update-release-files`，约 25s，不重建镜像与 gost 二进制。
对应 tag 不存在时会直接报错退出（`::error::release X 不存在`），不会静默跳过。

### 不要覆盖已有 tag

版本号要跟内容走。如果 release `1.0.2` 的资产需要变，就发 `1.0.3`，
而不是把 `1.0.2` 的资产换掉 —— 否则同一个版本号指向过两套内容，回滚时无从判断。

## 五、排查 CI 时的两个坑

### `actions/runs?head_sha=<sha>` 不可靠

它有索引延迟，对刚触发的 commit 会返回 `total_count=0`，但不代表没跑。
要确认某次 push 有没有触发，用事件列表：

```bash
gh api "repos/sylanxp/NCM/actions/runs?event=push&per_page=10" \
  --jq '.workflow_runs[] | "\(.id)  \(.head_sha[0:7])"'
```

### job 被 skip 不等于失败

`create-release` 的 `needs` 含 `build-vite` / `build-java`，它们 skipped 不算 failure，
只要 `if` 成立就会跑。判断发版是否正常，看 `create-release` 的结论，
不要因为上游 job 是 skipped 就以为出问题了。

## 六、能本地先验的，不要推到 CI 上验

CI 里 `check-version` 用的是这段判定，本地跑一遍就知道这次 push 会跳过哪些 job：

```bash
TAG_COMMIT=$(git rev-list -n 1 1.0.2)
for d in vite-frontend/ springboot-backend/ go-gost/; do
  git diff --quiet --ignore-all-space --ignore-blank-lines $TAG_COMMIT HEAD -- "$d" \
    && echo "$d unchanged" || echo "$d CHANGED"
done
```

同理，`panel_install.sh` 改完先跑 `bash -n`，不要用一次 5 分钟的 CI run 当语法检查器。