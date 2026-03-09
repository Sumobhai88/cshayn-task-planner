import { useState } from "react";
import { updateReminder, updateTask } from "../services";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function TaskColumn({ title, tasks, dateLabel }) {
  const [alarmStates, setAlarmStates] = useState({});
  const [taskStatuses, setTaskStatuses] = useState({});

  // Sort tasks by priority (HIGH > MEDIUM > LOW)
  const sortedTasks = [...(tasks || [])].sort((a, b) => {
    const priorityA = PRIORITY_ORDER[a.priority?.toLowerCase()] ?? 3;
    const priorityB = PRIORITY_ORDER[b.priority?.toLowerCase()] ?? 3;
    return priorityA - priorityB;
  });

  async function toggleAlarm(reminderId, currentEnabled) {
    try {
      await updateReminder(reminderId, { enabled: !currentEnabled });
      setAlarmStates((prev) => ({ ...prev, [reminderId]: !currentEnabled }));
    } catch (error) {
      console.error("Alarm toggle failed", error);
    }
  }

  async function toggleTaskComplete(taskId, currentStatus) {
    const newStatus = currentStatus === "done" ? "pending" : "done";
    try {
      await updateTask(taskId, { status: newStatus });
      setTaskStatuses((prev) => ({ ...prev, [taskId]: newStatus }));
    } catch (error) {
      console.error("Task update failed", error);
    }
  }

  const getPriorityColor = (priority) => {
    switch(priority?.toLowerCase()) {
      case "high":
        return "bg-gradient-to-r from-red-100 to-pink-100 border-red-300 border-2";
      case "medium":
        return "bg-gradient-to-r from-amber-100 to-orange-100 border-amber-300 border-2";
      case "low":
        return "bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-300 border-2";
      default:
        return "bg-gradient-to-r from-slate-100 to-gray-100 border-slate-300 border-2";
    }
  };

  return (
    <section className="rounded-2xl bg-white/80 p-5 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
      {title && <h2 className="font-heading text-lg font-bold text-slate-800">{title}</h2>}
      <div className="mt-4 space-y-3">
        {sortedTasks?.length ? (
          sortedTasks.map((task, idx) => {
            const reminder = task.reminders?.[0];
            const isEnabled = alarmStates[reminder?.id] !== undefined 
              ? alarmStates[reminder.id] 
              : reminder?.enabled ?? true;
            const isDone = taskStatuses[task.id] !== undefined 
              ? taskStatuses[task.id] === "done"
              : task.status === "done";

            return (
              <div 
                key={task.id}
                className={`animate-slideInUp rounded-xl border-2 p-4 transition-all duration-300 transform hover:scale-102 hover:shadow-md ${
                  isDone 
                    ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 opacity-70" 
                    : `${getPriorityColor(task.priority)}`
                }`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleTaskComplete(task.id, task.status)}
                    className="checkbox checkbox-sm mt-1 flex-shrink-0"
                    title={isDone ? "Mark as pending" : "Mark as done"}
                  />

                  {/* Task info */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-base ${isDone ? "line-through text-slate-500" : "text-slate-900"}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <span className="text-slate-500">🕐</span>
                      <p className={`font-semibold ${isDone ? "text-slate-400" : "text-slate-700"}`}>
                        {task.time}
                      </p>
                    </div>
                    
                    {task.notes && (
                      <p className={`text-xs mt-2 p-2 rounded bg-white/50 ${isDone ? "text-slate-400" : "text-slate-600"}`}>
                        📝 {task.notes}
                      </p>
                    )}

                    <div className="mt-3 flex gap-2 flex-wrap">
                      <span className={`badge text-white text-xs font-bold ${
                        task.priority?.toLowerCase() === "high" ? "bg-gradient-to-r from-red-500 to-pink-500" :
                        task.priority?.toLowerCase() === "medium" ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                        "bg-gradient-to-r from-blue-500 to-cyan-500"
                      }`}>
                        ⚡ {task.priority?.toUpperCase()}
                      </span>
                      {isDone && <span className="badge badge-success badge-sm">✓ Complete</span>}
                    </div>
                  </div>

                  {/* Alarm button */}
                  {reminder && !isDone && (
                    <button
                      onClick={() => toggleAlarm(reminder.id, isEnabled)}
                      className={`btn btn-lg btn-circle flex-shrink-0 transition-all duration-300 transform hover:scale-110 ${
                        isEnabled 
                          ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg shadow-red-500/50 animate-pulse-glow" 
                          : "bg-white border-2 border-slate-300 text-slate-400 hover:border-slate-400"
                      }`}
                      title={isEnabled ? "Alarm ON (tap to turn off)" : "Alarm OFF (tap to turn on)"}
                    >
                      <span className="text-xl">🔔</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-xl border-2 border-dashed border-slate-300 p-6 text-center">
            <p className="text-2xl mb-2">📭</p>
            <p className="text-sm text-slate-500 font-semibold">No tasks</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default TaskColumn;
