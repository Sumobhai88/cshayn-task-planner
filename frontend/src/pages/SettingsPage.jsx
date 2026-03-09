import { useState } from "react";

function SettingsPage() {
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(true);
  const [audioAlertsEnabled, setAudioAlertsEnabled] = useState(true);
  const [emailRemindersEnabled, setEmailRemindersEnabled] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="animate-slideInRight">
        <h1 className="font-heading text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
          ⚙️ Settings & Integrations
        </h1>
        <p className="text-slate-600 mt-2">Manage reminders, alerts, and app preferences</p>
      </header>

      {/* Integration Status */}
      <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-300 p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🧩</span>
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-800">Integrations</h2>
            <p className="text-sm text-slate-600 mt-1">No external calendar integration is currently enabled.</p>
          </div>
        </div>
      </section>

      {/* Notification Settings */}
      <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-300 p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">🔔</span>
          <div>
            <h2 className="font-heading text-2xl font-bold text-orange-900">Notification Settings</h2>
            <p className="text-sm text-orange-700 mt-1">Customize all notification preferences</p>
          </div>
        </div>

        <div className="bg-white/70 rounded-xl p-4 space-y-3 border-2 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800">🔊 Browser Notifications</p>
              <p className="text-sm text-slate-600">Receive browser notifications for tasks</p>
            </div>
            <input
              type="checkbox"
              className="checkbox checkbox-lg"
              checked={browserNotificationsEnabled}
              onChange={(event) => setBrowserNotificationsEnabled(event.target.checked)}
            />
          </div>

          <div className="divider my-2"></div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800">🔈 Audio Alerts</p>
              <p className="text-sm text-slate-600">Play sound for task reminders</p>
            </div>
            <input
              type="checkbox"
              className="checkbox checkbox-lg"
              checked={audioAlertsEnabled}
              onChange={(event) => setAudioAlertsEnabled(event.target.checked)}
            />
          </div>

          <div className="divider my-2"></div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800">📧 Email Reminders</p>
              <p className="text-sm text-slate-600">Receive task reminders via email</p>
            </div>
            <input
              type="checkbox"
              className="checkbox checkbox-lg"
              checked={emailRemindersEnabled}
              onChange={(event) => setEmailRemindersEnabled(event.target.checked)}
            />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">ℹ️</span>
          <div>
            <h2 className="font-heading text-2xl font-bold text-purple-900">About SmartTask</h2>
            <p className="text-sm text-purple-700 mt-1">Version 1.0 - Built to make your tasks smarter</p>
          </div>
        </div>

        <div className="bg-white/70 rounded-xl p-4 space-y-2 border-2 border-purple-200">
          <p className="text-sm text-slate-700"><strong>✨ Features:</strong> Task management, Reminders, Calendar view</p>
          <p className="text-sm text-slate-700"><strong>🚀 Tech Stack:</strong> Django, React, Celery, Redis, PostgreSQL</p>
          <p className="text-sm text-slate-700"><strong>📝 Created:</strong> March 2026</p>
          <p className="text-sm text-slate-700"><strong>👨‍💻 For:</strong> People who want to be productive</p>
          <div className="mt-4 p-3 bg-gradient-to-r from-indigo-100 to-blue-100 rounded-lg border-2 border-indigo-300">
            <p className="text-sm font-bold text-indigo-900">💡 Pro Tips:</p>
            <ul className="text-sm text-indigo-800 mt-2 space-y-1 list-disc list-inside">
              <li>Create tasks with clear names and realistic times.</li>
              <li>Always set priority so important tasks appear first</li>
              <li>Review your calendar daily to stay on track</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
