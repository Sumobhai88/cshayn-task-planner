import { useState } from "react";
import { createTask, updateReminder, updateTask } from "../services";

const initialForm = {
  user: 1,
  title: "",
  date: "",
  time: "",
  priority: "medium",
  notes: ""
};

function AddTaskPage() {
  const [form, setForm] = useState(initialForm);
  const [statusText, setStatusText] = useState("");
  const [statusType, setStatusType] = useState(""); // "success", "error", "info"
  const [createdTask, setCreatedTask] = useState(null);
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [taskDone, setTaskDone] = useState(false);

  function onFieldChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusText("Saving task...");
    setStatusType("info");
    try {
      const response = await createTask(form);
      setCreatedTask(response.task);
      setAlarmEnabled(response.reminder?.enabled ?? true);
      setForm(initialForm);
      setStatusText("✅ Task created successfully!");
      setStatusType("success");
    } catch (error) {
      console.error(error);
      setStatusText("❌ Error creating task");
      setStatusType("error");
    }
  }

  async function toggleAlarmOnCreated() {
    if (!createdTask?.reminders?.[0]) return;
    
    const reminderId = createdTask.reminders[0].id;
    try {
      await updateReminder(reminderId, { enabled: !alarmEnabled });
      setAlarmEnabled(!alarmEnabled);
    } catch (error) {
      console.error("Toggle failed", error);
    }
  }

  async function toggleTaskDone() {
    try {
      const newStatus = taskDone ? "pending" : "done";
      await updateTask(createdTask.id, { status: newStatus });
      setTaskDone(!taskDone);
    } catch (error) {
      console.error("Task update failed", error);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="animate-slideInRight">
        <h1 className="font-heading text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
          ➕ Add New Task
        </h1>
        <p className="text-slate-600 mt-2">Create a new task manually with all details</p>
      </header>

      {/* Manual Task Form */}
      <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 p-6 shadow-lg">
        <h2 className="font-heading text-2xl font-bold text-indigo-900 mb-4">📝 Manual Task Creation</h2>
        
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <input 
            className="input input-bordered w-full rounded-xl border-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200" 
            name="title" 
            placeholder="Task title (e.g., Meeting with Golu)" 
            value={form.title} 
            onChange={onFieldChange} 
            required 
          />
          <input 
            className="input input-bordered w-full rounded-xl border-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200" 
            name="date" 
            type="date" 
            value={form.date} 
            onChange={onFieldChange} 
            required 
          />
          <input 
            className="input input-bordered w-full rounded-xl border-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200" 
            name="time" 
            type="time" 
            value={form.time} 
            onChange={onFieldChange} 
            required 
          />
          <select 
            className="select select-bordered w-full rounded-xl border-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200" 
            name="priority" 
            value={form.priority} 
            onChange={onFieldChange}
          >
            <option value="low">🟢 Low Priority</option>
            <option value="medium">🟡 Medium Priority</option>
            <option value="high">🔴 High Priority</option>
          </select>
          <textarea 
            className="textarea textarea-bordered md:col-span-2 rounded-xl border-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200" 
            name="notes" 
            placeholder="Notes (optional)" 
            value={form.notes} 
            onChange={onFieldChange} 
          />
          <button 
            className="btn btn-primary md:col-span-2 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            type="submit"
          >
            💾 Save Task
          </button>
        </form>
      </section>

      {/* Created Task Preview */}
      {createdTask && (
        <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-300 p-6 shadow-lg">
          <h2 className="font-heading text-2xl font-bold text-emerald-900 mb-4">✅ Task Created Successfully!</h2>
          
          <div className="bg-white/70 rounded-xl p-4 border-2 border-emerald-200 mb-4">
            <div className="flex items-start gap-4">
              <input
                type="checkbox"
                checked={taskDone}
                onChange={toggleTaskDone}
                className="checkbox checkbox-lg mt-1 flex-shrink-0"
                title={taskDone ? "Mark as pending" : "Mark as done"}
              />
              
              <div className="flex-1">
                <p className={`font-bold text-lg ${taskDone ? "line-through text-slate-500" : "text-slate-900"}`}>
                  {createdTask.title}
                </p>
                <div className="flex items-center gap-2 mt-2 text-slate-700">
                  <span>📅</span>
                  <p className="font-semibold">{createdTask.date}</p>
                  <span className="text-slate-400">•</span>
                  <span>🕐</span>
                  <p className="font-semibold">{createdTask.time}</p>
                </div>
                
                <div className="mt-3 flex gap-2 flex-wrap">
                  <span className={`badge text-white font-bold ${
                    createdTask.priority?.toLowerCase() === "high" ? "bg-gradient-to-r from-red-500 to-pink-500" :
                    createdTask.priority?.toLowerCase() === "medium" ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                    "bg-gradient-to-r from-blue-500 to-cyan-500"
                  }`}>
                    {createdTask.priority?.toUpperCase()}
                  </span>
                  {taskDone && <span className="badge badge-success badge-lg">✓ Complete</span>}
                </div>
              </div>

              {!taskDone && (
                <button
                  onClick={toggleAlarmOnCreated}
                  className={`btn btn-circle btn-lg transition-all duration-300 transform hover:scale-110 flex-shrink-0 ${
                    alarmEnabled 
                      ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg shadow-red-500/50 animate-pulse-glow" 
                      : "bg-white border-2 border-slate-300 text-slate-400"
                  }`}
                  title={alarmEnabled ? "Alarm ON" : "Alarm OFF"}
                >
                  🔔
                </button>
              )}
            </div>
            
            {!taskDone && (
              <p className="mt-4 text-sm font-semibold text-emerald-700 bg-emerald-100/50 p-2 rounded">
                {alarmEnabled ? "✅ Alarm will ring at the scheduled time" : "⚠️ Alarm is disabled"}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Status Messages */}
      {statusText && (
        <div className={`animate-slideInUp alert rounded-xl border-2 font-semibold text-base ${
          statusType === "success" ? "alert-success bg-gradient-to-r from-emerald-100 to-teal-100 border-emerald-500 text-emerald-900" :
          statusType === "error" ? "alert-error bg-gradient-to-r from-red-100 to-pink-100 border-red-500 text-red-900" :
          "alert-info bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-500 text-blue-900"
        }`}>
          {statusText}
        </div>
      )}
    </div>
  );
}

export default AddTaskPage;
