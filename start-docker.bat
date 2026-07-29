@echo off
echo 🐳 Starting Task Management System with Collabora Online in Docker...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Docker is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

echo ✅ Docker is running
echo.

REM Check if docker-compose.yml exists
if not exist "docker-compose.yml" (
    echo ❌ Error: docker-compose.yml not found. Please run this script from the project root.
    pause
    exit /b 1
)

echo 📦 Building and starting services...
echo This may take 5-10 minutes on first run...
echo.

REM Build and start services
docker compose up --build -d

REM Wait for services to be healthy
echo.
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check service status
echo.
echo 📊 Service Status:
docker compose ps

echo.
echo ✨ Startup complete!
echo.
echo 🌐 Access the application:
echo    Frontend:   http://localhost:5173
echo    Backend:    http://localhost:8080
echo    Collabora:  http://localhost:9980
echo.
echo 📝 View logs:
echo    docker compose logs -f
echo.
echo 🛑 Stop services:
echo    docker compose down
echo.

pause
