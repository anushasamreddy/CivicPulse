package com.civicpulse.controller;
import org.springframework.web.bind.annotation.*; import java.util.Map;
@RestController public class HealthController { @GetMapping("/api/health") public Map<String,String> health(){return Map.of("status","OK","database","embedded H2","backend","Spring Boot");} @GetMapping("/api/test") public Map<String,String> test(){return Map.of("message","Spring Boot API routes are working!");} }
