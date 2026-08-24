package com.demo.payment.service;

import com.demo.payment.model.PaymentEvent;
import com.demo.payment.model.ProgressEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
public class PaymentProducerService {

    private static final Logger log = LoggerFactory.getLogger(PaymentProducerService.class);

    private final KafkaTemplate<String, PaymentEvent> kafkaTemplate;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.kafka.topic:payment.initiated}")
    private String topicName;

    public PaymentProducerService(KafkaTemplate<String, PaymentEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public PaymentEvent initiatePayment(PaymentEvent request) {
        if (request.getEventTime() == null || request.getEventTime().isBlank()) {
            request.setEventTime(Instant.now().toString());
        }
        if (request.getEventType() == null || request.getEventType().isBlank()) {
            request.setEventType("PaymentInitiated");
        }
        if (request.getSourceSystem() == null || request.getSourceSystem().isBlank()) {
            request.setSourceSystem("mobile-banking");
        }
        if (request.getCorrelationId() == null || request.getCorrelationId().isBlank()) {
            request.setCorrelationId("corr-" + UUID.randomUUID().toString().substring(0, 8));
        }
        if (request.getIdempotencyKey() == null || request.getIdempotencyKey().isBlank()) {
            request.setIdempotencyKey("idem-" + UUID.randomUUID().toString().substring(0, 8));
        }
        if (request.getPaymentId() == null || request.getPaymentId().isBlank()) {
            request.setPaymentId("PAY" + System.currentTimeMillis());
        }
        request.setStatus("INITIATED");

        log.info("Sending PaymentInitiated event [PaymentID: {}, IdempotencyKey: {}] to Kafka topic {}", 
                request.getPaymentId(), request.getIdempotencyKey(), topicName);

        CompletableFuture<SendResult<String, PaymentEvent>> future = 
                kafkaTemplate.send(topicName, request.getIdempotencyKey(), request);

        future.whenComplete((result, ex) -> {
            if (ex == null) {
                log.info("Producer successfully published event to topic {} [Partition: {}, Offset: {}]",
                        topicName, result.getRecordMetadata().partition(), result.getRecordMetadata().offset());
                
                // Broadcast Progress Event to WebSocket Hub
                notifyWebSocketHub(new ProgressEvent(
                        "PAYMENT_PRODUCED",
                        "payment-service",
                        "PaymentInitiated event published to topic payment.initiated (Partition " + result.getRecordMetadata().partition() + ")",
                        request.getPaymentId(),
                        request.getIdempotencyKey(),
                        request.getCustomerId(),
                        "PRODUCED",
                        false
                ));

            } else {
                log.error("Producer failed to publish event [PaymentID: {}] due to: {}", request.getPaymentId(), ex.getMessage(), ex);
            }
        });

        return request;
    }

    private void notifyWebSocketHub(ProgressEvent event) {
        try {
            restTemplate.postForObject("http://localhost:8084/api/events/broadcast", event, Void.class);
        } catch (Exception e) {
            log.error("Failed to notify WebSocket Hub of producer progress", e);
        }
    }
}
