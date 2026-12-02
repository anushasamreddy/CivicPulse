package com.civicpulse.controller;
import com.civicpulse.model.AppUser; import com.civicpulse.repo.UserRepository; import com.civicpulse.service.SessionService;
import org.springframework.http.*; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/auth") public class AuthController {
 private final UserRepository users; private final PasswordEncoder encoder; private final SessionService sessions;
 public AuthController(UserRepository u,PasswordEncoder e,SessionService s){users=u;encoder=e;sessions=s;}
 @PostMapping("/register") public ResponseEntity<?> register(@RequestBody Map<String,Object> body){
  String name=str(body,"full_name"),email=str(body,"email").toLowerCase(),password=str(body,"password"),phone=str(body,"phone"),role=str(body,"role").toUpperCase(),department=str(body,"department");
  if(name.isBlank()||email.isBlank()||password.isBlank()||phone.isBlank()||role.isBlank())return bad(400,"Name, email, phone number, password, and role are required.");
  if(!List.of("CITIZEN","OFFICER","ADMIN","DEPARTMENT_AUTHORITY").contains(role))return bad(400,"Invalid role selected."); if(role.equals("OFFICER")&&!List.of("Water Supply","Roads & Potholes","Electricity","Street Lighting","Sanitation & Waste").contains(department))return bad(400,"Choose a valid officer department."); if(role.equals("DEPARTMENT_AUTHORITY")&&!List.of("Water Supply","Roads & Potholes","Electricity","Sanitation & Waste").contains(department))return bad(400,"Choose one of the four supported department authorities."); if(!phone.matches("[0-9]{10}"))return bad(400,"Please enter a valid 10-digit phone number."); if(password.length()<8)return bad(400,"Password must be at least 8 characters.");
  if(users.findByEmail(email).isPresent())return bad(409,"An account with this email already exists.");
  AppUser u=new AppUser();u.setFullName(name);u.setEmail(email);u.setPasswordHash(encoder.encode(password));u.setPhone(phone);u.setRole(role);u.setDepartment((role.equals("OFFICER")||role.equals("DEPARTMENT_AUTHORITY"))?department:null);users.save(u);return ResponseEntity.ok(Map.of("message","Account created successfully."));
 }
 @PostMapping("/login") public ResponseEntity<?> login(@RequestBody Map<String,Object> body){String email=str(body,"email").toLowerCase(),password=str(body,"password"); Optional<AppUser> found=users.findByEmail(email); if(found.isEmpty()||!encoder.matches(password,found.get().getPasswordHash()))return bad(401,"Invalid email or password."); AppUser u=found.get(); Map<String,Object> user=Map.of("user_id",u.getId(),"id",u.getId(),"full_name",u.getFullName(),"email",u.getEmail(),"phone",u.getPhone(),"role",u.getRole(),"department",u.getDepartment()==null?"":u.getDepartment());return ResponseEntity.ok(Map.of("token",sessions.create(u),"user",user)); }
 private static String str(Map<String,Object> b,String k){Object v=b.get(k);return v==null?"":String.valueOf(v).trim();}
 private static ResponseEntity<Map<String,String>> bad(int code,String message){return ResponseEntity.status(code).body(Map.of("message",message));}
}
