package com.demo.notification.controller;

import com.demo.notification.model.SentEmailMessage;
import com.demo.notification.model.SmtpConfig;
import com.demo.notification.model.UserProfile;
import com.demo.notification.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserProfile> registerUser(@RequestBody UserProfile userProfile) {
        UserProfile registered = userService.registerUser(userProfile);
        return ResponseEntity.ok(registered);
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<UserProfile> getUserProfile(@PathVariable String customerId) {
        UserProfile profile = userService.getUserProfile(customerId);
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/inbox")
    public ResponseEntity<List<SentEmailMessage>> getSentEmails() {
        return ResponseEntity.ok(userService.getSentEmails());
    }

    @PostMapping("/smtp-config")
    public ResponseEntity<SmtpConfig> updateSmtpConfig(@RequestBody SmtpConfig config) {
        SmtpConfig updated = userService.updateSmtpConfig(config);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/smtp-config")
    public ResponseEntity<SmtpConfig> getSmtpConfig() {
        return ResponseEntity.ok(userService.getSmtpConfig());
    }
}
