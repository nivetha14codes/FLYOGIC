package com.flightbooking.airlinemanagement.service;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {
	 private static final long EXPIRATION_TIME = 1000 * 60 * 60;

	    private final SecretKey secretKey = Keys.hmacShaKeyFor(
	        "FlyogicProjectSecretKey2026SecureSigningKey".getBytes()
	    );

	    public String generateToken(String email, String role) {
	        long currentTime = System.currentTimeMillis();

	        return Jwts.builder()
	                .subject(email)
	                .claim("role", role)
	                .issuedAt(new Date(currentTime))
	                .expiration(new Date(currentTime + EXPIRATION_TIME))
	                .signWith(secretKey)
	                .compact();
	    }

	    public Claims extractClaims(String token) {
	        return Jwts.parser()
	                .verifyWith(secretKey)
	                .build()
	                .parseSignedClaims(token)
	                .getPayload();
	    }

	    public boolean isTokenValid(String token, String email) {
	        try {
	            Claims claims = extractClaims(token);

	            return claims.getSubject().equals(email)
	                    && claims.getExpiration().after(new Date());

	        } catch (Exception e) {
	            return false;
	        }
	    }
}
