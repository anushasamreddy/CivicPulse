package com.civicpulse.service;
import com.civicpulse.model.AppUser; import java.util.*; import java.util.concurrent.ConcurrentHashMap; import org.springframework.stereotype.Service;
@Service public class SessionService {
 private final Map<String,Long> sessions=new ConcurrentHashMap<>();
 public String create(AppUser user){String token=UUID.randomUUID().toString(); sessions.put(token,user.getId()); return token;}
 public Long userId(String authorization){if(authorization==null||!authorization.startsWith("Bearer "))return null;return sessions.get(authorization.substring(7).trim());}
}
