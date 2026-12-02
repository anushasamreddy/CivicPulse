package com.civicpulse.repo;

import com.civicpulse.model.IssueVote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IssueVoteRepository extends JpaRepository<IssueVote, Long> {
    boolean existsByIssueIdAndUserId(Long issueId, Long userId);
    long countByIssueId(Long issueId);
}
