package com.demo.notification.service;

import com.demo.notification.model.PaymentEvent;
import com.demo.notification.model.ProgressEvent;
import com.demo.notification.model.UserProfile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class NotificationConsumerService {

    private static final Logger log = LoggerFactory.getLogger(NotificationConsumerService.class);

    private final UserService userService;
    private final SimpMessagingTemplate messagingTemplate;
    private final Set<String> processedIdempotencyKeys = ConcurrentHashMap.newKeySet();

    public NotificationConsumerService(UserService userService, SimpMessagingTemplate messagingTemplate) {
        this.userService = userService;
        this.messagingTemplate = messagingTemplate;
    }

    @KafkaListener(topics = "${app.kafka.topic:payment.initiated}", groupId = "notification-service-group")
    public void consumePaymentInitiated(@Payload PaymentEvent event,
                                        @Header(KafkaHeaders.RECEIVED_KEY) String key,
                                        @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                                        @Header(KafkaHeaders.OFFSET) long offset,
                                        Acknowledgment acknowledgment) {

        String idempotencyKey = event.getIdempotencyKey();
        log.info("[NOTIFICATION SERVICE] Consumed message at offset {} in partition {}. IdempotencyKey: {}, PaymentID: {}",
                offset, partition, idempotencyKey, event.getPaymentId());

        // Broadcast initial reception over WebSocket
        broadcastProgress(new ProgressEvent(
                "NOTIFICATION_RECEIVED",
                "notification-service",
                "Notification Service consumed payment event at offset " + offset,
                event.getPaymentId(),
                idempotencyKey,
                event.getCustomerId(),
                "RECEIVED",
                false
        ));

        // CONSUMER IDEMPOTENCY CHECK
        if (idempotencyKey != null && processedIdempotencyKeys.contains(idempotencyKey)) {
            log.warn("[NOTIFICATION SERVICE IDEMPOTENCY TRIGGERED] Duplicate event for idempotencyKey: '{}' at offset {}. Skipping notifications!", 
                    idempotencyKey, offset);

            broadcastProgress(new ProgressEvent(
                    "NOTIFICATION_DUPLICATE_SKIPPED",
                    "notification-service",
                    "Duplicate event skipped by Notification Service (Idempotency Key: " + idempotencyKey + ")",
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
            // Fetch User Profile for Email Details
            UserProfile userProfile = userService.getUserProfile(event.getCustomerId());

            // 1. Send Email Notification
            String emailSubject = "Payment Notification: " + event.getPaymentId();
            String emailBody = String.format("Dear %s,\n\nYour payment of %s %s (Payment ID: %s) has been successfully processed.\n\nAccount: %s\nIdempotency Key: %s\nTime: %s\n\nThank you for using Mobile Banking!",
                    userProfile.getFullName(), event.getAmount(), event.getCurrency(), event.getPaymentId(),
                    event.getAccountID(), idempotencyKey, event.getEventTime());

            boolean sent = userService.sendEmailNotification(userProfile.getEmail(), emailSubject, emailBody);

            // 2. Mark processed for idempotency
            if (idempotencyKey != null) {
                processedIdempotencyKeys.add(idempotencyKey);
            }

            // 3. Push Completion Event via WebSocket to Frontend
            String msgStatus = sent 
                ? "REAL EMAIL DISPATCHED to inbox: " + userProfile.getEmail()
                : "Email notification processed for " + userProfile.getEmail() + " (SMTP credentials required for inbox delivery)";

            broadcastProgress(new ProgressEvent(
                    "NOTIFICATION_COMPLETED",
                    "notification-service",
                    msgStatus,
                    event.getPaymentId(),
                    idempotencyKey,
                    event.getCustomerId(),
                    sent ? "SENT_REAL_EMAIL" : "COMPLETED",
                    false
            ));

            // Commit offset ONLY after successful processing
            acknowledgment.acknowledge();
            log.info("[NOTIFICATION SERVICE] Offset {} committed successfully for IdempotencyKey: {}", offset, idempotencyKey);

        } catch (Exception e) {
            log.error("[NOTIFICATION SERVICE ERROR] Failed processing payment: {}. Offset NOT committed.", event.getPaymentId(), e);
            throw e;
        }
    }

    public void broadcastProgress(ProgressEvent progressEvent) {
        log.info("[WEBSOCKET BROADCAST] Step: {}, PaymentID: {}, Message: {}", 
                progressEvent.getStep(), progressEvent.getPaymentId(), progressEvent.getMessage());
        try {
            messagingTemplate.convertAndSend("/topic/payment-events", progressEvent);
        } catch (Exception e) {
            log.error("Failed to broadcast WebSocket progress event", e);
        }
    }
}
