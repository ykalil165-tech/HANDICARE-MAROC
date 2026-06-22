package ma.handicare.community;

import java.util.List;

public record CommunityStatus(
        Long memberCount,
        boolean isMember,
        List<CommunityMember> members
) {
}
