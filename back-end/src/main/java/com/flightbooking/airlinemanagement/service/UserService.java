
package com.flightbooking.airlinemanagement.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Register a new user
    public UserEntity registerUser(UserEntity user) {

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new RuntimeException("Password is required");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        user.setId(null);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Public registration always creates a normal user
        user.setRole("USER");
        user.setActive(true);

        return userRepository.save(user);
    }

    // Login user and generate JWT
    public Map<String, Object> loginUser(
            String email, String password) {

        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new RuntimeException("Invalid email or password"));

        // Prevent deactivated users from logging in
        if (!user.isActive()) {
            throw new RuntimeException(
                    "Your account has been deactivated. Please contact the administrator.");
        }

        if (password == null
                || !passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtService.generateToken(
                user.getEmail(), user.getRole());

        Map<String, Object> response = new HashMap<>();

        response.put("message", "Login successful");
        response.put("token", token);
        response.put("id", user.getId());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("active", user.isActive());

        return response;
    }

    // Admin: get all users
    public java.util.List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    // Admin: activate or deactivate a user
    public UserEntity updateUserActiveStatus(
            Long userId, boolean active) {

        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException(
                    "Admin accounts cannot be deactivated here");
        }

        user.setActive(active);

        return userRepository.save(user);
    }

}
