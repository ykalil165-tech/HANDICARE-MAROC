package ma.handicare.resource;

public class ResourceWithStats {
    private final SupportResource resource;
    private final Double averageRating;
    private final Long reviewCount;
    private final Long likeCount;
    private final Long memberCount;

    public ResourceWithStats(SupportResource resource, Double averageRating, Long reviewCount, Long likeCount, Long memberCount) {
        this.resource = resource;
        this.averageRating = averageRating;
        this.reviewCount = reviewCount;
        this.likeCount = likeCount;
        this.memberCount = memberCount;
    }

    // Delegate all resource fields
    public Long getId() { return resource.getId(); }
    public String getName() { return resource.getName(); }
    public ResourceType getType() { return resource.getType(); }
    public String getDisabilityKeys() { return resource.getDisabilityKeys(); }
    public String getDescription() { return resource.getDescription(); }
    public String getAddress() { return resource.getAddress(); }
    public Double getLatitude() { return resource.getLatitude(); }
    public Double getLongitude() { return resource.getLongitude(); }
    public String getPhone() { return resource.getPhone(); }
    public String getWhatsapp() { return resource.getWhatsapp(); }
    public String getEmail() { return resource.getEmail(); }
    public String getWebsite() { return resource.getWebsite(); }
    public String getOpeningHours() { return resource.getOpeningHours(); }
    public Integer getAccessibilityScore() { return resource.getAccessibilityScore(); }
    public String getAccessibilityFeatures() { return resource.getAccessibilityFeatures(); }
    public Boolean getVerified() { return resource.getVerified(); }
    public String getServices() { return resource.getServices(); }
    public String getLanguages() { return resource.getLanguages(); }
    public String getContactPreference() { return resource.getContactPreference(); }
    public java.time.LocalDateTime getEventStart() { return resource.getEventStart(); }
    public java.time.LocalDateTime getEventEnd() { return resource.getEventEnd(); }
    public String getOrganizer() { return resource.getOrganizer(); }
    public String getRegistrationLink() { return resource.getRegistrationLink(); }
    public String getCost() { return resource.getCost(); }
    public java.time.LocalDate getLastUpdated() { return resource.getLastUpdated(); }

    // Stats fields
    public Double getAverageRating() { return averageRating; }
    public Long getReviewCount() { return reviewCount; }
    public Long getLikeCount() { return likeCount; }
    public Long getMemberCount() { return memberCount; }
}
