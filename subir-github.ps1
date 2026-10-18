# Script para subir el proyecto a GitHub
# Ejecuta este script después de instalar Git

Write-Host "=== Configurando Git y preparando para GitHub ===" -ForegroundColor Cyan

# Configurar Git con tus datos
Write-Host "`n1. Configurando Git..." -ForegroundColor Yellow
& git config --global user.name "ACROYOGA"
& git config --global user.email "acroyoga100001@gmail.com"

Write-Host "✓ Git configurado" -ForegroundColor Green

# Inicializar repositorio
Write-Host "`n2. Inicializando repositorio Git..." -ForegroundColor Yellow
& git init

Write-Host "✓ Repositorio inicializado" -ForegroundColor Green

# Agregar todos los archivos
Write-Host "`n3. Agregando archivos..." -ForegroundColor Yellow
& git add .

Write-Host "✓ Archivos agregados" -ForegroundColor Green

# Hacer commit inicial
Write-Host "`n4. Haciendo commit inicial..." -ForegroundColor Yellow
& git commit -m "Initial commit: Proyecto Next.js ACROYOGA"

Write-Host "✓ Commit realizado" -ForegroundColor Green

# Crear rama main
Write-Host "`n5. Configurando rama main..." -ForegroundColor Yellow
& git branch -M main

Write-Host "✓ Rama main configurada" -ForegroundColor Green

Write-Host "`n=== ¡Listo! ===" -ForegroundColor Cyan
Write-Host "`nAhora necesitas:" -ForegroundColor Yellow
Write-Host "1. Crear un repositorio en GitHub (ve a https://github.com/new)" -ForegroundColor White
Write-Host "   - Nombre sugerido: acroyoga-web o c2-design-web-another-level" -ForegroundColor White
Write-Host "   - NO marques 'Initialize with README'" -ForegroundColor White
Write-Host "`n2. Después de crear el repositorio, ejecuta:" -ForegroundColor Yellow
Write-Host "   git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git" -ForegroundColor White
Write-Host "   git push -u origin main" -ForegroundColor White
Write-Host "`n3. Si te pide autenticación, usa un Personal Access Token" -ForegroundColor Yellow
Write-Host "   (no tu contraseña). Créalo en:" -ForegroundColor White
Write-Host "   GitHub → Settings → Developer settings → Personal access tokens" -ForegroundColor White

Write-Host "`n¿Quieres que intente crear el repositorio automáticamente?" -ForegroundColor Cyan
Write-Host "Necesitarás un Personal Access Token de GitHub con permisos 'repo'" -ForegroundColor Yellow





