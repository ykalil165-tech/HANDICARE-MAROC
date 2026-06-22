package ma.handicare.review;

public record ReviewRequest(
        Integer rating,
        String comment
) {
}
