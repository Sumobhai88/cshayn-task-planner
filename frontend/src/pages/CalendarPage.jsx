import { useEffect, useMemo, useRef, useState } from "react";
import { createTask, deleteTask, getAllTasks, updateTask } from "../services";

function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedTime, setEditedTime] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const [pendingDeleteTask, setPendingDeleteTask] = useState(null);
  const [undoTask, setUndoTask] = useState(null);
  const undoTimerRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getAllTasks();
        setTasks(data);
      } catch (error) {
        console.error(error);
      }
    }

    load();
  }, []);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const calendarCells = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [monthDate]);

  function monthLabel() {
    return monthDate.toLocaleString("en-US", { month: "long", year: "numeric" });
  }

  function toDateKey(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function humanDateLabel(dateObj) {
    return dateObj.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function tasksForDate(dateObj) {
    const dateString = toDateKey(dateObj);
    return sortedByDateTime(tasks.filter((task) => task.date === dateString));
  }

  function isToday(dateObj) {
    const today = new Date();
    return dateObj.getDate() === today.getDate() && 
           dateObj.getMonth() === today.getMonth() && 
           dateObj.getFullYear() === today.getFullYear();
  }

  function sortedByDateTime(items) {
    return [...items].sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return (a.time || "").localeCompare(b.time || "");
    });
  }

  function makeCreatePayloadFromTask(task) {
    return {
      user: task.user || 1,
      title: task.title,
      date: task.date,
      time: task.time,
      priority: task.priority || "medium",
      notes: task.notes || "",
      status: task.status || "pending",
      reminder_minutes: 0,
    };
  }

  async function confirmDeleteTask() {
    if (!pendingDeleteTask) {
      return;
    }

    const taskToDelete = pendingDeleteTask;
    setPendingDeleteTask(null);

    try {
      await deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((item) => item.id !== taskToDelete.id));

      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }

      setUndoTask(taskToDelete);
      setActionStatus("Task deleted. Undo within 8 seconds.");

      undoTimerRef.current = setTimeout(() => {
        setUndoTask(null);
      }, 8000);
    } catch (error) {
      console.error(error);
      setActionStatus("Task delete failed.");
    }
  }

  async function handleUndoDelete() {
    if (!undoTask) {
      return;
    }

    try {
      const response = await createTask(makeCreatePayloadFromTask(undoTask));
      const restoredTask = response?.task || response;
      setTasks((prev) => sortedByDateTime([...prev, restoredTask]));
      setUndoTask(null);
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
      setActionStatus("Task restored.");
    } catch (error) {
      console.error(error);
      setActionStatus("Undo failed.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="animate-slideInRight">
        <h1 className="font-heading text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
          📅 Calendar View
        </h1>
        <p className="text-slate-600 mt-2">View all pending tasks in a monthly calendar</p>
      </header>

      {/* Month Navigation */}
      <div className="animate-slideInUp flex flex-col sm:flex-row items-center justify-between rounded-2xl bg-gradient-to-r from-indigo-100 to-blue-100 p-4 sm:p-6 border-2 border-indigo-200 shadow-lg gap-3 sm:gap-0">
        <button 
          className="btn btn-primary btn-sm sm:btn-md rounded-xl font-bold shadow-lg hover:shadow-xl"
          onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))}
        >
          ← Previous
        </button>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-indigo-900 text-center">
          {monthLabel()}
        </h2>
        <button 
          className="btn btn-primary btn-sm sm:btn-md rounded-xl font-bold shadow-lg hover:shadow-xl"
          onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))}
        >
          Next →
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center font-bold text-indigo-900 animate-slideInUp">
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Sun</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Mon</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Tue</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Wed</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Thu</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Fri</div>
        <div className="py-1 sm:py-2 px-1 rounded-lg bg-indigo-100 text-xs sm:text-sm">Sat</div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 animate-slideInUp">
        {calendarCells.map((cell, index) => (
          <div 
            key={`${cell ? cell.toISOString() : "empty"}-${index}`} 
            className={`min-h-20 sm:min-h-32 rounded-lg sm:rounded-xl border-2 p-2 sm:p-3 transition-all duration-300 hover:shadow-lg transform hover:scale-105 cursor-pointer text-xs sm:text-sm ${
              !cell 
                ? "bg-slate-50 border-slate-200"
                : isToday(cell)
                ? "bg-gradient-to-br from-cyan-100 to-blue-100 border-blue-400 ring-2 ring-blue-300"
                      : toDateKey(cell) === toDateKey(selectedDate)
                      ? "bg-gradient-to-br from-indigo-100 to-violet-100 border-indigo-400 ring-2 ring-indigo-300"
                      : "bg-white border-slate-300 hover:border-indigo-300"
            }`}
                  onClick={() => cell && setSelectedDate(cell)}
          >
            {cell && (
              <>
                <div className="flex items-start justify-between gap-1">
                  <span className={`font-bold text-base sm:text-lg ${
                    isToday(cell) ? "text-blue-900" : "text-slate-800"
                  }`}>
                    {cell.getDate()}
                  </span>
                        <div className="flex gap-0.5 flex-col sm:flex-row">
                          {toDateKey(cell) === toDateKey(selectedDate) && (
                            <span className="badge badge-xs sm:badge-sm badge-primary">Sel</span>
                          )}
                          {isToday(cell) && (
                            <span className="badge badge-xs sm:badge-sm badge-info hidden sm:inline">Today</span>
                          )}
                        </div>
                </div>
                
                <div className="mt-1 space-y-0.5">
                  {tasksForDate(cell).length === 0 ? (
                    <p className="text-slate-400 italic text-center py-0.5 hidden sm:block">No tasks</p>
                  ) : (
                    tasksForDate(cell)
                      .slice(0, 2)
                      .map((task) => (
                        <div 
                          key={task.id} 
                          className={`truncate rounded px-1.5 py-0.5 font-semibold text-xs ${
                            task.priority?.toLowerCase() === "high" 
                              ? "bg-gradient-to-r from-red-200 to-pink-200 text-red-800"
                              : task.priority?.toLowerCase() === "medium"
                              ? "bg-gradient-to-r from-amber-200 to-orange-200 text-amber-800"
                              : "bg-gradient-to-r from-blue-200 to-cyan-200 text-blue-800"
                          }`}
                          title={task.title}
                        >
                          {task.title}
                        </div>
                      ))
                  )}
                  {tasksForDate(cell).length > 2 && (
                    <p className="text-slate-500 font-semibold px-1 text-xs">
                      +{tasksForDate(cell).length - 2}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Selected Date Task Manager */}
      <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 border-2 border-indigo-200 p-4 sm:p-6 shadow-lg">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-indigo-900">🛠 Manage Tasks</h2>
            <p className="text-xs sm:text-sm text-indigo-700 mt-1 truncate">
              <span className="hidden sm:inline">Selected: </span><span className="font-semibold">{humanDateLabel(selectedDate)}</span>
            </p>
          </div>
          <span className="badge badge-outline border-indigo-300 text-indigo-700 badge-sm sm:badge-md">
            {tasksForDate(selectedDate).length} task(s)
          </span>
        </div>

        <div className="space-y-3">
          {tasksForDate(selectedDate).length === 0 && (
            <div className="rounded-xl border border-dashed border-indigo-300 bg-white/70 p-4 text-sm text-slate-500">
              No tasks for this date.
            </div>
          )}

          {tasksForDate(selectedDate).map((task) => (
            <div key={task.id} className="rounded-xl border border-indigo-200 bg-white/80 p-3 sm:p-4">
              <div className="flex flex-col gap-2 sm:gap-3">
                <div className="flex-1 min-w-0">
                  {editingTaskId === task.id ? (
                    <div className="space-y-2 flex-1">
                      <input
                        className="input input-bordered w-full input-sm sm:input-md"
                        placeholder="Task name"
                        value={editedTitle}
                        onChange={(event) => setEditedTitle(event.target.value)}
                      />
                      <input
                        type="time"
                        className="input input-bordered w-full input-sm sm:input-md"
                        value={editedTime}
                        onChange={(event) => setEditedTime(event.target.value)}
                      />
                    </div>
                  ) : (
                    <p className="font-semibold text-slate-800 truncate">{task.title}</p>
                  )}

                  <div className="mt-1 sm:mt-2 flex flex-wrap items-center gap-1 sm:gap-2 text-xs">
                    <span className="badge badge-outline badge-sm">{task.time}</span>
                    <span className={`badge badge-sm ${task.status === "done" ? "badge-success" : "badge-warning"}`}>
                      {task.status}
                    </span>
                    <span className="badge badge-info badge-sm">{task.priority}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto sm:flex-nowrap">
                  {editingTaskId === task.id ? (
                    <>
                      <button
                        className="btn btn-sm btn-primary flex-1 sm:flex-initial"
                        type="button"
                        onClick={async () => {
                          if (!editedTitle.trim()) {
                            setActionStatus("Task name cannot be empty.");
                            return;
                          }
                          try {
                            const updated = await updateTask(task.id, { title: editedTitle.trim(), time: editedTime });
                            setTasks((prev) => prev.map((item) => (item.id === task.id ? { ...item, ...updated } : item)));
                            setEditingTaskId(null);
                            setEditedTitle("");
                            setEditedTime("");
                            setActionStatus("Task updated.");
                          } catch (error) {
                            console.error(error);
                            setActionStatus("Task update failed.");
                          }
                        }}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-sm flex-1 sm:flex-initial"
                        type="button"
                        onClick={() => {
                          setEditingTaskId(null);
                          setEditedTitle("");
                          setEditedTime("");
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn btn-sm btn-secondary flex-1 sm:flex-initial"
                      type="button"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setEditedTitle(task.title || "");
                        setEditedTime(task.time || "");
                      }}
                    >
                      Edit
                    </button>
                  )}

                  <button
                    className="btn btn-sm btn-error text-white flex-1 sm:flex-initial"
                    type="button"
                    onClick={() => setPendingDeleteTask(task)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {actionStatus && <p className="mt-3 text-sm font-semibold text-indigo-700">{actionStatus}</p>}
      </section>

      {/* Task Count Summary */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-3 animate-slideInUp">
        <div className="rounded-2xl bg-gradient-to-br from-red-100 to-pink-100 border-2 border-red-300 p-3 sm:p-4">
          <p className="text-2xl sm:text-4xl font-bold text-red-600">{tasks.filter(t => t.priority?.toLowerCase() === "high" && t.status !== "done").length}</p>
          <p className="text-xs sm:text-sm text-red-700 font-semibold mt-1">🔴 High</p>
        </div>
        
        <div className="rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-300 p-3 sm:p-4">
          <p className="text-2xl sm:text-4xl font-bold text-amber-600">{tasks.filter(t => t.priority?.toLowerCase() === "medium" && t.status !== "done").length}</p>
          <p className="text-xs sm:text-sm text-amber-700 font-semibold mt-1">🟡 Medium</p>
        </div>
        
        <div className="rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 border-2 border-blue-300 p-3 sm:p-4">
          <p className="text-2xl sm:text-4xl font-bold text-blue-600">{tasks.filter(t => t.priority?.toLowerCase() === "low" && t.status !== "done").length}</p>
          <p className="text-xs sm:text-sm text-blue-700 font-semibold mt-1">🟢 Low</p>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {pendingDeleteTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-4 sm:p-5 shadow-2xl">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-red-700">Are you sure?</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              This task will be permanently deleted:
              <span className="ml-1 block sm:inline font-semibold text-slate-800 truncate">{pendingDeleteTask.title}</span>
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn btn-sm" type="button" onClick={() => setPendingDeleteTask(null)}>
                Cancel
              </button>
              <button className="btn btn-sm btn-error text-white" type="button" onClick={confirmDeleteTask}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Undo Snackbar */}
      {undoTask && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-amber-300 bg-amber-50 p-3 shadow-xl">
          <div className="flex items-center gap-3">
            <p className="text-sm font-semibold text-amber-800">Task deleted.</p>
            <button className="btn btn-xs btn-primary" type="button" onClick={handleUndoDelete}>
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarPage;
