# Newton Fractal

一个基于 React、TypeScript 与 WebGL2 的交互式牛顿分形实验项目。画布中的每个像素都在 GPU 上执行牛顿迭代；拖动白色根节点即可实时改变吸引域。

## 本地开发

项目要求 Node.js 22.13–22.x，并固定使用 pnpm 11.20.0。

```bash
corepack enable
corepack prepare pnpm@11.20.0 --activate
pnpm install --frozen-lockfile
pnpm dev
```

提交前运行完整检查：

```bash
pnpm check
```

该命令依次执行格式检查、ESLint、TypeScript、生产构建和依赖安全审计。

## 构建路径

默认构建使用根路径 `/`，适用于本地预览和容器：

```bash
pnpm build
```

子路径部署通过 `VITE_BASE_PATH` 指定：

```bash
VITE_BASE_PATH=/newton-fractal/ pnpm build
```

GitHub Pages 工作流会根据仓库 Pages 配置自动提供该值。

## GitHub Pages

站点目标地址为 <https://yly-12.github.io/newton-fractal/>。

仓库需要在 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。之后每次推送 `main`，CI 验证通过后会自动部署 `dist`。

## 容器

本地构建并运行：

```bash
docker build -t newton-fractal .
docker run --rm -p 8080:80 newton-fractal
```

然后访问 <http://localhost:8080>。容器提供 `/` 健康检查，并为带内容哈希的静态资源设置长期缓存。

预构建镜像发布至 GitHub Container Registry：

```bash
docker pull ghcr.io/yly-12/newton-fractal:latest
```

镜像支持 `linux/amd64` 和 `linux/arm64`：

- 推送 `main`：发布 `latest`、`main` 和 `sha-*`。
- 推送 `v1.2.3` 标签：发布 `1.2.3`、`1.2`、`1` 和 `sha-*`。
- Pull Request：只验证镜像构建，不推送镜像。

## 项目演化

后续产品方向、技术债、路线图和 Agent 协作约定见 [`docs/EVOLUTION.md`](docs/EVOLUTION.md)。
