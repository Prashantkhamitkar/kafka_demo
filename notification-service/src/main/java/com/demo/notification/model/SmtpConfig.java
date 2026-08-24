package com.demo.notification.model;

public class SmtpConfig {
    private String host = "smtp.gmail.com";
    private int port = 587;
    private String username;
    private String password;
    private boolean active;

    public SmtpConfig() {
    }

    public SmtpConfig(String host, int port, String username, String password, boolean active) {
        this.host = host;
        this.port = port;
        this.username = username;
        this.password = password;
        this.active = active;
    }

    public String getHost() { return host; }
    public void setHost(String host) { this.host = host; }

    public int getPort() { return port; }
    public void setPort(int port) { this.port = port; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
