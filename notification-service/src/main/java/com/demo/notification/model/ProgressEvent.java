package com.demo.notification.model;

import java.time.Instant;

public class ProgressEvent {
    private String step;
    private String serviceName;
    private String message;
    private String paymentId;
    private String idempotencyKey;
    private String customerId;
    private String timestamp;
    private String status;
    private boolean duplicate;

    public ProgressEvent() {
    }

    public ProgressEvent(String step, String serviceName, String message, String paymentId, 
                         String idempotencyKey, String customerId, String status, boolean duplicate) {
        this.step = step;
        this.serviceName = serviceName;
        this.message = message;
        this.paymentId = paymentId;
        this.idempotencyKey = idempotencyKey;
        this.customerId = customerId;
        this.timestamp = Instant.now().toString();
        this.status = status;
        this.duplicate = duplicate;
    }

    public String getStep() { return step; }
    public String getServiceName() { return serviceName; }
    public String getMessage() { return message; }
    public String getPaymentId() { return paymentId; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getCustomerId() { return customerId; }
    public String getTimestamp() { return timestamp; }
    public String getStatus() { return status; }
    public boolean isDuplicate() { return duplicate; }
}
