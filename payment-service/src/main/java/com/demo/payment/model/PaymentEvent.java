package com.demo.payment.model;

import java.io.Serializable;

public class PaymentEvent implements Serializable {
    private String eventType;
    private String eventTime;
    private String sourceSystem;
    private String correlationId;
    private String idempotencyKey;
    private String paymentId;
    private String customerId;
    private String accountID;
    private String amount;
    private String currency;
    private String channel;
    private String paymentType;
    private String status;

    public PaymentEvent() {
    }

    public PaymentEvent(String eventType, String eventTime, String sourceSystem, String correlationId, 
                        String idempotencyKey, String paymentId, String customerId, String accountID, 
                        String amount, String currency, String channel, String paymentType, String status) {
        this.eventType = eventType;
        this.eventTime = eventTime;
        this.sourceSystem = sourceSystem;
        this.correlationId = correlationId;
        this.idempotencyKey = idempotencyKey;
        this.paymentId = paymentId;
        this.customerId = customerId;
        this.accountID = accountID;
        this.amount = amount;
        this.currency = currency;
        this.channel = channel;
        this.paymentType = paymentType;
        this.status = status;
    }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getEventTime() { return eventTime; }
    public void setEventTime(String eventTime) { this.eventTime = eventTime; }

    public String getSourceSystem() { return sourceSystem; }
    public void setSourceSystem(String sourceSystem) { this.sourceSystem = sourceSystem; }

    public String getCorrelationId() { return correlationId; }
    public void setCorrelationId(String correlationId) { this.correlationId = correlationId; }

    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }

    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getAccountID() { return accountID; }
    public void setAccountID(String accountID) { this.accountID = accountID; }

    public String getAmount() { return amount; }
    public void setAmount(String amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getPaymentType() { return paymentType; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
