package ma.handicare.like;

import ma.handicare.auth.AuthResponse;
import ma.handicare.auth.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources/{resourceId}/likes")
public class LikeController {
    private final ResourceLikeRepository likeRepository;
    private final AuthService authService;

    public LikeController(ResourceLikeRepository likeRepository, AuthService authService) {
        this.likeRepository = likeRepository;
        this.authService = authService;
    }

    @GetMapping
    public LikeStatus getLikes(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId
    ) {
        Long count = likeRepository.countByResourceId(resourceId);
        boolean liked = false;
        try {
            AuthResponse account = authService.requireAccount(authorizationHeader);
            liked = likeRepository.findByResourceIdAndUserId(resourceId, account.accountId()).isPresent();
        } catch (Exception ignored) {}
        return new LikeStatus(count, liked);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.OK)
    @Transactional
    public LikeStatus toggleLike(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        var existing = likeRepository.findByResourceIdAndUserId(resourceId, account.accountId());
        if (existing.isPresent()) {
            // Unlike
            likeRepository.deleteByResourceIdAndUserId(resourceId, account.accountId());
        } else {
            // Like
            ResourceLike like = new ResourceLike();
            like.setResourceId(resourceId);
            like.setUserId(account.accountId());
            likeRepository.save(like);
        }
        Long count = likeRepository.countByResourceId(resourceId);
        boolean liked = likeRepository.findByResourceIdAndUserId(resourceId, account.accountId()).isPresent();
        return new LikeStatus(count, liked);
    }
}
