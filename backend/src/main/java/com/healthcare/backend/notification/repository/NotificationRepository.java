package com.healthcare.backend.notification.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.notification.entity.Notification;
import java.util.List;
import com.healthcare.backend.user.entity.Users;


public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    List<Notification> findBySentTo(Users sentTo);
}
