# ============================================
# Node.js 后端API服务 Dockerfile
# ============================================

FROM node:20-alpine

WORKDIR /app

# 安装系统依赖
RUN apk add --no-cache curl

# 复制package文件
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY src/ ./src/

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:${PORT:-8001}/api/health || exit 1

# 环境变量
ENV NODE_ENV=production
ENV PORT=8001

# 暴露端口
EXPOSE 8001

# 启动服务
CMD ["node", "src/server.js"]
