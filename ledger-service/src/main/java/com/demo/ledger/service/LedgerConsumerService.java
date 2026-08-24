package com.demo.ledger.service;

import com.demo.ledger.model.LedgerEntry;
import com.demo.ledger.model.PaymentEvent;
import com.demo.ledger.model.ProgressEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collection;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LedgerConsumerService {

    private static final Logger log = LoggerFactory.getLogger(LedgerConsumerService.class);

    private final Map<String, LedgerEntry> ledgerRepository = new ConcurrentHashMap<>();
    private final RestTemplate restTemplate = new RestTemplate();

    // 1. Consume Validated Payments (Fraud Passed) -> Record Debit Entry
    @KafkaListener(topics = "${app.kafka.topic.validated:payment.validated}", groupId = "ledger-service-group")
    public void consumePaymentValidated(@Payload PaymentEvent event,
                                        @Header(KafkaHeaders.RECEIVED_KEY) String key,
                                        @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                                        @Header(KafkaHeaders.OFFSET) long offset,
                                        Acknowledgment acknowledgment) {

        String idempotencyKey = event.getIdempotencyKey();
        log.info("[LEDGER SERVICE] Received VALIDATED payment event at offset {} in partition {}. IdempotencyKey: {}, PaymentID: {}", 
                offset, partition, idempotencyKey, event.getPaymentId());

        // Broadcast reception over WebSocket
        notifyWebSocketHub(new ProgressEvent(
                "LEDGER_RECEIVED",
                "ledger-service",
                "Ledger Service consumed VALIDATED payment event from topic payment.validated",
                event.getPaymentId(),
                idempotencyKey,
                event.getCustomerId(),
                "RECEIVED",
                false
        ));

        // CONSUMER IDEMPOTENCY CHECK
        if (idempotencyKey != null && ledgerRepository.containsKey(idempotencyKey)) {
            LedgerEntry existing = ledgerRepository.get(idempotencyKey);
            log.warn("[LEDGER SERVICE IDEMPOTENCY TRIGGERED] Ledger already processed idempotencyKey: '{}' (TxID: {}). Skipping duplicate debit action!", 
                    idempotencyKey, existing.getTransactionId());

            notifyWebSocketHub(new ProgressEvent(
                    "LEDGER_DUPLICATE_SKIPPED",
                    "ledger-service",
                    "Duplicate debit entry skipped by Ledger Service (TxID " + existing.getTransactionId() + " already exists for Key: " + idempotencyKey + ")",
                    event.getPaymentId(),
                    idempotencyKey,
                    event.getCustomerId(),
                    "SKIPPED",
                    true
            ));

            acknowledgment.acknowledge();
            return;
        }

        try {
            // Business Logic: Ledger Debit Execution
            String txId = "TX-" + UUID.randomUUID().toString().substring(0, 8);
            LedgerEntry entry = new LedgerEntry(
                    txId,
                    idempotencyKey,
                    event.getPaymentId(),
                    event.getCustomerId(),
                    event.getAccountID(),
                    event.getAmount(),
                    event.getCurrency(),
                    "DEBIT"
            );

            log.info("[LEDGER SERVICE] Successfully recorded DEBIT entry [TxID: {}, Account: {}, Amount: {} {}] for PaymentID: {}", 
                    txId, event.getAccountID(), event.getAmount(), event.getCurrency(), event.getPaymentId());

            if (idempotencyKey != null) {
                ledgerRepository.put(idempotencyKey, entry);
            }

            // Broadcast completion
            notifyWebSocketHub(new ProgressEvent(
                    "LEDGER_DEBIT_RECORDED",
                    "ledger-service",
                    "DEBIT entry recorded (TxID: " + txId + ", Account: " + event.getAccountID() + ", Amount: $" + event.getAmount() + " " + event.getCurrency() + ")",
                    event.getPaymentId(),
                    idempotencyKey,
                    event.getCustomerId(),
                    "RECORDED",
                    false
            ));

            // Commit offset ONLY after successful processing
            acknowledgment.acknowledge();
            log.info("[LEDGER SERVICE] Offset {} committed successfully for IdempotencyKey: {}", offset, idempotencyKey);

        } catch (Exception e) {
            log.error("[LEDGER SERVICE ERROR] Processing failed for PaymentID: {}. Offset NOT committed.", event.getPaymentId(), e);
            throw e;
        }
    }

    // 2. Consume Fraud Rejected Payments -> Skip Debit Recording completely!
    @KafkaListener(topics = "${app.kafka.topic.rejected:payment.fraud_rejected}", groupId = "ledger-service-rejected-group")
    public void consumeFraudRejectedPayment(@Payload PaymentEvent event,
                                            @Header(KafkaHeaders.RECEIVED_KEY) String key,
                                            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                                            @Header(KafkaHeaders.OFFSET) long offset,
                                            Acknowledgment acknowledgment) {

        String idempotencyKey = event.getIdempotencyKey();
        log.warn("[LEDGER SERVICE - FRAUD REJECTED] Received FRAUD REJECTED event for PaymentID: {}. SKIPPING DEBIT RECORDING!", event.getPaymentId());

        notifyWebSocketHub(new ProgressEvent(
                "LEDGER_SKIPPED_DUE_TO_FRAUD",
                "ledger-service",
                "Debit recording SKIPPED by Ledger Service for PaymentID " + event.getPaymentId() + " (Reason: Fraud Flagged)",
                event.getPaymentId(),
                idempotencyKey,
                event.getCustomerId(),
                "FRAUD_SKIPPED",
                false
        ));

        // Commit offset so message is acknowledged
        acknowledgment.acknowledge();
    }

    private void notifyWebSocketHub(ProgressEvent event) {
        try {
            restTemplate.postForObject("http://localhost:8084/api/events/broadcast", event, Void.class);
        } catch (Exception e) {
            log.error("Failed to notify WebSocket Hub of ledger progress", e);
        }
    }

    public Collection<LedgerEntry> getAllLedgerEntries() {
        return ledgerRepository.values();
    }
}
