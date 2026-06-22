package ma.handicare.community;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, Long> {
    List<CommunityMember> findByResourceId(Long resourceId);

    Optional<CommunityMember> findByResourceIdAndUserId(Long resourceId, Long userId);

    Long countByResourceId(Long resourceId);

    void deleteByResourceIdAndUserId(Long resourceId, Long userId);
}
