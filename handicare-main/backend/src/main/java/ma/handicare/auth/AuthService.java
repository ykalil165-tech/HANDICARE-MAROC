package ma.handicare.auth;

import ma.handicare.admin.AdminUser;
import ma.handicare.admin.AdminUserRepository;
import ma.handicare.association.AssociationAccount;
import ma.handicare.association.AssociationAccountRepository;
import ma.handicare.association.AssociationStatus;
import ma.handicare.user.AppUser;
import ma.handicare.user.AppUserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {
    private final AdminUserRepository adminUserRepository;
    private final AppUserRepository appUserRepository;
    private final AssociationAccountRepository associationAccountRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();
    private final Map<String, SessionAccount> sessions = new ConcurrentHashMap<>();

    public AuthService(
            AdminUserRepository adminUserRepository,
            AppUserRepository appUserRepository,
            AssociationAccountRepository associationAccountRepository
    ) {
        this.adminUserRepository = adminUserRepository;
        this.appUserRepository = appUserRepository;
        this.associationAccountRepository = associationAccountRepository;
    }

    public String hashPassword(String password) {
        return passwordEncoder.encode(password);
    }

    public AuthResponse login(AuthRequest request) {
        var admin = adminUserRepository.findByEmailIgnoreCase(request.email());
        if (admin.isPresent() && matchesPassword(request.password(), admin.get().getPasswordHash())) {
            String token = createToken();
            sessions.put(token, new SessionAccount(admin.get().getId(), "ADMIN"));
            return AuthResponse.from(token, admin.get());
        }

        var user = appUserRepository.findByEmailIgnoreCase(request.email());
        if (user.isPresent() && matchesPassword(request.password(), user.get().getPasswordHash())) {
            String token = createToken();
            sessions.put(token, new SessionAccount(user.get().getId(), "USER"));
            return AuthResponse.from(token, user.get());
        }

        var association = associationAccountRepository.findByEmailIgnoreCase(request.email());
        if (association.isPresent() && matchesPassword(request.password(), association.get().getPasswordHash())) {
            if (association.get().getStatus() != AssociationStatus.VERIFIED) {
                throw new UnauthorizedException();
            }
            String token = createToken();
            sessions.put(token, new SessionAccount(association.get().getId(), "ASSOCIATION"));
            return AuthResponse.from(token, association.get());
        }

        throw new UnauthorizedException();
    }

    public AuthResponse register(RegisterRequest request) {
        if (adminUserRepository.findByEmailIgnoreCase(request.email()).isPresent()
                || appUserRepository.findByEmailIgnoreCase(request.email()).isPresent()) {
            throw new IllegalArgumentException("Email already used");
        }

        AppUser user = new AppUser();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPreferredNeed(request.preferredNeed() == null ? "motor" : request.preferredNeed());
        user.setPasswordHash(hashPassword(request.password()));
        AppUser savedUser = appUserRepository.save(user);
        String token = createToken();
        sessions.put(token, new SessionAccount(savedUser.getId(), "USER"));
        return AuthResponse.from(token, savedUser);
    }

    public AdminUser requireAdmin(String authorizationHeader) {
        String token = extractToken(authorizationHeader);
        SessionAccount session = sessions.get(token);
        if (session == null || !"ADMIN".equals(session.accountType())) {
            throw new UnauthorizedException();
        }
        return adminUserRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new);
    }

    public AuthResponse requireAccount(String authorizationHeader) {
        String token = extractToken(authorizationHeader);
        SessionAccount session = sessions.get(token);
        if (session == null) {
            throw new UnauthorizedException();
        }
        if ("ADMIN".equals(session.accountType())) {
            return AuthResponse.from(null, adminUserRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new));
        }
        if ("ASSOCIATION".equals(session.accountType())) {
            return AuthResponse.from(null, associationAccountRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new));
        }
        return AuthResponse.from(null, appUserRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new));
    }

    public Optional<AdminUser> currentAdmin(String authorizationHeader) {
        try {
            return Optional.of(requireAdmin(authorizationHeader));
        } catch (UnauthorizedException exception) {
            return Optional.empty();
        }
    }

    public void logout(String authorizationHeader) {
        sessions.remove(extractToken(authorizationHeader));
    }

    public void changePassword(String authorizationHeader, ChangePasswordRequest request) {
        String token = extractToken(authorizationHeader);
        SessionAccount session = sessions.get(token);
        if (session == null) {
            throw new UnauthorizedException();
        }
        if ("ADMIN".equals(session.accountType())) {
            AdminUser admin = adminUserRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new);
            if (!matchesPassword(request.currentPassword(), admin.getPasswordHash())) {
                throw new IllegalArgumentException("Current password is incorrect");
            }
            admin.setPasswordHash(hashPassword(request.newPassword()));
            adminUserRepository.save(admin);
        } else if ("ASSOCIATION".equals(session.accountType())) {
            AssociationAccount association = associationAccountRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new);
            if (!matchesPassword(request.currentPassword(), association.getPasswordHash())) {
                throw new IllegalArgumentException("Current password is incorrect");
            }
            association.setPasswordHash(hashPassword(request.newPassword()));
            associationAccountRepository.save(association);
        } else {
            AppUser user = appUserRepository.findById(session.accountId()).orElseThrow(UnauthorizedException::new);
            if (!matchesPassword(request.currentPassword(), user.getPasswordHash())) {
                throw new IllegalArgumentException("Current password is incorrect");
            }
            user.setPasswordHash(hashPassword(request.newPassword()));
            appUserRepository.save(user);
        }
    }

    private String extractToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException();
        }
        return authorizationHeader.substring("Bearer ".length());
    }

    private String createToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private boolean matchesPassword(String password, String passwordHash) {
        return passwordHash != null && passwordEncoder.matches(password, passwordHash);
    }

    private record SessionAccount(Long accountId, String accountType) {
    }
}
