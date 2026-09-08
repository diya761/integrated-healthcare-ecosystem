package com.healthcare.backend.common.config;

import com.healthcare.backend.role.repository.RoleRepository;
// import com.healthcare.backend.rolepermission.entity.Permission;
// import com.healthcare.backend.rolepermission.repository.PermissionRepository;

// import java.util.List;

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

    // private final PermissionRepository permissionRepository;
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
        // this.permissionRepository = permissionRepository;
    }

    @Bean
    CommandLineRunner initSuperAdmin() {

        return args -> seedSuperAdminAccountAndDefaultPermissions();
    }

    @Transactional
    public void seedSuperAdminAccountAndDefaultPermissions() {
        String superAdminEmail = "superadmin@healthcare.com";

        // Check if a super admin already exists to prevent duplicate users
        if (!userRepository.existsByEmail(superAdminEmail)) {

            // Find or create the global SUPER_ADMIN role entry
            Role role = roleRepository.findByNameAndActiveTrueAndHospitalIsNull("SUPER_ADMIN")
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

            // Add user identity entry
            HospitalUsersIdentity identity = new HospitalUsersIdentity();
            identity.setHospital(null);
            identity.setRole(role);
            identity.setUser(savedSuperAdmin);

            hospitalJoinRepository.save(identity);

            System.out.println(">>>>>> SUPER_ADMIN account seeded successfully.");

            // addDefaultPermissions();

        }
    }

    // public void addDefaultPermissions() {

    //     Permission p1 = new Permission(
    //             "APPROVE_HOSPITAL_JOIN_REQUEST",
    //             "Approve user requests to join a hospital.");
    //     Permission p2 = new Permission(
    //             "ADD_ROLE",
    //             "Add roles to a hospital.");
    //     Permission p3 = new Permission(
    //             "UPDATE_HOSPITAL_DETAILS", "Update hospital details.");

    //     Permission p4 = new Permission(
    //             "SET_ROLE_PERMISSIONS",
    //             "Set permissions of roles in their own hospital.");

    //     permissionRepository.saveAll(List.of(p1, p2, p3, p4));

    //     System.out.println(">>>>>> Default Permissions added successfully.");
    // }

}
