# Guía para Subir el Proyecto a GitHub

## Paso 1: Instalar Git (si no está instalado)

1. Descarga Git desde: https://git-scm.com/download/win
2. Instala Git siguiendo el asistente de instalación
3. Reinicia la terminal/PowerShell después de la instalación

## Paso 2: Verificar que Git está instalado

Abre PowerShell o CMD y ejecuta:
```powershell
git --version
```

Si muestra una versión, Git está instalado correctamente.

## Paso 3: Configurar Git (solo la primera vez)

```powershell
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@ejemplo.com"
```

## Paso 4: Inicializar el repositorio Git

Navega a la carpeta del proyecto y ejecuta:

```powershell
cd c:\Users\proto\Desktop\PROJECTS\c2--design-web---another-level
git init
```

## Paso 5: Agregar todos los archivos

```powershell
git add .
```

## Paso 6: Hacer el primer commit

```powershell
git commit -m "Initial commit: proyecto Next.js"
```

## Paso 7: Crear un repositorio en GitHub

1. Ve a https://github.com y inicia sesión
2. Haz clic en el botón "+" (arriba a la derecha) y selecciona "New repository"
3. Nombra el repositorio (ejemplo: `c2-design-web-another-level`)
4. **NO** marques "Initialize this repository with a README" (ya tienes archivos)
5. Haz clic en "Create repository"

## Paso 8: Conectar tu proyecto local con GitHub

GitHub te mostrará comandos. Usa estos (reemplaza `TU-USUARIO` y `TU-REPOSITORIO`):

```powershell
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
git branch -M main
git push -u origin main
```

## Paso 9: Subir el código

```powershell
git push -u origin main
```

Si te pide autenticación:
- Usa un **Personal Access Token** (no tu contraseña)
- Crea uno en: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
- Permisos necesarios: `repo` (acceso completo a repositorios)

---

## Comandos Rápidos (Resumen)

```powershell
# 1. Inicializar
git init

# 2. Agregar archivos
git add .

# 3. Hacer commit
git commit -m "Initial commit"

# 4. Conectar con GitHub (reemplaza la URL)
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git

# 5. Subir código
git push -u origin main
```

---

## Para futuros cambios

Cuando hagas cambios en el proyecto:

```powershell
git add .
git commit -m "Descripción de los cambios"
git push
```

---

## Solución de Problemas

### Error: "git is not recognized"
- Git no está instalado o no está en el PATH
- Reinstala Git y marca la opción "Add to PATH" durante la instalación

### Error: "Authentication failed"
- Usa un Personal Access Token en lugar de tu contraseña
- Crea uno nuevo en GitHub Settings → Developer settings

### Error: "Repository not found"
- Verifica que el nombre del repositorio y usuario sean correctos
- Asegúrate de tener permisos en el repositorio





