# 🚀 Spring Boot Kafka Microservices & React JS Live Visualizer

A state-of-the-art, event-driven financial microservices platform built with **Spring Boot 3**, **Spring Cloud Eureka**, **Spring Cloud API Gateway Reactive**, a **3-Broker KRaft Apache Kafka Cluster**, **STOMP WebSockets**, and an interactive **React JS Visualizer Dashboard**.

---

## 🌟 Features & Highlights

- **3-Broker Apache Kafka KRaft Cluster**: Zero-Zookeeper 3-broker cluster (`broker-1`, `broker-2`, `broker-3`) running KRaft consensus. Topics configured with **Replication Factor = 3** and **`min.insync.replicas = 2`** for enterprise high availability.
- **Producer & Consumer Idempotency Guaranteed**: Producer configured with `enable.idempotence=true`, `acks=all`, `retries=10`. Consumers implement strict **Idempotency Key (`idempotencyKey`)** deduplication with manual immediate offset commitment (`MANUAL_IMMEDIATE`). Duplicate events are logged, skipped, and offset committed without redundant database writes.
- **Sequential Saga Choreography (Fraud-Gated Execution)**:
  - `payment-service` publishes `PaymentInitiated` event $\rightarrow$ `payment.initiated`.
  - `fraud-service` evaluates risk (Amount $\ge \$1,000,000$, `FRAUD` customer ID, or `HIGH_RISK_SUSPICIOUS` type).
  - **If Passed**: Publishes to `payment.validated` $\rightarrow$ `ledger-service` records DEBIT transaction.
  - **If Flagged**: Publishes to `payment.fraud_rejected` $\rightarrow$ `ledger-service` SKIPS debit recording completely.
- **Zero-Config Real SMTP Email Inbox**: `notification-service` features an embedded zero-config SMTP mail engine (Port 3025) running `donotreply@mobilebanking.com`. Built-in **Live Web Email Inbox** modal inside the React UI lets users view real incoming emails without configuring external passwords.
- **Interactive React JS Visualizer**:
  - **Payment Producer Control**: Test Normal Payments, Duplicate Re-deliveries, and $1.5M Fraudulent Payments in 1 click.
  - **Sequential Architecture Pipeline**: Live glowing state node visualization.
  - **Real-Time Log Terminal**: Powered by STOMP WebSockets, streaming logs from all microservices.
  - **Microservices Idempotency & Ledger Audit**: Audit vault displaying recorded debits and idempotency key registry.

---

## 🛠️ Software Requirements & Prerequisites

Before running this application, ensure you have installed the following software:

| Software | Required Version | Purpose | Download Link |
| :--- | :--- | :--- | :--- |
| **Java Development Kit (JDK)** | **JDK 17+** | Core runtime for Spring Boot 3 microservices | [Download OpenJDK 17](https://adoptium.net/) |
| **Apache Maven** | **3.8.0+** | Build and dependency management tool | [Download Maven](https://maven.apache.org/download.cgi) |
| **Node.js & npm** | **Node v18+** | JavaScript runtime for React JS frontend | [Download Node.js](https://nodejs.org/) |
| **Docker Desktop** | **Docker v24+** | Container engine for 3 KRaft Kafka brokers & Kafka UI | [Download Docker Desktop](https://www.docker.com/products/docker-desktop/) |
| **Git** | **2.x+** | Code repository management | [Download Git](https://git-scm.com/) |

---

## 🏗️ System Architecture & Ports

```mermaid
flowchart TD
    UI[React JS Visualizer :3000] -->|HTTP / WebSockets| GW[API Gateway :8080]
    GW -->|Service Discovery| Eureka[Eureka Server :8761]
    
    GW -->|/api/payments| Producer[Payment Service :8081]
    Producer -->|Topic: payment.initiated| Kafka[3-Broker KRaft Kafka Cluster]
    
    Kafka -->|Group: fraud-service-group| Fraud[Fraud Service :8082]
    
    Fraud -->|Fraud Passed: payment.validated| Kafka
    Fraud -->|Fraud Rejected: payment.fraud_rejected| Kafka
    
    Kafka -->|Group: ledger-service-group| Ledger[Ledger Service :8083]
    Kafka -->|Group: notification-service-group| Notif[Notification Service :8084]
    
    Notif -->|Embedded SMTP :3025| Inbox[Live Web Email Inbox]
    Notif -->|STOMP WebSockets| UI
```

| Component | Port | Description | Tech Stack |
| :--- | :--- | :--- | :--- |
| **React JS App** | `3000` | Visualizer Dashboard, Producer Wizard, Terminal, Email Inbox | Vite, React JS, STOMP WebSockets |
| **Provectus Kafka UI** | `8085` | Topic Browser, Partition Inspector, Consumer Lags | Kafka UI Docker |
| **Confluent Control Center**| `9021` | Enterprise Kafka Metrics & Cluster Health | Confluent Control Center Docker |
| **Eureka Server** | `8761` | Service Discovery & Registry | Spring Cloud Netflix Eureka |
| **API Gateway** | `8080` | Reactive Entrypoint & Dynamic Route Dispatcher | Spring Cloud Gateway Reactive |
| **Payment Service** | `8081` | Payment Event Producer (`enable.idempotence=true`) | Spring Boot, Spring Kafka |
| **Fraud Service** | `8082` | Multi-Rule Fraud Risk Evaluation Engine | Spring Boot, Spring Kafka |
| **Ledger Service** | `8083` | Debit Record & Idempotency Vault | Spring Boot, Spring Kafka |
| **Notification Service** | `8084` | Embedded SMTP (Port 3025) & WebSockets Hub | Spring Mail, STOMP WebSockets |
| **KRaft Broker 1** | `9092` | Kafka Broker 1 (Controller + Broker) | Confluent CP Server 8.2.0 |
| **KRaft Broker 2** | `9093` | Kafka Broker 2 (Controller + Broker) | Confluent CP Server 8.2.0 |
| **KRaft Broker 3** | `9094` | Kafka Broker 3 (Controller + Broker) | Confluent CP Server 8.2.0 |

---

## 📸 Screenshots & Visual Walkthrough

### 1. Main Dashboard & Architecture Overview
![Main Dashboard](docs/images/dashboard_main.png)

### 2. Live Log Terminal & Normal Payment Processing
![Normal Payment Terminal](docs/images/normal_payment_terminal.png)

### 3. Duplicate Event Alert & Consumer Rejection
![Duplicate Event Alert](docs/images/duplicate_event_alert.png)

### 4. Duplicate Event Skipped in Terminal & Audit Vault
![Duplicate Event Terminal](docs/images/duplicate_event_terminal.png)

### 5. Fraud Detection Alert ($1.5M Test) & Debit Rejection
![Fraud Detected Terminal](docs/images/fraud_detected_terminal.png)

---

## 🚀 Step-by-Step Quick Start Guide

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/kafka-spring-boot-microservices.git
cd kafka-spring-boot-microservices
```

### Step 2: Launch 3-Broker KRaft Kafka Cluster
Ensure **Docker Desktop** is running on your machine, then run:
```bash
docker-compose up -d
```
Verify all containers are active:
```bash
docker ps
```
- Open **Provectus Kafka UI**: `http://localhost:8085`

### Step 3: Run Microservices & React Frontend
#### Option A: One-Click Launcher (Windows)
```cmd
run-services.cmd
```

#### Option B: Manual Launch
1. **Compile Backend**:
   ```bash
   mvn clean package -DskipTests
   ```
2. **Start Microservices** (in separate terminals):
   ```bash
   java -jar eureka-server/target/eureka-server-1.0.0.jar
   java -jar api-gateway/target/api-gateway-1.0.0.jar
   java -jar payment-service/target/payment-service-1.0.0.jar
   java -jar fraud-service/target/fraud-service-1.0.0.jar
   java -jar ledger-service/target/ledger-service-1.0.0.jar
   java -jar notification-service/target/notification-service-1.0.0.jar
   ```
3. **Start React Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Step 4: Access Application Visualizer
Navigate to **`http://localhost:3000`** in your browser!

---

## 📋 Payment Event Payload Schema

```json
{
  "eventType": "PaymentInitiated",
  "eventTime": "2026-08-24T22:30:00Z",
  "sourceSystem": "mobile-banking",
  "correlationId": "corr-1001",
  "idempotencyKey": "idem-1001",
  "paymentId": "PAY12345",
  "customerId": "cust1998",
  "accountID": "ACC-998877",
  "amount": "2500.00",
  "currency": "USD",
  "channel": "MOBILE",
  "paymentType": "P2P",
  "status": "INITIATED"
}
```

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
