package ma.handicare.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ChatSendRequest(
        @NotNull Long recipientId,
        @NotBlank String recipientType,
        @NotBlank String content
) {
}
