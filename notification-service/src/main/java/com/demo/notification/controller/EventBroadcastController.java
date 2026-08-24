package com.demo.notification.controller;

import com.demo.notification.model.ProgressEvent;
import com.demo.notification.service.NotificationConsumerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
public class EventBroadcastController {

    private final NotificationConsumerService consumerService;

    public EventBroadcastController(NotificationConsumerService consumerService) {
        this.consumerService = consumerService;
    }

    @PostMapping("/broadcast")
    public ResponseEntity<Void> broadcastEvent(@RequestBody ProgressEvent progressEvent) {
        consumerService.broadcastProgress(progressEvent);
        return ResponseEntity.ok().build();
    }
}
