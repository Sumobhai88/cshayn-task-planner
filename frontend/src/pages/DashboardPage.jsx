import { useEffect, useState } from "react";
import TaskColumn from "../components/TaskColumn";
import { getDashboard } from "../services";

function DashboardPage() {
  const [dashboard, setDashboard] = useState({ today: [], tomorrow: [], upcoming: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getDashboard(1);
        setDashboard(data);
      } catch (error) {
        console.error("Dashboard fetch failed", error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
    // Refresh every 10 seconds for real-time updates
    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="loading loading-dots loading-lg text-indigo-600"></div>
          <p className="text-slate-600 font-semibold">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  // Filter pending tasks (not done) for main view
  const filterPending = (tasks) => tasks?.filter(t => t.status !== "done") || [];
  
  // Filter completed tasks
  const filterCompleted = (tasks) => tasks?.filter(t => t.status === "done") || [];
  
  const completedTasks = [
    ...filterCompleted(dashboard.today),
    ...filterCompleted(dashboard.tomorrow),
    ...filterCompleted(dashboard.upcoming),
  ];

  const completedByDate = completedTasks.reduce((acc, task) => {
    const key = task.date || "No Date";
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(task);
    return acc;
  }, {});

  const completedDateKeys = Object.keys(completedByDate).sort((a, b) => {
    if (a === "No Date") return 1;
    if (b === "No Date") return -1;
    return b.localeCompare(a);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="animate-slideInRight">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
              📊 Smart Dashboard
            </h1>
            <p className="text-slate-600 mt-2">Today, tomorrow, and upcoming tasks at a glance</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-indigo-600">{filterPending(dashboard.today).length + filterPending(dashboard.tomorrow).length + filterPending(dashboard.upcoming).length}</p>
            <p className="text-sm text-slate-600">Total pending tasks</p>
          </div>
        </div>
      </header>

      {/* Task Columns */}
      <div className="grid gap-6 lg:grid-cols-3 md:grid-cols-2 animate-slideInUp">
        <div className="transform transition-all hover:scale-105">
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-1 mb-2">
            <p className="text-xs font-bold text-blue-700 px-3 py-1">� Today</p>
          </div>
          <TaskColumn title="" tasks={filterPending(dashboard.today)} dateLabel="today" />
        </div>
        
        <div className="transform transition-all hover:scale-105">
          <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border-l-4 border-orange-500 p-1 mb-2">
            <p className="text-xs font-bold text-orange-700 px-3 py-1">🌅 Tomorrow</p>
          </div>
          <TaskColumn title="" tasks={filterPending(dashboard.tomorrow)} dateLabel="tomorrow" />
        </div>
        
        <div className="transform transition-all hover:scale-105">
          <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border-l-4 border-purple-500 p-1 mb-2">
            <p className="text-xs font-bold text-purple-700 px-3 py-1">🚀 Upcoming</p>
          </div>
          <TaskColumn title="" tasks={filterPending(dashboard.upcoming)} dateLabel="upcoming" />
        </div>
      </div>

      {/* Completed Tasks Section */}
      {completedTasks.length > 0 && (
        <section className="animate-slideInUp rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
              ✅ Completed Tasks ({completedTasks.length})
            </h2>
            <span className="badge badge-success badge-lg">Complete!</span>
          </div>
          <div className="space-y-5">
            {completedDateKeys.map((dateKey) => (
              <div key={dateKey} className="rounded-xl border border-emerald-200 bg-white/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-emerald-800">📅 {dateKey}</h3>
                  <span className="badge badge-outline border-emerald-300 text-emerald-700">
                    {completedByDate[dateKey].length} task(s)
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {completedByDate[dateKey].map((task, idx) => (
                    <div
                      key={task.id}
                      className="animate-slideInUp rounded-xl border-2 border-emerald-200 bg-white/70 p-4 opacity-80 hover:opacity-100 transition-all duration-300 transform hover:scale-102"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">✓</span>
                        <div className="flex-1 min-w-0">
                          <p className="line-through text-slate-500 text-sm font-semibold">{task.title}</p>
                          <p className="text-xs text-slate-400 mt-1">{task.date} at {task.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {filterPending(dashboard.today).length === 0 && filterPending(dashboard.tomorrow).length === 0 && filterPending(dashboard.upcoming).length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center animate-pulse">
          <p className="text-4xl mb-3">🎉</p>
          <p className="font-semibold text-slate-700 text-lg">No pending tasks!</p>
          <p className="text-slate-500 text-sm mt-2">Go to the "Add Task" page to create new tasks</p>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
