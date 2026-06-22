package ma.handicare.review;

import ma.handicare.auth.AuthService;
import ma.handicare.auth.AuthResponse;
import ma.handicare.resource.SupportResource;
import ma.handicare.resource.SupportResourceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/resources/{resourceId}/reviews")
public class ReviewController {
    private final ReviewRepository reviewRepository;
    private final SupportResourceRepository resourceRepository;
    private final AuthService authService;

    public ReviewController(ReviewRepository reviewRepository, SupportResourceRepository resourceRepository, AuthService authService) {
        this.reviewRepository = reviewRepository;
        this.resourceRepository = resourceRepository;
        this.authService = authService;
    }

    @GetMapping
    public ReviewSummary getReviews(@PathVariable Long resourceId) {
        List<Review> reviews = reviewRepository.findByResourceIdOrderByCreatedAtDesc(resourceId);
        Double avg = reviewRepository.averageRatingByResourceId(resourceId);
        Long count = reviewRepository.countByResourceId(resourceId);
        return new ReviewSummary(avg, count, reviews);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Review addReview(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId,
            @RequestBody ReviewRequest request
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        // Prevent duplicate review per user per resource
        var existing = reviewRepository.findByResourceIdAndUserId(resourceId, account.accountId());
        Review saved;
        if (existing.isPresent()) {
            // Update existing review
            Review review = existing.get();
            review.setRating(request.rating());
            review.setComment(request.comment());
            review.setCreatedAt(LocalDateTime.now());
            saved = reviewRepository.save(review);
        } else {
            Review review = new Review();
            review.setResourceId(resourceId);
            review.setUserId(account.accountId());
            review.setUserName(account.fullName());
            review.setRating(request.rating());
            review.setComment(request.comment());
            saved = reviewRepository.save(review);
        }
        // Update the resource's accessibilityScore based on average reviews
        updateResourceScore(resourceId);
        return saved;
    }

    private void updateResourceScore(Long resourceId) {
        Double avg = reviewRepository.averageRatingByResourceId(resourceId);
        if (avg != null) {
            resourceRepository.findById(resourceId).ifPresent(resource -> {
                // Convert 1-5 star rating to 0-100 score
                int newScore = (int) Math.round(avg * 20);
                resource.setAccessibilityScore(newScore);
                resourceRepository.save(resource);
            });
        }
    }
}
