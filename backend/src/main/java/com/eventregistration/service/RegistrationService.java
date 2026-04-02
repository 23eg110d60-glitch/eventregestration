package com.eventregistration.service;

import com.eventregistration.dto.EventDTO;
import com.eventregistration.dto.RegistrationDTO;
import com.eventregistration.entity.Event;
import com.eventregistration.entity.Registration;
import com.eventregistration.entity.User;
import com.eventregistration.exception.ResourceNotFoundException;
import com.eventregistration.repository.EventRepository;
import com.eventregistration.repository.RegistrationRepository;
import com.eventregistration.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RegistrationService {

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public RegistrationDTO registerForEvent(Long eventId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        if (registrationRepository.existsByUserAndEvent(user, event)) {
            throw new IllegalStateException("You are already registered for this event");
        }

        long registrationCount = registrationRepository.countByEvent(event);
        if (registrationCount >= event.getCapacity()) {
            throw new IllegalStateException("Sorry, this event is fully booked (capacity: " + event.getCapacity() + ")");
        }

        Registration registration = Registration.builder()
                .user(user)
                .event(event)
                .build();

        registration = registrationRepository.save(registration);
        return toDTO(registration);
    }

    @Transactional
    public void unregisterFromEvent(Long eventId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        Registration registration = registrationRepository.findByUserAndEvent(user, event)
                .orElseThrow(() -> new ResourceNotFoundException("You are not registered for this event"));

        registrationRepository.delete(registration);
    }

    @Transactional(readOnly = true)
    public List<EventDTO> getMyRegisteredEvents(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return registrationRepository.findByUser(user).stream()
                .map(reg -> {
                    Event event = reg.getEvent();
                    long regCount = registrationRepository.countByEvent(event);
                    return EventDTO.builder()
                            .id(event.getId())
                            .title(event.getTitle())
                            .description(event.getDescription())
                            .date(event.getDate())
                            .location(event.getLocation())
                            .capacity(event.getCapacity())
                            .registrationCount((int) regCount)
                            .registered(true)
                            .registeredAt(reg.getRegisteredAt())
                            .createdByName(event.getCreatedBy() != null ? event.getCreatedBy().getName() : "N/A")
                            .createdAt(event.getCreatedAt())
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RegistrationDTO> getEventRegistrations(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        return registrationRepository.findByEvent(event).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RegistrationDTO> getAllRegistrations() {
        return registrationRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ── Helper ────────────────────────────────────────────────────────────

    private RegistrationDTO toDTO(Registration reg) {
        return RegistrationDTO.builder()
                .id(reg.getId())
                .userId(reg.getUser().getId())
                .userName(reg.getUser().getName())
                .userEmail(reg.getUser().getEmail())
                .eventId(reg.getEvent().getId())
                .eventTitle(reg.getEvent().getTitle())
                .registeredAt(reg.getRegisteredAt())
                .build();
    }
}
