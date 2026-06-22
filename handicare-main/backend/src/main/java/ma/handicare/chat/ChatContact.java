package ma.handicare.chat;

public record ChatContact(
        Long id,
        String name,
        String type,
        String platformEmail
) {
}
