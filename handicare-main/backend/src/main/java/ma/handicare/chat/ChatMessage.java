package ma.handicare.chat;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private Long senderAccountId;

    @NotNull
    @Enumerated(EnumType.STRING)
    private ChatAccountType senderAccountType;

    @NotBlank
    private String senderName;

    @NotNull
    private Long recipientAccountId;

    @NotNull
    @Enumerated(EnumType.STRING)
    private ChatAccountType recipientAccountType;

    @NotBlank
    private String recipientName;

    @NotBlank
    private String content;

    private LocalDateTime createdAt;

    private Boolean readByRecipient;

    public ChatMessage() {
        this.createdAt = LocalDateTime.now();
        this.readByRecipient = false;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSenderAccountId() {
        return senderAccountId;
    }

    public void setSenderAccountId(Long senderAccountId) {
        this.senderAccountId = senderAccountId;
    }

    public ChatAccountType getSenderAccountType() {
        return senderAccountType;
    }

    public void setSenderAccountType(ChatAccountType senderAccountType) {
        this.senderAccountType = senderAccountType;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public Long getRecipientAccountId() {
        return recipientAccountId;
    }

    public void setRecipientAccountId(Long recipientAccountId) {
        this.recipientAccountId = recipientAccountId;
    }

    public ChatAccountType getRecipientAccountType() {
        return recipientAccountType;
    }

    public void setRecipientAccountType(ChatAccountType recipientAccountType) {
        this.recipientAccountType = recipientAccountType;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getReadByRecipient() {
        return readByRecipient;
    }

    public void setReadByRecipient(Boolean readByRecipient) {
        this.readByRecipient = readByRecipient;
    }
}
