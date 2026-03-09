import { useEffect, useRef } from "react";
import { getPendingNotifications, updateReminder } from "../services";

function NotificationHandler({ userId = 1 }) {
  const audioRef = useRef(null);
  const lastPlayedRef = useRef(new Set());
  const pollIntervalRef = useRef(null);
  const browserNotificationsSupported = typeof window !== "undefined" && "Notification" in window;

  useEffect(() => {
    const checkNotifications = async () => {
      try {
        const data = await getPendingNotifications(userId);
        const pending = data.pending_notifications || [];

        for (const notification of pending) {
          const key = `${notification.reminder_id}-${notification.reminder_time}`;
          
          // Avoid playing the same alarm multiple times
          if (!lastPlayedRef.current.has(key)) {
            lastPlayedRef.current.add(key);
            
            // Play alarm sound
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(err => console.error("Audio play failed:", err));
            }

            // Show browser notification
            if (browserNotificationsSupported && Notification.permission === "granted") {
              new Notification("Task Reminder! 🔔", {
                body: notification.task_title,
                icon: "/favicon.svg",
              });
            }

            // Mark reminder as sent
            try {
              await updateReminder(notification.reminder_id, { is_sent: true });
            } catch (error) {
              console.error("Failed to mark reminder as sent:", error);
            }

            // Remove from tracking after 5 minutes to allow replay if needed
            setTimeout(() => {
              lastPlayedRef.current.delete(key);
            }, 300000);
          }
        }
      } catch (error) {
        console.error("Error checking notifications:", error);
      }
    };

    // Check immediately and then every 30 seconds
    checkNotifications();
    pollIntervalRef.current = setInterval(checkNotifications, 30000);

    // Request notification permission when available.
    if (browserNotificationsSupported && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Unlock audio once after first interaction so alarms can play reliably.
    const unlockAudio = () => {
      if (!audioRef.current) {
        return;
      }
      const audio = audioRef.current;
      audio.muted = true;
      audio.play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    }
    window.addEventListener("click", unlockAudio);
    window.addEventListener("keydown", unlockAudio);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [browserNotificationsSupported, userId]);

  return (
    <>
      <audio ref={audioRef} src="/alarm.wav" preload="auto" />
    </>
  );
}

export default NotificationHandler;
