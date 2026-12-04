# ---------- Build stage ----------
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    # Instalar una versión fija de pnpm compatible con lockfile v9
    RUN npm install -g pnpm@10.12.1
    
    # Copiar archivos de dependencias
    COPY package.json pnpm-lock.yaml ./
    
    # Copiar la configuración de pnpm, si existe
    # La instalación se realizará en el siguiente paso
    RUN pnpm install --frozen-lockfile=false
    
    # Copiar el código fuente
    COPY . .
    
    # Compilar Next.js
    RUN pnpm build
    
    
    # ---------- Production stage ----------
    FROM node:20-alpine AS production
    
    WORKDIR /app
    
    # Instalar la misma versión de pnpm
    RUN npm install -g pnpm@10.12.1
    
    # Copiar archivos de dependencias
    COPY package.json pnpm-lock.yaml ./
    
    # Instalar dependencias de producción
    RUN pnpm install --prod --frozen-lockfile=false
    
    # Copiar la compilación de Next.js
    COPY --from=builder /app/.next ./.next
    COPY --from=builder /app/public ./public
    
    EXPOSE 3000
    
    CMD ["pnpm", "start"]