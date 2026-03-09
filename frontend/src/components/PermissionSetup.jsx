import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "smarttask_permissions_dismissed";

function PermissionSetup() {
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState("");

  const notificationSupported = useMemo(
    () => typeof window !== "undefined" && "Notification" in window,
    []
  );

  useEffect(() => {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === "1") {
      setDismissed(true);
    }
  }, []);

  async function enablePermissions() {
    const messages = [];

    if (notificationSupported) {
      try {
        const result = await Notification.requestPermission();
        if (result === "granted") {
          messages.push("Notifications allowed");
        } else if (result === "denied") {
          messages.push("Notifications denied");
        } else {
          messages.push("Notification permission skipped");
        }
      } catch (error) {
        console.error("Notification permission error", error);
        messages.push("Notification permission failed");
      }
    } else {
      messages.push("Notification API not supported");
    }

    // Touch/click from this button also unlocks audio in NotificationHandler.
    messages.push("Alarm audio unlocked for this session");

    setStatus(messages.join(" | "));
  }

  function closeBanner() {
    setDismissed(true);
    window.localStorage.setItem(STORAGE_KEY, "1");
  }

  if (dismissed) {
    return null;
  }

  return (
    <div className="mb-4 animate-slideInUp rounded-2xl border-2 border-cyan-300 bg-gradient-to-r from-cyan-50 to-blue-50 p-4 shadow-md">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-heading text-lg font-bold text-cyan-900">Phone Permission Setup</p>
          <p className="text-sm text-cyan-800">
            APK/phone use ke liye notifications allow karo taaki alarms aur reminders properly kaam karein.
          </p>
          {status && <p className="mt-2 text-xs font-semibold text-cyan-700">{status}</p>}
        </div>

        <div className="flex gap-2">
          <button className="btn btn-primary btn-sm" type="button" onClick={enablePermissions}>
            Allow Permissions
          </button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={closeBanner}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

export default PermissionSetup;
