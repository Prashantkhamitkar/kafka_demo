@echo off
echo ========================================================
echo   Testing Kafka Producer & Consumer Idempotency Flow
echo ========================================================

echo.
echo [STEP 1] Registering User with Email Address...
curl -X POST http://localhost:8080/api/users/register ^
  -H "Content-Type: application/json" ^
  -d "{\"customerId\":\"cust1998\",\"fullName\":\"Prashant Kumar\",\"email\":\"prashant@example.com\"}"

echo.
echo.
echo [STEP 2] Initiating Payment (Idempotency Key: idem-1001)...
curl -X POST http://localhost:8080/api/payments/initiate ^
  -H "Content-Type: application/json" ^
  -d "{\"eventType\":\"PaymentInitiated\",\"eventTime\":\"2026-08-24T19:30:00Z\",\"sourceSystem\":\"mobile-banking\",\"correlationId\":\"corr-1001\",\"idempotencyKey\":\"idem-1001\",\"paymentId\":\"PAY12345\",\"customerId\":\"cust1998\",\"accountID\":\"ACC-998877\",\"amount\":\"2500.00\",\"currency\":\"USD\",\"channel\":\"MOBILE\",\"paymentType\":\"P2P\",\"status\":\"INITIATED\"}"

echo.
echo.
echo Waiting 3 seconds for consumers to process event...
timeout /t 3 /nobreak >nul

echo.
echo [STEP 3] Resending DUPLICATE Payment with SAME Idempotency Key (idem-1001)...
curl -X POST http://localhost:8080/api/payments/initiate ^
  -H "Content-Type: application/json" ^
  -d "{\"eventType\":\"PaymentInitiated\",\"eventTime\":\"2026-08-24T19:30:00Z\",\"sourceSystem\":\"mobile-banking\",\"correlationId\":\"corr-1001\",\"idempotencyKey\":\"idem-1001\",\"paymentId\":\"PAY12345\",\"customerId\":\"cust1998\",\"accountID\":\"ACC-998877\",\"amount\":\"2500.00\",\"currency\":\"USD\",\"channel\":\"MOBILE\",\"paymentType\":\"P2P\",\"status\":\"INITIATED\"}"

echo.
echo.
echo [STEP 4] Fetching Ledger Entries to Verify Single Recording...
curl -X GET http://localhost:8083/api/ledger/entries

echo.
echo.
echo [STEP 5] Fetching Fraud Service Idempotency Keys...
curl -X GET http://localhost:8082/api/fraud/idempotency-keys

echo.
echo ========================================================
echo   Test Execution Complete!
echo ========================================================
