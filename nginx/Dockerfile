# ============================================
# Nginx反向代理 + 静态文件服务 Dockerfile
# ============================================

FROM nginx:alpine

# 安装系统依赖
RUN apk add --no-cache curl

# 复制配置文件
COPY conf.d/ /etc/nginx/conf.d/

# 复制前端静态文件（在docker-compose中通过volume挂载）

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

# 暴露端口
EXPOSE 80 443

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]
