package com.eventregistration.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventDTO {

    private Long id;
    private String title;
    private String description;
    private LocalDateTime date;
    private String location;
    private int capacity;
    private int registrationCount;
    private boolean registered;
    private LocalDateTime registeredAt;
    private String createdByName;
    private LocalDateTime createdAt;

    // Derived: how many seats remain
    public int getAvailableSpots() {
        return Math.max(0, capacity - registrationCount);
    }
}
