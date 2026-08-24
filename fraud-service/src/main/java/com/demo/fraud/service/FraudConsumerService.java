package com.demo.fraud.service;

import com.demo.fraud.model.PaymentEvent;
import com.demo.fraud.model.ProgressEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FraudConsumerService {

    private static final Logger log = LoggerFactory.getLogger(FraudConsumerService.class);

    private final KafkaTemplate<String, PaymentEvent> kafkaTemplate;
    private final Set<String> processedIdempotencyKeys = ConcurrentHashMap.newKeySet();
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.kafka.topic.validated:payment.validated}")
    private String topicValidated;

    @Value("${app.kafka.topic.rejected:payment.fraud_rejected}")
    private String topicRejected;

    public FraudConsumerService(KafkaTemplate<String, PaymentEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(topics = "${app.kafka.topic.initiated:payment.initiated}", groupId = "fraud-service-group")
    public void consumePaymentInitiated(@Payload PaymentEvent event,
                                        @Header(KafkaHeaders.RECEIVED_KEY) String key,
                                        @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                                        @Header(KafkaHeaders.OFFSET) long offset,
                                        Acknowledgment acknowledgment) {

        String idempotencyKey = event.getIdempotencyKey();
        log.info("[FRAUD SERVICE] Received message at offset {} in partition {}. IdempotencyKey: {}, PaymentID: {}", 
                offset, partition, idempotencyKey, event.getPaymentId());

        // Broadcast initial reception over WebSocket
        notifyWebSocketHub(new ProgressEvent(
                "FRAUD_RECEIVED",
                "fraud-service",
                "Fraud Service consumed payment event at offset " + offset,
                event.getPaymentId(),
                idempotencyKey,
                event.getCustomerId(),
                "RECEIVED",
                false
        ));

        // CONSUMER IDEMPOTENCY CHECK
        if (idempotencyKey != null && processedIdempotencyKeys.contains(idempotencyKey)) {
            log.warn("[FRAUD SERVICE IDEMPOTENCY TRIGGERED] Duplicate event for idempotencyKey: '{}' at offset {}. Skipping business action!", 
                    idempotencyKey, offset);

            notifyWebSocketHub(new ProgressEvent(
                    "FRAUD_DUPLICATE_SKIPPED",
                    "fraud-service",
                    "Duplicate event skipped by Fraud Service (Idempotency Key: " + idempotencyKey + ")",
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
            // Business Logic: Fraud Risk Evaluation Rules
            double amt = 0.0;
            try {
                if (event.getAmount() != null) {
                    amt = Double.parseDouble(event.getAmount());
                }
            } catch (Exception e) {
                log.warn("Could not parse payment amount: {}", event.getAmount());
            }

            boolean highAmount = amt >= 1000000.0;
            boolean suspiciousCustomer = event.getCustomerId() != null && event.getCustomerId().toLowerCase().contains("fraud");
            boolean suspiciousType = "HIGH_RISK_SUSPICIOUS".equalsIgnoreCase(event.getPaymentType()) || "FLAG_FRAUD".equalsIgnoreCase(event.getStatus());

            boolean isFraudulent = highAmount || suspiciousCustomer || suspiciousType;

            if (idempotencyKey != null) {
                processedIdempotencyKeys.add(idempotencyKey);
            }

            if (isFraudulent) {
                String reason = highAmount 
                    ? "Transaction amount ($" + amt + ") exceeds risk threshold ($1,000,000)"
                    : (suspiciousCustomer ? "Customer ID flagged as high risk (" + event.getCustomerId() + ")" : "Suspicious transaction type (" + event.getPaymentType() + ")");

                log.warn("[FRAUD DETECTED] PaymentID: {} FLAGGED FOR FRAUD! Reason: {}", event.getPaymentId(), reason);
                
                event.setStatus("FRAUD_REJECTED");

                // Publish to payment.fraud_rejected topic
                kafkaTemplate.send(topicRejected, event.getIdempotencyKey(), event);
                log.info("[FRAUD SERVICE] Published FRAUD_REJECTED event to topic {}", topicRejected);

                notifyWebSocketHub(new ProgressEvent(
                        "FRAUD_DETECTED",
                        "fraud-service",
                        "FRAUD DETECTED for PaymentID " + event.getPaymentId() + "! Reason: " + reason + ". Published to topic payment.fraud_rejected",
                        event.getPaymentId(),
                        idempotencyKey,
                        event.getCustomerId(),
                        "FRAUD_FLAGGED",
                        false
                ));

            } else {
                log.info("[FRAUD PASSED] PaymentID {} passed fraud check successfully.", event.getPaymentId());

                event.setStatus("FRAUD_PASSED");

                // Publish to payment.validated topic for Ledger Service
                kafkaTemplate.send(topicValidated, event.getIdempotencyKey(), event);
                log.info("[FRAUD SERVICE] Published FRAUD_PASSED event to topic {}", topicValidated);

                notifyWebSocketHub(new ProgressEvent(
                        "FRAUD_PASSED",
                        "fraud-service",
                        "Fraud evaluation PASSED successfully for $" + event.getAmount() + " " + event.getCurrency() + ". Published to topic payment.validated",
                        event.getPaymentId(),
                        idempotencyKey,
                        event.getCustomerId(),
                        "PASSED",
                        false
                ));
            }

            // Commit offset ONLY after successful processing
            acknowledgment.acknowledge();
            log.info("[FRAUD SERVICE] Offset {} committed successfully for IdempotencyKey: {}", offset, idempotencyKey);

        } catch (Exception e) {
            log.error("[FRAUD SERVICE ERROR] Processing failed for PaymentID: {}. Offset NOT committed.", event.getPaymentId(), e);
            throw e;
        }
    }

    private void notifyWebSocketHub(ProgressEvent event) {
        try {
            restTemplate.postForObject("http://localhost:8084/api/events/broadcast", event, Void.class);
        } catch (Exception e) {
            log.error("Failed to notify WebSocket Hub of fraud progress", e);
        }
    }

    public Set<String> getProcessedKeys() {
        return processedIdempotencyKeys;
    }
}
