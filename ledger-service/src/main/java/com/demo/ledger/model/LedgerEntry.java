package com.demo.ledger.model;

import java.time.Instant;

public class LedgerEntry {
    private String transactionId;
    private String idempotencyKey;
    private String paymentId;
    private String customerId;
    private String accountId;
    private String amount;
    private String currency;
    private String entryType; // DEBIT / CREDIT
    private String processedAt;

    public LedgerEntry(String transactionId, String idempotencyKey, String paymentId, String customerId, 
                       String accountId, String amount, String currency, String entryType) {
        this.transactionId = transactionId;
        this.idempotencyKey = idempotencyKey;
        this.paymentId = paymentId;
        this.customerId = customerId;
        this.accountId = accountId;
        this.amount = amount;
        this.currency = currency;
        this.entryType = entryType;
        this.processedAt = Instant.now().toString();
    }

    public String getTransactionId() { return transactionId; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getPaymentId() { return paymentId; }
    public String getCustomerId() { return customerId; }
    public String getAccountId() { return accountId; }
    public String getAmount() { return amount; }
    public String getCurrency() { return currency; }
    public String getEntryType() { return entryType; }
    public String getProcessedAt() { return processedAt; }
}
