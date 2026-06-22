package ma.handicare.chat;

import java.time.LocalDateTime;

public record ChatConversationSummary(
        Long partnerId,
        String partnerType,
        String partnerName,
        String lastMessage,
        LocalDateTime lastTime,
        long unread
) {
}
