package com.civicpulse.repo;
import com.civicpulse.model.CivicIssue; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface IssueRepository extends JpaRepository<CivicIssue,Long>{ List<CivicIssue> findByUserIdOrderByCreatedAtDesc(Long userId); List<CivicIssue> findAllByOrderByCreatedAtDesc(); }
