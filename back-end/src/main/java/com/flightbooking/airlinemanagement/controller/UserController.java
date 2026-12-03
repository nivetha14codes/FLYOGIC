
package com.flightbooking.airlinemanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Register a new user
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody UserEntity user) {

        try {
            UserEntity savedUser = userService.registerUser(user);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                    "message", "Registration successful",
                    "id", savedUser.getId(),
                    "fullName", savedUser.getFullName(),
                    "email", savedUser.getEmail(),
                    "role", savedUser.getRole()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Login user
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody Map<String, String> request) {

        try {
            return ResponseEntity.ok(
                userService.loginUser(
                    request.get("email"),
                    request.get("password")
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Admin: view all users
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<?> getAllUsers() {

        List<Map<String, Object>> users =
                userService.getAllUsers().stream()
                    .map(user -> Map.<String, Object>of(
                        "id", user.getId(),
                        "fullName", user.getFullName(),
                        "email", user.getEmail(),
                        "role", user.getRole(),
                        "active", user.isActive()
                    ))
                    .toList();

        return ResponseEntity.ok(users);
    }

    // Admin: deactivate a user
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/{id}/deactivate")
    public ResponseEntity<?> deactivateUser(
            @PathVariable Long id) {

        try {
            UserEntity user = userService.updateUserActiveStatus(id, false);

            return ResponseEntity.ok(
                Map.of(
                    "message", "User deactivated successfully",
                    "id", user.getId(),
                    "active", user.isActive()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Admin: activate a user
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/{id}/activate")
    public ResponseEntity<?> activateUser(
            @PathVariable Long id) {

        try {
            UserEntity user = userService.updateUserActiveStatus(id, true);

            return ResponseEntity.ok(
                Map.of(
                    "message", "User activated successfully",
                    "id", user.getId(),
                    "active", user.isActive()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
