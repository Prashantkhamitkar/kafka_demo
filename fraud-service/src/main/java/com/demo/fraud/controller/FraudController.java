package com.demo.fraud.controller;

import com.demo.fraud.service.FraudConsumerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;

@RestController
@RequestMapping("/api/fraud")
public class FraudController {

    private final FraudConsumerService consumerService;

    public FraudController(FraudConsumerService consumerService) {
        this.consumerService = consumerService;
    }

    @GetMapping("/idempotency-keys")
    public ResponseEntity<Set<String>> getProcessedIdempotencyKeys() {
        return ResponseEntity.ok(consumerService.getProcessedKeys());
    }
}
