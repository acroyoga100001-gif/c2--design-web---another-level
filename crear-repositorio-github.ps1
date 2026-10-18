# Script para crear el repositorio en GitHub y subir el código
# Necesitas un Personal Access Token de GitHub

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubToken,
    
    [Parameter(Mandatory=$false)]
    [string]$RepoName = "acroyoga-web",
    
    [Parameter(Mandatory=$false)]
    [string]$GitHubUsername = ""
)

$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$gitPath = "C:\Program Files\Git\bin\git.exe"

Write-Host "=== Creando repositorio en GitHub ===" -ForegroundColor Cyan

# Si no se proporciona el username, intentar obtenerlo de la API
if ([string]::IsNullOrEmpty($GitHubUsername)) {
    Write-Host "Obteniendo información del usuario de GitHub..." -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "token $GitHubToken"
            "Accept" = "application/vnd.github.v3+json"
        }
        $userInfo = Invoke-RestMethod -Uri "https://api.github.com/user" -Headers $headers
        $GitHubUsername = $userInfo.login
        Write-Host "Usuario detectado: $GitHubUsername" -ForegroundColor Green
    } catch {
        Write-Host "Error al obtener información del usuario. Necesitas proporcionar tu nombre de usuario de GitHub." -ForegroundColor Red
        Write-Host "Ejecuta: .\crear-repositorio-github.ps1 -GitHubToken 'TU_TOKEN' -GitHubUsername 'TU_USUARIO'" -ForegroundColor Yellow
        exit 1
    }
}

# Crear el repositorio en GitHub
Write-Host "`nCreando repositorio '$RepoName' en GitHub..." -ForegroundColor Yellow

$body = @{
    name = $RepoName
    description = "Proyecto Next.js ACROYOGA"
    private = $false
    auto_init = $false
} | ConvertTo-Json

$headers = @{
    "Authorization" = "token $GitHubToken"
    "Accept" = "application/vnd.github.v3+json"
}

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body -ContentType "application/json"
    Write-Host "✓ Repositorio creado exitosamente!" -ForegroundColor Green
    Write-Host "  URL: $($response.html_url)" -ForegroundColor Cyan
} catch {
    Write-Host "Error al crear el repositorio:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    
    # Si el repositorio ya existe, continuar
    if ($_.Exception.Message -like "*already exists*") {
        Write-Host "El repositorio ya existe. Continuando..." -ForegroundColor Yellow
    } else {
        exit 1
    }
}

# Conectar el repositorio local con GitHub
Write-Host "`nConectando repositorio local con GitHub..." -ForegroundColor Yellow
$repoUrl = "https://github.com/$GitHubUsername/$RepoName.git"

# Verificar si ya existe el remote
$existingRemote = & $gitPath remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "Actualizando remote 'origin'..." -ForegroundColor Yellow
    & $gitPath remote set-url origin $repoUrl
} else {
    Write-Host "Agregando remote 'origin'..." -ForegroundColor Yellow
    & $gitPath remote add origin $repoUrl
}

Write-Host "✓ Remote configurado" -ForegroundColor Green

# Configurar la URL con token para autenticación
$repoUrlWithToken = "https://$GitHubToken@github.com/$GitHubUsername/$RepoName.git"
& $gitPath remote set-url origin $repoUrlWithToken

# Subir el código
Write-Host "`nSubiendo código a GitHub..." -ForegroundColor Yellow
try {
    & $gitPath push -u origin main
    Write-Host "`n✓ ¡Código subido exitosamente a GitHub!" -ForegroundColor Green
    Write-Host "`nRepositorio: https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Cyan
} catch {
    Write-Host "Error al subir el código. Intenta manualmente:" -ForegroundColor Red
    Write-Host "  git push -u origin main" -ForegroundColor Yellow
}

# Restaurar la URL sin token (más seguro)
& $gitPath remote set-url origin $repoUrl

Write-Host "`n=== ¡Completado! ===" -ForegroundColor Cyan





