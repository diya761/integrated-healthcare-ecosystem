package com.healthcare.backend.user.entity;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;

public class CustomUserDetails implements UserDetails{

    private Users user;

    public CustomUserDetails(Users user){
        this.user = user;
    }
    public Users getUser(){
        return user;
    }


    @Override
    public boolean isEnabled() {
        return user.isEnabled();
    }



    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<SimpleGrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_USER"));

        System.out.println(">>> [DEBUG LOGIN] Checking authorities for user: " + user.getEmail());

        if (user.getIdentities() != null) {
            System.out.println(">>> [DEBUG LOGIN] Identities count found: " + user.getIdentities().size());
            
            for (HospitalUsersIdentity identity : user.getIdentities()) {
                if (identity.getRole() != null) {
                    String roleName = identity.getRole().getName().toUpperCase();
                    System.out.println(">>> [DEBUG LOGIN] Processing database role: " + roleName);
                    
                    if ("SUPER_ADMIN".equals(roleName)) {
                        authorities.add(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
                        System.out.println(">>> [DEBUG LOGIN] SUCCESS: ROLE_SUPER_ADMIN added to authority list!");
                    }
                } else {
                    System.out.println(">>> [DEBUG LOGIN] WARNING: Found an identity row but the Role object is NULL!");
                }
            }
        } else {
            System.out.println(">>> [DEBUG LOGIN] CRITICAL: user.getIdentities() returned NULL from database!");
        }

        return authorities;
    }


    @Override
    public @Nullable String getPassword() {
        
        return user.getPassword();
    }

    @Override
    public String getUsername() {

        return user.getEmail();
    }

}
