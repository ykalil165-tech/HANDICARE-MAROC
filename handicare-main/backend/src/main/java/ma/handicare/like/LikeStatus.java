package ma.handicare.like;

public record LikeStatus(
        Long totalLikes,
        boolean likedByCurrentUser
) {
}
