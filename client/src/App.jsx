import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { getHabits, createHabit, deleteHabit, logToday } from "./api";
import Auth from "./Auth";
import Heatmap3D from "./Heatmap3D";
import "./App.css";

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
  if (loading) return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading...</p>;

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Habit Tracker</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
      
      <form onSubmit={handleAddHabit} className="add-form">
        <input type="text" placeholder="Add a new habit..." value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <ul className="habit-list">
        <AnimatePresence>
          {habits.map((habit) => {
            const done = isDoneToday(habit.logs);
            return (
              <motion.li key={habit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="habit-item">
                <span>{habit.name}</span>
                <div className="actions">
                  <button onClick={() => handleCheckIn(habit.id)} className={done ? "done" : ""} disabled={done}>
                    {done ? "Done ✓" : "Check In"}
                  </button>
                  <button onClick={() => handleDelete(habit.id)} className="delete">✕</button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {habits.length > 0 && (
        <div style={{ marginTop: "40px" }}>
          <h3 style={{ textAlign: "center", color: "#666" }}>Your 28-Day Streak Wall</h3>
          <Heatmap3D logs={habits[0].logs || []} />
        </div>
      )}
    </div>
  );
}

export default App;