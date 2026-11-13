package com.healthcare.backend.notification.service;

import com.healthcare.backend.user.repository.UserRepository;

import com.healthcare.backend.user.service.UserService;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.dto.NotificationResponseDto;
import com.healthcare.backend.notification.entity.Notification;
import com.healthcare.backend.notification.repository.NotificationRepository;
import com.healthcare.backend.user.entity.Users;

@Service
public class NotificationService {

    private final UserService userService;
    private final UserRepository userRepository;
    private NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository,
            UserService userService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @Auditable (
        action = "NOTIFICATION_CREATED",
        entityType = "USERS",
        entityId = "#request.sentToUserId"
    )
    public void createNotification(CreateNotificationDto request) {

        Users user = userRepository.findById(request.getSentToUserId())
                .orElseThrow(() -> new RuntimeException("User doest not exist."));

        Notification notification = new Notification();
        notification.setSentTo(user);
        notification.setTitle(request.getTitle());
        notification.setMessage(request.getMessage());
        notificationRepository.save(notification);
        System.out.println("Notifcation generated.");
    }

    public List<NotificationResponseDto> viewMyNotifications() {

        Users currentUser = userService.fetchCurrentUser();

        List<Notification> notifications = notificationRepository.findBySentTo(currentUser);

        return notifications.stream().map(notification -> new NotificationResponseDto(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getCreatedAt()
            )).toList();
    }

    public void deleteNotification(UUID notificationId){

        notificationRepository.deleteById(notificationId);
    }
}
