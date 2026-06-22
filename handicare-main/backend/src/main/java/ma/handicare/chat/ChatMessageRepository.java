package ma.handicare.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    @Query("""
            select m from ChatMessage m
            where ((m.senderAccountId = :accountId and m.senderAccountType = :accountType)
                or (m.recipientAccountId = :accountId and m.recipientAccountType = :accountType))
            order by m.createdAt desc, m.id desc
            """)
    List<ChatMessage> findAllForAccount(
            @Param("accountId") Long accountId,
            @Param("accountType") ChatAccountType accountType
    );

    @Query("""
            select m from ChatMessage m
            where ((m.senderAccountId = :accountId and m.senderAccountType = :accountType
                    and m.recipientAccountId = :partnerId and m.recipientAccountType = :partnerType)
                or (m.senderAccountId = :partnerId and m.senderAccountType = :partnerType
                    and m.recipientAccountId = :accountId and m.recipientAccountType = :accountType))
            order by m.createdAt asc, m.id asc
            """)
    List<ChatMessage> findConversation(
            @Param("accountId") Long accountId,
            @Param("accountType") ChatAccountType accountType,
            @Param("partnerId") Long partnerId,
            @Param("partnerType") ChatAccountType partnerType
    );
}
