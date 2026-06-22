package ma.handicare.review;

import java.util.List;

public record ReviewSummary(
        Double averageRating,
        Long totalReviews,
        List<Review> reviews
) {
}
