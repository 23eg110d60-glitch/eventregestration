package com.eventregistration.controller;

import com.eventregistration.dto.ApiResponse;
import com.eventregistration.dto.EventCreateRequest;
import com.eventregistration.dto.EventDTO;
import com.eventregistration.service.EventService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventService eventService;

    /**
     * GET /api/events?search=&page=0&size=10
     * Public — browse all events with optional search and pagination.
     */
    @GetMapping
    public ResponseEntity<ApiResponse> getAllEvents(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        Page<EventDTO> events = eventService.getAllEvents(search, page, size, email);
        return ResponseEntity.ok(ApiResponse.success("Events retrieved successfully", events));
    }

    /**
     * GET /api/events/{id}
     * Public — get a single event by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getEvent(@PathVariable Long id,
                                                 Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        EventDTO event = eventService.getEventById(id, email);
        return ResponseEntity.ok(ApiResponse.success("Event retrieved successfully", event));
    }

    /**
     * POST /api/events
     * ADMIN only — create a new event.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> createEvent(@Valid @RequestBody EventCreateRequest request,
                                                    Authentication authentication) {
        EventDTO event = eventService.createEvent(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Event created successfully", event));
    }

    /**
     * PUT /api/events/{id}
     * ADMIN only — update an existing event.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> updateEvent(@PathVariable Long id,
                                                    @Valid @RequestBody EventCreateRequest request,
                                                    Authentication authentication) {
        EventDTO event = eventService.updateEvent(id, request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Event updated successfully", event));
    }

    /**
     * DELETE /api/events/{id}
     * ADMIN only — delete an event (cascades to registrations).
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.ok(ApiResponse.success("Event deleted successfully", null));
    }
}
