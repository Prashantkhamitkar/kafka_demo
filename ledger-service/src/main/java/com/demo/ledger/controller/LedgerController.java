package com.demo.ledger.controller;

import com.demo.ledger.model.LedgerEntry;
import com.demo.ledger.service.LedgerConsumerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collection;

@RestController
@RequestMapping("/api/ledger")
public class LedgerController {

    private final LedgerConsumerService consumerService;

    public LedgerController(LedgerConsumerService consumerService) {
        this.consumerService = consumerService;
    }

    @GetMapping("/entries")
    public ResponseEntity<Collection<LedgerEntry>> getLedgerEntries() {
        return ResponseEntity.ok(consumerService.getAllLedgerEntries());
    }
}
