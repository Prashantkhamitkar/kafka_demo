package com.demo.notification.model;

import java.time.Instant;

public class SentEmailMessage {
    private String id;
    private String from;
    private String to;
    private String subject;
    private String body;
    private String sentAt;
    private String status;

    public SentEmailMessage() {
    }

    public SentEmailMessage(String id, String from, String to, String subject, String body, String status) {
        this.id = id;
        this.from = from;
        this.to = to;
        this.subject = subject;
        this.body = body;
        this.sentAt = Instant.now().toString();
        this.status = status;
    }

    public String getId() { return id; }
    public String getFrom() { return from; }
    public String getTo() { return to; }
    public String getSubject() { return subject; }
    public String getBody() { return body; }
    public String getSentAt() { return sentAt; }
    public String getStatus() { return status; }
}
