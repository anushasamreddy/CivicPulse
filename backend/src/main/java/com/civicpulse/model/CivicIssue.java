package com.civicpulse.model;
import jakarta.persistence.*; import java.time.LocalDateTime;
@Entity @Table(name="civic_issues")
public class CivicIssue {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String title;
 @Column(length=5000) private String description;
 @Column(nullable=false) private String location;
 private Double latitude; private Double longitude;
 @Column(nullable=false) private String categoryName;
 @Column(nullable=false) private String status="REPORTED";
 private Long userId; private Long assignedOfficerId; private String predictedDepartment; private String agencySuggestion; private Integer votes=0; private LocalDateTime createdAt=LocalDateTime.now();
 public Long getId(){return id;} public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;} public String getLocation(){return location;} public void setLocation(String v){location=v;}
 public Double getLatitude(){return latitude;} public void setLatitude(Double v){latitude=v;} public Double getLongitude(){return longitude;} public void setLongitude(Double v){longitude=v;}
 public String getCategoryName(){return categoryName;} public void setCategoryName(String v){categoryName=v;} public String getStatus(){return status;} public void setStatus(String v){status=v;}
 public Long getUserId(){return userId;} public void setUserId(Long v){userId=v;} public Long getAssignedOfficerId(){return assignedOfficerId;} public void setAssignedOfficerId(Long v){assignedOfficerId=v;} public String getPredictedDepartment(){return predictedDepartment;} public void setPredictedDepartment(String v){predictedDepartment=v;} public String getAgencySuggestion(){return agencySuggestion;} public void setAgencySuggestion(String v){agencySuggestion=v;} public Integer getVotes(){return votes;} public void setVotes(Integer v){votes=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
}
