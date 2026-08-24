package com.demo.payment.controller;

import com.demo.payment.model.PaymentEvent;
import com.demo.payment.service.PaymentProducerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentProducerService producerService;

    public PaymentController(PaymentProducerService producerService) {
        this.producerService = producerService;
    }

    @PostMapping("/initiate")
    public ResponseEntity<PaymentEvent> initiatePayment(@RequestBody PaymentEvent paymentEvent) {
        PaymentEvent processed = producerService.initiatePayment(paymentEvent);
        return ResponseEntity.ok(processed);
    }

    @GetMapping("/sample")
    public ResponseEntity<PaymentEvent> getSamplePayload() {
        PaymentEvent sample = new PaymentEvent(
                "PaymentInitiated",
                Instant.now().toString(),
                "mobile-banking",
                "corr-1001",
                "idem-1001",
                "PAY12345",
                "cust1998",
                "ACC-998877",
                "1500.00",
                "USD",
                "MOBILE",
                "P2P",
                "INITIATED"
        );
        return ResponseEntity.ok(sample);
    }
}
