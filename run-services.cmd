@echo off
echo ========================================================
echo   Spring Boot Kafka Microservices & React UI Launcher
echo ========================================================

echo.
echo [1/7] Starting Eureka Discovery Server (Port 8761)...
start "Eureka Server [8761]" java -jar eureka-server\target\eureka-server-1.0.0.jar

echo.
echo Waiting 8 seconds for Eureka Server to initialize...
timeout /t 8 /nobreak >nul

echo.
echo [2/7] Starting API Gateway (Port 8080)...
start "API Gateway [8080]" java -jar api-gateway\target\api-gateway-1.0.0.jar

echo.
echo [3/7] Starting Payment Producer Service (Port 8081)...
start "Payment Service [8081]" java -jar payment-service\target\payment-service-1.0.0.jar

echo.
echo [4/7] Starting Fraud Consumer Service (Port 8082)...
start "Fraud Service [8082]" java -jar fraud-service\target\fraud-service-1.0.0.jar

echo.
echo [5/7] Starting Ledger Consumer Service (Port 8083)...
start "Ledger Service [8083]" java -jar ledger-service\target\ledger-service-1.0.0.jar

echo.
echo [6/7] Starting Notification & WebSocket Service (Port 8084)...
start "Notification Service [8084]" java -jar notification-service\target\notification-service-1.0.0.jar

echo.
echo [7/7] Starting React JS Frontend (Port 3000)...
start "React UI [Port 3000]" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   All Microservices & React Frontend launched!
echo   React App UI     : http://localhost:3000
echo   Kafka UI         : http://localhost:8085
echo   Eureka Dashboard : http://localhost:8761
echo   API Gateway      : http://localhost:8080
echo ========================================================
