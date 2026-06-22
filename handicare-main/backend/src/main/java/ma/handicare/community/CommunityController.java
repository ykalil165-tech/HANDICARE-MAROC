package ma.handicare.community;

import ma.handicare.auth.AuthResponse;
import ma.handicare.auth.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/resources/{resourceId}/community")
public class CommunityController {
    private final CommunityMemberRepository memberRepository;
    private final AuthService authService;

    public CommunityController(CommunityMemberRepository memberRepository, AuthService authService) {
        this.memberRepository = memberRepository;
        this.authService = authService;
    }

    @GetMapping
    public CommunityStatus getStatus(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId
    ) {
        Long count = memberRepository.countByResourceId(resourceId);
        List<CommunityMember> members = memberRepository.findByResourceId(resourceId);
        boolean isMember = false;
        try {
            AuthResponse account = authService.requireAccount(authorizationHeader);
            isMember = memberRepository.findByResourceIdAndUserId(resourceId, account.accountId()).isPresent();
        } catch (Exception ignored) {}
        return new CommunityStatus(count, isMember, members);
    }

    @PostMapping("/join")
    @ResponseStatus(HttpStatus.OK)
    public CommunityStatus join(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        // Allow direct rejoin without re-requesting
        var existing = memberRepository.findByResourceIdAndUserId(resourceId, account.accountId());
        if (existing.isEmpty()) {
            CommunityMember member = new CommunityMember();
            member.setResourceId(resourceId);
            member.setUserId(account.accountId());
            member.setUserName(account.fullName());
            member.setJoinedAt(LocalDateTime.now());
            memberRepository.save(member);
        }
        Long count = memberRepository.countByResourceId(resourceId);
        List<CommunityMember> members = memberRepository.findByResourceId(resourceId);
        return new CommunityStatus(count, true, members);
    }

    @PostMapping("/leave")
    @ResponseStatus(HttpStatus.OK)
    @Transactional
    public CommunityStatus leave(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @PathVariable Long resourceId
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        memberRepository.deleteByResourceIdAndUserId(resourceId, account.accountId());
        Long count = memberRepository.countByResourceId(resourceId);
        List<CommunityMember> members = memberRepository.findByResourceId(resourceId);
        return new CommunityStatus(count, false, members);
    }
}
