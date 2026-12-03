import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { getHabits, createHabit, deleteHabit, logToday } from "./api";
import Auth from "./Auth";
import Heatmap3D from "./Heatmap3D";
import "./App.css";

// Helper to pick a random emoji for a new habit
const getEmoji = (name) => {
  const n = name.toLowerCase();
  if (n.includes("read") || n.includes("book")) return "📚";
  if (n.includes("water") || n.includes("drink")) return "💧";
  if (n.includes("gym") || n.includes("workout") || n.includes("run")) return "🏋️";
  if (n.includes("code") || n.includes("program")) return "💻";
  if (n.includes("sleep") || n.includes("rest")) return "🛌";
  if (n.includes("meditate") || n.includes("mind")) return "🧘";
  if (n.includes("eat") || n.includes("food") || n.includes("diet")) return "🥗";
  return "🎯"; // Default icon
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [habits, setHabits] = useState([]);
  const [newHabitName, setNewHabitName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (token) fetchHabits(); }, [token]);

  const fetchHabits = async () => {
    try {
      const res = await getHabits();
      setHabits(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    } finally { setLoading(false); }
  };

  const handleLogin = () => { setToken(localStorage.getItem("token")); setLoading(true); };
  const handleLogout = () => { localStorage.removeItem("token"); setToken(null); setHabits([]); };

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const res = await createHabit(newHabitName);
    setHabits([res.data, ...habits]);
    setNewHabitName("");
  };

  const handleDelete = async (id) => {
    await deleteHabit(id);
    setHabits(habits.filter((h) => h.id !== id));
  };

  const handleCheckIn = async (id) => {
    try { await logToday(id); fetchHabits(); } 
    catch (err) { if (err.response?.status === 409) alert("Already checked in today!"); }
  };

  const isDoneToday = (logs) => {
    if (!logs || logs.length === 0) return false;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return logs.some(log => {
      const logDate = new Date(log.date); logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    });
  };

  if (!token) return <Auth onLogin={handleLogin} />;
  if (loading) return <div className="container"><p>Loading your habits...</p></div>;

  return (
    <div className="container">
      <div className="header">
        <h1>My Habits</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
      
      <form onSubmit={handleAddHabit} className="add-form">
        <input 
          type="text" 
          placeholder="What do you want to achieve?" 
          value={newHabitName} 
          onChange={(e) => setNewHabitName(e.target.value)} 
        />
        <button type="submit">Add</button>
      </form>

      <ul className="habit-list">
        <AnimatePresence>
          {habits.map((habit) => {
            const done = isDoneToday(habit.logs);
            return (
              <motion.li 
                key={habit.id} 
                initial={{ opacity: 0, y: 15 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, scale: 0.95 }} 
                className="habit-item"
              >
                <span className="habit-name">
                  <span>{getEmoji(habit.name)}</span> {habit.name}
                </span>
                <div className="actions">
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleCheckIn(habit.id)} 
                    className={done ? "done" : ""} 
                    disabled={done}
                  >
                    {done ? "Completed" : "Check In"}
                  </motion.button>
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(habit.id)} 
                    className="delete"
                  >
                    ✕
                  </motion.button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {habits.length > 0 && (
        <div style={{ marginTop: "60px" }}>
          <h3 style={{ color: "#94a3b8", fontWeight: "500", marginBottom: "20px" }}>
            Your 28-Day Activity Wall
          </h3>
          <div style={{ borderRadius: "24px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
            <Heatmap3D logs={habits[0].logs || []} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;