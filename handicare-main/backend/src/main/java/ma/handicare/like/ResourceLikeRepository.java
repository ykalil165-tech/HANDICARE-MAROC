package ma.handicare.like;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResourceLikeRepository extends JpaRepository<ResourceLike, Long> {
    Optional<ResourceLike> findByResourceIdAndUserId(Long resourceId, Long userId);

    Long countByResourceId(Long resourceId);

    void deleteByResourceIdAndUserId(Long resourceId, Long userId);
}
