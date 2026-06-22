package ma.handicare.chat;

import java.time.LocalDateTime;

public record ChatMessageView(
        Long id,
        boolean mine,
        String content,
        LocalDateTime sentAt,
        Long senderId,
        String senderType,
        String senderName
) {
}
