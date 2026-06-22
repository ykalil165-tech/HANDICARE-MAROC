package ma.handicare.chat;

import jakarta.validation.Valid;
import ma.handicare.association.AssociationAccount;
import ma.handicare.association.AssociationAccountRepository;
import ma.handicare.association.AssociationStatus;
import ma.handicare.auth.AuthResponse;
import ma.handicare.auth.AuthService;
import ma.handicare.auth.UnauthorizedException;
import ma.handicare.user.AppUser;
import ma.handicare.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatMessageRepository chatMessageRepository;
    private final AuthService authService;
    private final AssociationAccountRepository associationAccountRepository;
    private final AppUserRepository appUserRepository;

    public ChatController(
            ChatMessageRepository chatMessageRepository,
            AuthService authService,
            AssociationAccountRepository associationAccountRepository,
            AppUserRepository appUserRepository
    ) {
        this.chatMessageRepository = chatMessageRepository;
        this.authService = authService;
        this.associationAccountRepository = associationAccountRepository;
        this.appUserRepository = appUserRepository;
    }

    @GetMapping("/contacts")
    public List<ChatContact> contacts(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        ChatAccountType currentType = requireChatAccountType(account.accountType());

        if (currentType == ChatAccountType.USER) {
            return associationAccountRepository.findByStatusOrderByAssociationNameAsc(AssociationStatus.VERIFIED)
                    .stream()
                    .map(association -> new ChatContact(
                            association.getId(),
                            association.getAssociationName(),
                            ChatAccountType.ASSOCIATION.name(),
                            association.getEmail()
                    ))
                    .toList();
        }

        Map<String, ChatContact> contacts = new LinkedHashMap<>();
        for (ChatMessage message : chatMessageRepository.findAllForAccount(account.accountId(), currentType)) {
            if (message.getSenderAccountType() == ChatAccountType.USER
                    && account.accountId().equals(message.getRecipientAccountId())
                    && currentType == message.getRecipientAccountType()) {
                contacts.putIfAbsent(
                        conversationKey(message.getSenderAccountType(), message.getSenderAccountId()),
                        new ChatContact(
                                message.getSenderAccountId(),
                                message.getSenderName(),
                                message.getSenderAccountType().name(),
                                null
                        )
                );
            } else if (message.getRecipientAccountType() == ChatAccountType.USER
                    && account.accountId().equals(message.getSenderAccountId())
                    && currentType == message.getSenderAccountType()) {
                contacts.putIfAbsent(
                        conversationKey(message.getRecipientAccountType(), message.getRecipientAccountId()),
                        new ChatContact(
                                message.getRecipientAccountId(),
                                message.getRecipientName(),
                                message.getRecipientAccountType().name(),
                                null
                        )
                );
            }
        }
        return new ArrayList<>(contacts.values());
    }

    @GetMapping("/conversations")
    public List<ChatConversationSummary> conversations(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        ChatAccountType currentType = requireChatAccountType(account.accountType());

        Map<String, ChatConversationSummary> summaries = new LinkedHashMap<>();
        for (ChatMessage message : chatMessageRepository.findAllForAccount(account.accountId(), currentType)) {
            boolean mine = account.accountId().equals(message.getSenderAccountId())
                    && currentType == message.getSenderAccountType();
            Long partnerId = mine ? message.getRecipientAccountId() : message.getSenderAccountId();
            ChatAccountType partnerType = mine ? message.getRecipientAccountType() : message.getSenderAccountType();
            String partnerName = mine ? message.getRecipientName() : message.getSenderName();
            String key = conversationKey(partnerType, partnerId);
            ChatConversationSummary existing = summaries.get(key);
            long unread = existing == null ? 0 : existing.unread();
            if (!mine && Boolean.FALSE.equals(message.getReadByRecipient())) {
                unread += 1;
            }
            if (existing == null) {
                summaries.put(key, new ChatConversationSummary(
                        partnerId,
                        partnerType.name(),
                        partnerName,
                        message.getContent(),
                        message.getCreatedAt(),
                        unread
                ));
            } else {
                summaries.put(key, new ChatConversationSummary(
                        existing.partnerId(),
                        existing.partnerType(),
                        existing.partnerName(),
                        existing.lastMessage(),
                        existing.lastTime(),
                        unread
                ));
            }
        }
        return new ArrayList<>(summaries.values());
    }

    @GetMapping("/messages")
    @Transactional
    public List<ChatMessageView> messages(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @RequestParam Long partnerId,
            @RequestParam String partnerType
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        ChatAccountType currentType = requireChatAccountType(account.accountType());
        ChatAccountType currentPartnerType = parseType(partnerType);

        List<ChatMessage> messages = chatMessageRepository.findConversation(
                account.accountId(),
                currentType,
                partnerId,
                currentPartnerType
        );

        boolean dirty = false;
        for (ChatMessage message : messages) {
            if (account.accountId().equals(message.getRecipientAccountId())
                    && currentType == message.getRecipientAccountType()
                    && Boolean.FALSE.equals(message.getReadByRecipient())) {
                message.setReadByRecipient(true);
                dirty = true;
            }
        }
        if (dirty) {
            chatMessageRepository.saveAll(messages);
        }

        return messages.stream()
                .map(message -> new ChatMessageView(
                        message.getId(),
                        account.accountId().equals(message.getSenderAccountId())
                                && currentType == message.getSenderAccountType(),
                        message.getContent(),
                        message.getCreatedAt(),
                        message.getSenderAccountId(),
                        message.getSenderAccountType().name(),
                        message.getSenderName()
                ))
                .toList();
    }

    @PostMapping("/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMessageView send(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @Valid @RequestBody ChatSendRequest request
    ) {
        AuthResponse account = authService.requireAccount(authorizationHeader);
        ChatAccountType senderType = requireChatAccountType(account.accountType());
        ChatAccountType recipientType = parseType(request.recipientType());

        if (senderType == recipientType) {
            throw new IllegalArgumentException("Chat is only available between users and associations");
        }

        String recipientName = resolveRecipientName(request.recipientId(), recipientType, senderType);

        ChatMessage message = new ChatMessage();
        message.setSenderAccountId(account.accountId());
        message.setSenderAccountType(senderType);
        message.setSenderName(account.fullName());
        message.setRecipientAccountId(request.recipientId());
        message.setRecipientAccountType(recipientType);
        message.setRecipientName(recipientName);
        message.setContent(request.content().trim());

        ChatMessage saved = chatMessageRepository.save(message);
        return new ChatMessageView(
                saved.getId(),
                true,
                saved.getContent(),
                saved.getCreatedAt(),
                saved.getSenderAccountId(),
                saved.getSenderAccountType().name(),
                saved.getSenderName()
        );
    }

    private ChatAccountType requireChatAccountType(String accountType) {
        if ("USER".equals(accountType)) {
            return ChatAccountType.USER;
        }
        if ("ASSOCIATION".equals(accountType)) {
            return ChatAccountType.ASSOCIATION;
        }
        throw new UnauthorizedException();
    }

    private ChatAccountType parseType(String rawType) {
        try {
            return ChatAccountType.valueOf(rawType.trim().toUpperCase());
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Unsupported chat account type");
        }
    }

    private String resolveRecipientName(Long recipientId, ChatAccountType recipientType, ChatAccountType senderType) {
        if (recipientType == ChatAccountType.ASSOCIATION) {
            if (senderType != ChatAccountType.USER) {
                throw new IllegalArgumentException("Only users can start a conversation with an association");
            }
            AssociationAccount association = associationAccountRepository.findById(recipientId).orElseThrow(UnauthorizedException::new);
            if (association.getStatus() != AssociationStatus.VERIFIED) {
                throw new UnauthorizedException();
            }
            return association.getAssociationName();
        }

        if (senderType != ChatAccountType.ASSOCIATION) {
            throw new IllegalArgumentException("Only associations can reply to users");
        }
        AppUser user = appUserRepository.findById(recipientId).orElseThrow(UnauthorizedException::new);
        return user.getFullName();
    }

    private String conversationKey(ChatAccountType type, Long id) {
        return type.name() + "_" + id;
    }
}
