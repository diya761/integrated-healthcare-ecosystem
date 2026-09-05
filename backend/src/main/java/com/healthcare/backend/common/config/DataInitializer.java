package com.healthcare.backend.common.config;

import com.healthcare.backend.role.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

@Configuration
public class DataInitializer {

    private final HospitalJoinRepository hospitalJoinRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository, 
            HospitalJoinRepository hospitalJoinRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Bean
    CommandLineRunner initSuperAdmin() {

        return args -> seedSuperAdminAccount();
    }

    @Transactional
    public void seedSuperAdminAccount() {
        String superAdminEmail = "superadmin@healthcare.com";

        // Check if a super admin already exists to prevent duplicate users
        if (!userRepository.existsByEmail(superAdminEmail)) {
            
            // Find or create the global SUPER_ADMIN role entry
            Role role = roleRepository.findByNameAndHospitalIsNull("SUPER_ADMIN")
                    .orElseGet(() -> {
                        Role newRole = new Role();
                        newRole.setName("SUPER_ADMIN");
                        newRole.setHospital(null);
                        return roleRepository.save(newRole);
                    });

            // Build and save the core user entity
            Users superAdmin = new Users();
            superAdmin.setEmail(superAdminEmail);
            superAdmin.setPassword(passwordEncoder.encode("SecureSuperPassword123!"));
            superAdmin.setEnabled(true);
            
            Users savedSuperAdmin = userRepository.save(superAdmin);

            // Connect the user identity junction link
            HospitalUsersIdentity identity = new HospitalUsersIdentity();
            identity.setHospital(null); // Ensures global level scope
            identity.setRole(role);
            identity.setUser(savedSuperAdmin); 

            hospitalJoinRepository.save(identity);

            System.out.println(">>>>>> SUPER_ADMIN account seeded successfully.");
        }
    }
}
