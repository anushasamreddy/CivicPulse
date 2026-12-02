package com.civicpulse.model;

import jakarta.persistence.*;

@Entity
@Table(name = "issue_votes", uniqueConstraints = @UniqueConstraint(columnNames = {"issue_id", "user_id"}))
public class IssueVote {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "issue_id", nullable = false)
    private Long issueId;
    @Column(name = "user_id", nullable = false)
    private Long userId;

    public IssueVote() {}
    public IssueVote(Long issueId, Long userId) { this.issueId = issueId; this.userId = userId; }
    public Long getId() { return id; }
    public Long getIssueId() { return issueId; }
    public Long getUserId() { return userId; }
}
