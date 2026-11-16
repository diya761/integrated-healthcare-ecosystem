import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    FiBell,
    FiX,
    FiRefreshCw,
    FiLoader,
    FiAlertCircle,
    FiClock,
    FiInbox,
} from 'react-icons/fi';
import {
    useViewNotificationsQuery,
    useDeleteNotificationMutation,
} from '../../services/notificationApi';

function NotificationModal({ isOpen, onClose, anchorRef }) {
    const popoverRef = useRef(null);
    const [position, setPosition] = useState({ top: 72, right: 24 });
    const [deletingId, setDeletingId] = useState(null);

    const {
        data: notificationsResponse,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewNotificationsQuery(undefined, {
        skip: !isOpen,
        refetchOnMountOrArgChange: true,
    });

    const [deleteNotification] = useDeleteNotificationMutation();

    // Calculate popover position directly beneath the bell icon
    useEffect(() => {
        if (!isOpen) return;

        const updatePosition = () => {
            if (!anchorRef?.current) return;
            const rect = anchorRef.current.getBoundingClientRect();

            setPosition({
                top: rect.bottom + 10,
                right: Math.max(12, window.innerWidth - rect.right),
            });
        };

        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [isOpen, anchorRef]);

    // Close on Escape key or click outside popover & bell button
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose?.();
            }
        };

        const handleClickOutside = (event) => {
            const clickedInsidePopover = popoverRef.current?.contains(event.target);
            const clickedBellButton = anchorRef?.current?.contains(event.target);

            if (!clickedInsidePopover && !clickedBellButton) {
                onClose?.();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose, anchorRef]);

    const notifications = useMemo(() => {
        let list = [];
        if (Array.isArray(notificationsResponse)) {
            list = notificationsResponse;
        } else if (Array.isArray(notificationsResponse?.data)) {
            list = notificationsResponse.data;
        } else if (Array.isArray(notificationsResponse?.content)) {
            list = notificationsResponse.content;
        }

        return [...list].sort(
            (a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0)
        );
    }, [notificationsResponse]);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!id || deletingId === id) return;

        try {
            setDeletingId(id);
            await deleteNotification(id).unwrap();
        } catch (err) {
            console.error('Failed to delete notification:', err);
        } finally {
            setDeletingId(null);
        }
    };

    const formatTimestamp = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '—';

        const diffMs = Date.now() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;

        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const errorMessage =
        error?.data?.message ||
        error?.data?.error ||
        error?.message ||
        'Unable to load notifications.';

    if (!isOpen) return null;

    return createPortal(
        <div
            ref={popoverRef}
            role="dialog"
            style={{
                top: `${position.top}px`,
                right: `${position.right}px`,
            }}
            className="fixed z-[9999] flex max-h-[78vh] w-[calc(100vw-24px)] max-w-lg flex-col overflow-hidden rounded-2xl border border-[#DCE9E6] bg-[#F5F8F7] shadow-2xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#DCE9E6] bg-white px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                        <FiBell size={17} />
                    </div>
                    <div>
                        <h2
                            id="notification-modal-title"
                            className="text-base font-bold text-[#174D49]"
                        >
                            Notifications
                        </h2>
                        <p className="text-xs text-gray-500">
                            {notifications.length}{' '}
                            {notifications.length === 1
                                ? 'notification'
                                : 'notifications'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={isLoading || isFetching}
                        title="Refresh notifications"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE9E6] px-2.5 py-1.5 text-xs font-medium text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                    >
                        <FiRefreshCw
                            className={isLoading || isFetching ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                        <FiX size={18} />
                    </button>
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-3.5">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <FiLoader className="mb-2 animate-spin text-2xl text-[#1A6A56]" />
                        <p className="text-sm text-gray-500">
                            Loading notifications...
                        </p>
                    </div>
                ) : isError ? (
                    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                        <FiAlertCircle className="mt-0.5 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DCE9E6] bg-white py-12 text-center">
                        <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F3EF] text-lg text-[#174D49]">
                            <FiInbox />
                        </div>
                        <p className="text-sm font-semibold text-[#174D49]">
                            No notifications yet
                        </p>
                        <p className="mt-1 px-4 text-xs text-gray-500">
                            Updates about orders, appointments, and stock alerts will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {notifications.map((item) => {
                            const isDeleting = deletingId === item.notificationId;

                            return (
                                <div
                                    key={item.notificationId}
                                    className="flex items-start justify-between gap-3 rounded-xl border border-[#DCE9E6] bg-white p-3.5 shadow-xs transition hover:border-[#B8D8CF]"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2.5">
                                            <h3 className="text-sm font-semibold text-[#174D49]">
                                                {item.title || 'Notification'}
                                            </h3>
                                        </div>

                                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-gray-600">
                                                <FiClock size={11} />
                                                {formatTimestamp(item.createdAt)}
                                            </span>

                                        <p className="mt-1 text-xs leading-relaxed text-gray-800">
                                            {item.message}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={(e) => handleDelete(e, item.notificationId)}
                                        disabled={isDeleting}
                                        title="Delete notification"
                                        className="shrink-0 rounded-lg p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    >
                                        {isDeleting ? (
                                            <FiLoader size={15} className="animate-spin" />
                                        ) : (
                                            <FiX size={15} />
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}

export default NotificationModal;