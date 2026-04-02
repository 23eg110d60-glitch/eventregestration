package com.eventregistration.controller;

import com.eventregistration.dto.ApiResponse;
import com.eventregistration.dto.EventDTO;
import com.eventregistration.dto.RegistrationDTO;
import com.eventregistration.service.RegistrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    @Autowired
    private RegistrationService registrationService;

    /**
     * POST /api/registrations/{eventId}
     * Authenticated users — register for an event.
     * Enforces: no duplicate registration, capacity limit.
     */
    @PostMapping("/{eventId}")
    public ResponseEntity<ApiResponse> register(@PathVariable Long eventId,
                                                 Authentication authentication) {
        RegistrationDTO registration = registrationService.registerForEvent(eventId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Successfully registered for the event", registration));
    }

    /**
     * DELETE /api/registrations/{eventId}
     * Authenticated users — cancel registration for an event.
     */
    @DeleteMapping("/{eventId}")
    public ResponseEntity<ApiResponse> unregister(@PathVariable Long eventId,
                                                   Authentication authentication) {
        registrationService.unregisterFromEvent(eventId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Successfully unregistered from the event", null));
    }

    /**
     * GET /api/registrations/my
     * Authenticated users — get all events the current user is registered for.
     */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse> getMyRegistrations(Authentication authentication) {
        List<EventDTO> events = registrationService.getMyRegisteredEvents(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Your registered events retrieved", events));
    }
}
