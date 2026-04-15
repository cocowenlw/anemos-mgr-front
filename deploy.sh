#!/usr/bin/env bash
# =================================================================
# Anemos Mgr Front 部署脚本
# =================================================================
# 用法:  ./deploy.sh
# =================================================================

set -euo pipefail

# ============ 配置区（修改这里即可，所有人共用） ============
REMOTE_HOST="172.18.3.19"
REMOTE_USER="wenlw"
REMOTE_DIR="/home/wenlw/work/tenfong/anemos"
REGISTRY="${REMOTE_HOST}:15000"
PLATFORM="linux/amd64"
REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"

SERVICE_NAME="anemos-mgr-front"
IMAGE="${REGISTRY}/anemos/${SERVICE_NAME}:latest"

GREEN='\033[0;32m'; CYAN='\033[0;36m'; NC='\033[0m'
log() { echo -e "${CYAN}[deploy]${NC} $*"; }
ok()  { echo -e "${GREEN}[  ok  ]${NC} $*"; }

# 检查 Dockerfile，没有则使用默认模板
if [[ ! -f "${REPO_ROOT}/Dockerfile" ]]; then
    log "No Dockerfile found, creating one..."
    cat > "${REPO_ROOT}/Dockerfile" <<'DOCKERFILE'
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
DOCKERFILE
    log "Created default Dockerfile"
fi

echo ""
log "Building ${SERVICE_NAME} -> ${IMAGE}"
docker build --platform "${PLATFORM}" -t "${IMAGE}" "${REPO_ROOT}"
ok "Built ${IMAGE}"

log "Pushing ${IMAGE}"
docker push "${IMAGE}"
ok "Pushed ${IMAGE}"

log "Restarting on remote..."
ssh "${REMOTE_USER}@${REMOTE_HOST}" \
    "cd ${REMOTE_DIR} && docker compose pull ${SERVICE_NAME} && docker compose up -d --no-deps ${SERVICE_NAME}"
ok "Done! ${SERVICE_NAME} deployed."
