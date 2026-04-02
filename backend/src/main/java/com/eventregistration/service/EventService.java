package com.eventregistration.service;

import com.eventregistration.dto.EventCreateRequest;
import com.eventregistration.dto.EventDTO;
import com.eventregistration.entity.Event;
import com.eventregistration.entity.User;
import com.eventregistration.exception.ResourceNotFoundException;
import com.eventregistration.repository.EventRepository;
import com.eventregistration.repository.RegistrationRepository;
import com.eventregistration.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<EventDTO> getAllEvents(String search, int page, int size, String currentUserEmail) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "date"));
        Page<Event> events = eventRepository.findAllWithSearch(search, pageable);

        User currentUser = resolveUser(currentUserEmail);
        return events.map(event -> toDTO(event, currentUser));
    }

    @Transactional(readOnly = true)
    public EventDTO getEventById(Long id, String currentUserEmail) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
        User currentUser = resolveUser(currentUserEmail);
        return toDTO(event, currentUser);
    }

    @Transactional
    public EventDTO createEvent(EventCreateRequest request, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Event event = Event.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .date(request.getDate())
                .location(request.getLocation())
                .capacity(request.getCapacity())
                .createdBy(creator)
                .build();

        event = eventRepository.save(event);
        return toDTO(event, creator);
    }

    @Transactional
    public EventDTO updateEvent(Long id, EventCreateRequest request, String currentUserEmail) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));

        long currentRegistrations = registrationRepository.countByEvent(event);
        if (request.getCapacity() < currentRegistrations) {
            throw new IllegalStateException(
                "Cannot reduce capacity below current registration count (" + currentRegistrations + ")"
            );
        }

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setDate(request.getDate());
        event.setLocation(request.getLocation());
        event.setCapacity(request.getCapacity());

        event = eventRepository.save(event);
        User currentUser = resolveUser(currentUserEmail);
        return toDTO(event, currentUser);
    }

    @Transactional
    public void deleteEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
        eventRepository.delete(event);
    }

    // ── Helpers ───────────────────────────────────────────────────────────

    private User resolveUser(String email) {
        if (email == null) return null;
        return userRepository.findByEmail(email).orElse(null);
    }

    private EventDTO toDTO(Event event, User currentUser) {
        long regCount = registrationRepository.countByEvent(event);
        boolean isRegistered = currentUser != null &&
                registrationRepository.existsByUserAndEvent(currentUser, event);

        return EventDTO.builder()
                .id(event.getId())
                .title(event.getTitle())
                .description(event.getDescription())
                .date(event.getDate())
                .location(event.getLocation())
                .capacity(event.getCapacity())
                .registrationCount((int) regCount)
                .registered(isRegistered)
                .createdByName(event.getCreatedBy() != null ? event.getCreatedBy().getName() : "N/A")
                .createdAt(event.getCreatedAt())
                .build();
    }
}
