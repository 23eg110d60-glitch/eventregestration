package com.eventregistration.controller;

import com.eventregistration.dto.ApiResponse;
import com.eventregistration.dto.RegistrationDTO;
import com.eventregistration.entity.User;
import com.eventregistration.repository.UserRepository;
import com.eventregistration.service.RegistrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private RegistrationService registrationService;

    @Autowired
    private UserRepository userRepository;

    /**
     * GET /api/admin/events/{eventId}/registrations
     * ADMIN only — view all registrations for a specific event.
     */
    @GetMapping("/events/{eventId}/registrations")
    public ResponseEntity<ApiResponse> getEventRegistrations(@PathVariable Long eventId) {
        List<RegistrationDTO> registrations = registrationService.getEventRegistrations(eventId);
        return ResponseEntity.ok(ApiResponse.success("Registrations retrieved", registrations));
    }

    /**
     * GET /api/admin/registrations
     * ADMIN only — view all registrations across all events.
     */
    @GetMapping("/registrations")
    public ResponseEntity<ApiResponse> getAllRegistrations() {
        List<RegistrationDTO> registrations = registrationService.getAllRegistrations();
        return ResponseEntity.ok(ApiResponse.success("All registrations retrieved", registrations));
    }

    /**
     * GET /api/admin/users
     * ADMIN only — list all registered users.
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse> getAllUsers() {
        List<User> users = userRepository.findAll();
        // Return safe user summaries (no passwords)
        List<Object> userSummaries = users.stream().map(u -> new Object() {
            public final Long id = u.getId();
            public final String name = u.getName();
            public final String email = u.getEmail();
            public final String role = u.getRole().name();
            public final String createdAt = u.getCreatedAt().toString();
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success("Users retrieved", userSummaries));
    }
}
