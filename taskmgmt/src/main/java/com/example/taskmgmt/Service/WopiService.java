package com.example.taskmgmt.Service;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class WopiService {

    @Value("${wopi.secret:your-secret-key-change-this-in-production-must-be-at-least-256-bits}")
    private String wopiSecret;

    private static final long TOKEN_VALIDITY = 24 * 60 * 60 * 1000; // 24 hours

    /**
     * Generate WOPI access token for a document
     */
    public String generateAccessToken(Long documentId, String userId) {
        SecretKey key = Keys.hmacShaKeyFor(wopiSecret.getBytes());
        
        return Jwts.builder()
                .subject(documentId.toString())
                .claim("userId", userId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + TOKEN_VALIDITY))
                .signWith(key)
                .compact();
    }

    /**
     * Validate and extract document ID from access token
     */
    public Long validateTokenAndGetDocumentId(String token) {
        try {
            SecretKey key = Keys.hmacShaKeyFor(wopiSecret.getBytes());
            
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            
            return Long.parseLong(claims.getSubject());
        } catch (Exception e) {
            throw new RuntimeException("Invalid access token");
        }
    }

    /**
     * Get user ID from token
     */
    public String getUserIdFromToken(String token) {
        try {
            SecretKey key = Keys.hmacShaKeyFor(wopiSecret.getBytes());
            
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            
            return claims.get("userId", String.class);
        } catch (Exception e) {
            throw new RuntimeException("Invalid access token");
        }
    }
}
