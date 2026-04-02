package com.eventregistration.config;

import com.eventregistration.entity.Event;
import com.eventregistration.entity.Role;
import com.eventregistration.entity.User;
import com.eventregistration.repository.EventRepository;
import com.eventregistration.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) return; // skip if already seeded

        // ── Create Admin ──────────────────────────────────────────────────
        User admin = userRepository.save(User.builder()
                .name("System Admin")
                .email("admin@events.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .build());

        // ── Create Sample Users ───────────────────────────────────────────
        userRepository.save(User.builder()
                .name("John Doe")
                .email("user@events.com")
                .password(passwordEncoder.encode("user123"))
                .role(Role.USER)
                .build());

        userRepository.save(User.builder()
                .name("Jane Smith")
                .email("jane@events.com")
                .password(passwordEncoder.encode("user123"))
                .role(Role.USER)
                .build());

        userRepository.save(User.builder()
                .name("Bob Wilson")
                .email("bob@events.com")
                .password(passwordEncoder.encode("user123"))
                .role(Role.USER)
                .build());

        // ── Create Sample Events ──────────────────────────────────────────
        LocalDateTime now = LocalDateTime.now();

        eventRepository.save(Event.builder()
                .title("Global AI & Tech Summit 2026")
                .description("Join world-class engineers and researchers to explore the cutting edge of artificial intelligence, machine learning, and cloud infrastructure. Featuring keynotes, live demos, and networking sessions.")
                .date(now.plusDays(15))
                .location("Convention Center, New York, NY")
                .capacity(500)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Spring Music Festival")
                .description("A vibrant outdoor celebration of live music across multiple stages. Featuring indie, jazz, electronic, and pop artists from around the world. Food trucks, art installations, and more.")
                .date(now.plusDays(22))
                .location("Riverside Park, Austin, TX")
                .capacity(3000)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Startup Pitch Competition")
                .description("Early-stage founders pitch their ideas to a panel of veteran investors and VCs. Top 3 teams win funding, mentorship, and co-working space for 12 months. Observers welcome.")
                .date(now.plusDays(30))
                .location("Innovation Hub, San Francisco, CA")
                .capacity(200)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Full-Stack Web Development Bootcamp")
                .description("A hands-on, intensive 2-day workshop covering React, Node.js, and Spring Boot. Build a real-world project from scratch with experienced instructors and a supportive cohort.")
                .date(now.plusDays(45))
                .location("Tech Campus, Seattle, WA")
                .capacity(80)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Annual Charity Gala & Auction")
                .description("An elegant black-tie fundraiser to support underprivileged children's education programs. Live auction, gourmet dinner, and performances by award-winning artists. All proceeds go directly to the foundation.")
                .date(now.plusDays(60))
                .location("Grand Ballroom, Chicago, IL")
                .capacity(350)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Cloud & DevOps Conference")
                .description("Deep-dive sessions on Kubernetes, Terraform, CI/CD pipelines, and observability at scale. Workshops led by senior engineers from Google, Amazon, and Microsoft. Earn CPD credits.")
                .date(now.plusDays(75))
                .location("Tech Arena, Denver, CO")
                .capacity(400)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Photography Masterclass")
                .description("A weekend masterclass covering portrait, landscape, and street photography techniques. Includes post-processing in Lightroom and portfolio critique sessions with industry professionals.")
                .date(now.plusDays(10))
                .location("Creative Studio, Los Angeles, CA")
                .capacity(30)
                .createdBy(admin)
                .build());

        eventRepository.save(Event.builder()
                .title("Entrepreneurship & Leadership Forum")
                .description("Inspiring talks and panel discussions from CEOs, founders, and executives on building resilient businesses, team culture, and navigating uncertainty in the modern economy.")
                .date(now.plusDays(50))
                .location("Business Center, Boston, MA")
                .capacity(250)
                .createdBy(admin)
                .build());

        System.out.println("✅ Sample data initialized: 1 admin, 3 users, 8 events");
        System.out.println("   Admin: admin@events.com / admin123");
        System.out.println("   User:  user@events.com  / user123");
    }
}
