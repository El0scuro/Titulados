# ---------- Build stage ----------
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    # Instalar pnpm
    RUN npm install -g pnpm@8
    
    # Copiar los archivos de dependencias
    COPY package.json pnpm-lock.yaml ./
    
    # Instalar dependencias, incluidas las de desarrollo
    RUN pnpm install --frozen-lockfile=false
    
    # Copiar el código fuente
    COPY . .
    
    # Comprobar que Nest CLI está disponible
    RUN pnpm exec nest --version
    
    # Compilar el backend
    RUN pnpm build
    
    
    # ---------- Production stage ----------
    FROM node:20-alpine AS production
    
    WORKDIR /app
    
    # Instalar pnpm
    RUN npm install -g pnpm@8
    
    # Copiar los archivos de dependencias
    COPY package.json pnpm-lock.yaml ./
    
    # Instalar únicamente las dependencias de producción
    RUN pnpm install --prod --frozen-lockfile=false
    
    # Copiar la compilación generada en la etapa anterior
    COPY --from=builder /app/dist ./dist
    
    # Copiar los archivos del backend
    COPY --from=builder /app/src/archivos ./src/archivos
    
    EXPOSE 4300
    
    CMD ["node", "dist/main.js"]