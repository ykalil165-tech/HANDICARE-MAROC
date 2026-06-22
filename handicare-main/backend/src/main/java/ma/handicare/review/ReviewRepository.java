package ma.handicare.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByResourceIdOrderByCreatedAtDesc(Long resourceId);

    Optional<Review> findByResourceIdAndUserId(Long resourceId, Long userId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.resourceId = :resourceId")
    Double averageRatingByResourceId(@Param("resourceId") Long resourceId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.resourceId = :resourceId")
    Long countByResourceId(@Param("resourceId") Long resourceId);
}
