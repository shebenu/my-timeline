import { useState, useRef, useEffect } from "react";

const CATEGORIES = [
  { id: "work",    label: "Work",     color: "#FF6B6B", bg: "#FFF0F0", icon: "💼" },
  { id: "health",  label: "Health",   color: "#4ECDC4", bg: "#F0FFFE", icon: "🏃" },
  { id: "meals",   label: "Meals",    color: "#FFD93D", bg: "#FFFCF0", icon: "🍽️" },
  { id: "learn",   label: "Learning", color: "#A78BFA", bg: "#F5F0FF", icon: "📚" },
  { id: "social",  label: "Social",   color: "#FF9F43", bg: "#FFF5E0", icon: "👥" },
  { id: "rest",    label: "Rest",     color: "#6BCB77", bg: "#F0FFF3", icon: "😴" },
  { id: "other",   label: "Other",    color: "#74B9FF", bg: "#F0F8FF", icon: "✨" },
];

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i % 12 === 0 ? 12 : i % 12;
  return { label: `${h}:00 ${i < 12 ? "AM" : "PM"}`, value: i };
});

const initialActivities = [
  { id: 1, title: "Morning Run", category: "health", hour: 6, duration: 1, done: false, note: "" },
  { id: 2, title: "Breakfast", category: "meals", hour: 7, duration: 1, done: false, note: "" },
  { id: 3, title: "Team Standup", category: "work", hour: 9, duration: 1, done: false, note: "" },
  { id: 4, title: "Deep Work Block", category: "work", hour: 10, duration: 2, done: false, note: "" },
  { id: 5, title: "Lunch", category: "meals", hour: 12, duration: 1, done: false, note: "" },
];

let nextId = 10;

function loadActivities() {
  try {
    const saved = localStorage.getItem("timeline-activities");
    if (saved) {
      const parsed = JSON.parse(saved);
      nextId = Math.max(...parsed.map(a => a.id), nextId) + 1;
      return parsed;
    }
  } catch(e) {}
  return initialActivities;
}

export default function App() {
  const [activities, setActivities] = useState(loadActivities);

  useEffect(() => {
    localStorage.setItem("timeline-activities", JSON.stringify(activities));
  }, [activities]);
  const [showModal, setShowModal] = useState(false);
  const [editActivity, setEditActivity] = useState(null);
  const [form, setForm] = useState({ title: "", category: "work", hour: 9, duration: 1, note: "" });
  const [today] = useState(() => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }));
  const [filter, setFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const timelineRef = useRef(null);

  const currentHour = new Date().getHours();

  useEffect(() => {
    if (timelineRef.current) {
      const el = timelineRef.current.querySelector(`[data-hour="${currentHour}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const openAdd = (hour = currentHour) => {
    setEditActivity(null);
    setForm({ title: "", category: "work", hour, duration: 1, note: "" });
    setShowModal(true);
  };

  const openEdit = (act) => {
    setEditActivity(act);
    setForm({ title: act.title, category: act.category, hour: act.hour, duration: act.duration, note: act.note });
    setShowModal(true);
  };

  const saveActivity = () => {
    if (!form.title.trim()) return;
    if (editActivity) {
      setActivities(prev => prev.map(a => a.id === editActivity.id ? { ...a, ...form } : a));
    } else {
      setActivities(prev => [...prev, { id: nextId++, ...form, done: false }]);
    }
    setShowModal(false);
  };

  const toggleDone = (id) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, done: !a.done } : a));
  };

  const deleteActivity = (id) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    setConfirmDelete(null);
  };

  const filteredActivities = (hour) => activities
    .filter(a => a.hour === hour)
    .filter(a => filter === "all" || a.category === filter);

  const totalDone = activities.filter(a => a.done).length;
  const totalAll = activities.length;
  const progress = totalAll ? Math.round((totalDone / totalAll) * 100) : 0;

  const cat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[6];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #fdf6ff 0%, #f0f8ff 50%, #f0fff8 100%)",
      fontFamily: "'Nunito', 'Comic Sans MS', cursive, sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fraunces:ital,wght@0,700;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d0b4f8; border-radius: 99px; }
        .activity-card { transition: all 0.2s ease; }
        .activity-card:hover { transform: translateX(4px); }
        .done-card { opacity: 0.55; }
        .hour-row:hover .add-btn { opacity: 1 !important; }
        .category-pill { transition: all 0.15s; cursor: pointer; }
        .category-pill:hover { transform: scale(1.06); }
        .btn-bounce:hover { transform: scale(1.05); }
        .btn-bounce:active { transform: scale(0.96); }
        .modal-backdrop { animation: fadeIn 0.15s ease; }
        .modal-box { animation: slideUp 0.2s ease; }
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { transform: translateY(30px); opacity:0 } to { transform: translateY(0); opacity:1 } }
        .timeline-dot { transition: all 0.2s; }
        .progress-fill { transition: width 0.5s ease; }
        .check-anim { transition: all 0.2s; }
        .check-anim:hover { transform: scale(1.15); }
        input, select, textarea { font-family: inherit; }
      `}</style>

      {/* Header */}
      <div style={{
        background: "white",
        borderBottom: "3px solid #f0e6ff",
        padding: "20px 24px 16px",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 4px 20px rgba(167,139,250,0.1)"
      }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#A78BFA", letterSpacing: 2, textTransform: "uppercase", marginBottom: 2 }}>
                📅 Daily Timeline
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#2d1b69", fontFamily: "'Fraunces', serif" }}>
                {today}
              </div>
            </div>
            <button
              className="btn-bounce"
              onClick={() => openAdd()}
              style={{
                background: "linear-gradient(135deg, #A78BFA, #7C3AED)",
                color: "white", border: "none", borderRadius: 16,
                padding: "10px 20px", fontWeight: 800, fontSize: 14,
                cursor: "pointer", boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
                fontFamily: "inherit",
              }}
            >
              + Add Activity
            </button>
          </div>

          {/* Progress */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, height: 8, background: "#f0e6ff", borderRadius: 99, overflow: "hidden" }}>
              <div className="progress-fill" style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, #A78BFA, #4ECDC4)", borderRadius: 99 }} />
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#7C3AED", whiteSpace: "nowrap" }}>
              {totalDone}/{totalAll} done
            </div>
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "14px 24px 0" }}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          <button
            className="category-pill"
            onClick={() => setFilter("all")}
            style={{
              border: "2px solid", borderRadius: 99, padding: "5px 14px",
              fontSize: 12, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap",
              fontFamily: "inherit",
              borderColor: filter === "all" ? "#7C3AED" : "#e2d4f8",
              background: filter === "all" ? "#7C3AED" : "white",
              color: filter === "all" ? "white" : "#7C3AED",
            }}
          >
            All ✦
          </button>
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              className="category-pill"
              onClick={() => setFilter(filter === c.id ? "all" : c.id)}
              style={{
                border: "2px solid", borderRadius: 99, padding: "5px 14px",
                fontSize: 12, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap",
                fontFamily: "inherit",
                borderColor: filter === c.id ? c.color : "#eee",
                background: filter === c.id ? c.color : "white",
                color: filter === c.id ? "white" : c.color,
              }}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} style={{ maxWidth: 720, margin: "0 auto", padding: "16px 24px 80px" }}>
        {HOURS.map(({ label, value: hour }) => {
          const acts = filteredActivities(hour);
          const isCurrent = hour === currentHour;
          return (
            <div key={hour} data-hour={hour} className="hour-row"
              style={{ display: "flex", gap: 12, marginBottom: acts.length ? 6 : 0, minHeight: 44, alignItems: "flex-start", position: "relative" }}>
              {/* Hour label */}
              <div style={{
                width: 68, flexShrink: 0, paddingTop: 10,
                textAlign: "right",
                fontSize: 11, fontWeight: isCurrent ? 900 : 600,
                color: isCurrent ? "#7C3AED" : "#b0a0cc",
                letterSpacing: 0.2,
              }}>
                {label}
              </div>

              {/* Timeline spine */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, paddingTop: 6 }}>
                <div className="timeline-dot" style={{
                  width: isCurrent ? 14 : 10, height: isCurrent ? 14 : 10,
                  borderRadius: "50%",
                  background: isCurrent ? "#7C3AED" : (acts.length ? "#c4a8fb" : "#e8dcff"),
                  border: isCurrent ? "3px solid #ede4ff" : "2px solid #ede4ff",
                  flexShrink: 0,
                  boxShadow: isCurrent ? "0 0 0 4px rgba(124,58,237,0.15)" : "none",
                  zIndex: 1,
                }} />
                <div style={{ width: 2, flex: 1, background: "linear-gradient(#e8dcff, #e8dcff)", minHeight: 20, marginTop: 2 }} />
              </div>

              {/* Activities + add btn */}
              <div style={{ flex: 1, paddingTop: 2, paddingBottom: 8 }}>
                {acts.map(act => {
                  const c = cat(act.category);
                  return (
                    <div key={act.id}
                      className={`activity-card${act.done ? " done-card" : ""}`}
                      style={{
                        background: act.done ? "#f8f6ff" : c.bg,
                        border: `2px solid ${act.done ? "#e8e0f8" : c.color}30`,
                        borderLeft: `4px solid ${act.done ? "#c4b8e8" : c.color}`,
                        borderRadius: 14, padding: "10px 14px",
                        marginBottom: 6, display: "flex", alignItems: "center", gap: 10,
                        cursor: "default",
                      }}>
                      <button
                        className="check-anim"
                        onClick={() => toggleDone(act.id)}
                        style={{
                          width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                          border: `2.5px solid ${act.done ? c.color : "#d0c0f0"}`,
                          background: act.done ? c.color : "white",
                          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 13,
                        }}>
                        {act.done ? "✓" : ""}
                      </button>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontWeight: 800, fontSize: 14,
                          color: act.done ? "#9985c0" : "#2d1b69",
                          textDecoration: act.done ? "line-through" : "none",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>
                          {c.icon} {act.title}
                        </div>
                        <div style={{ display: "flex", gap: 6, marginTop: 3, alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{
                            fontSize: 10, fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase",
                            color: c.color, background: `${c.color}18`, borderRadius: 99, padding: "1px 8px",
                          }}>{c.label}</span>
                          {act.duration > 0 && (
                            <span style={{ fontSize: 10, color: "#b0a0cc", fontWeight: 700 }}>
                              ⏱ {act.duration}h
                            </span>
                          )}
                          {act.note && (
                            <span style={{ fontSize: 10, color: "#b0a0cc", fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 140 }}>
                              "{act.note}"
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                        <button onClick={() => openEdit(act)} style={{ background: "#f0e8ff", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer", fontSize: 13 }}>✏️</button>
                        <button onClick={() => setConfirmDelete(act.id)} style={{ background: "#fff0f0", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer", fontSize: 13 }}>🗑️</button>
                      </div>
                    </div>
                  );
                })}
                <button
                  className="add-btn"
                  onClick={() => openAdd(hour)}
                  style={{
                    opacity: 0, background: "transparent", border: "1.5px dashed #d0c0f0",
                    borderRadius: 10, padding: "5px 14px",
                    fontSize: 11, color: "#b0a0cc", fontWeight: 700, cursor: "pointer",
                    display: "block", width: "100%", fontFamily: "inherit",
                    transition: "opacity 0.2s",
                  }}>
                  + Add here
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop"
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(45,27,105,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20, zIndex: 200, backdropFilter: "blur(4px)",
          }}>
          <div className="modal-box"
            onClick={e => e.stopPropagation()}
            style={{
              background: "white", borderRadius: 24, padding: 28,
              width: "100%", maxWidth: 420,
              boxShadow: "0 20px 60px rgba(124,58,237,0.25)",
              border: "2px solid #f0e6ff",
            }}>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#2d1b69", marginBottom: 20, fontFamily: "'Fraunces', serif" }}>
              {editActivity ? "✏️ Edit Activity" : "✨ New Activity"}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>Title</label>
                <input
                  autoFocus
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && saveActivity()}
                  placeholder="What are you doing?"
                  style={{
                    width: "100%", border: "2px solid #e8dcff", borderRadius: 12,
                    padding: "10px 14px", fontSize: 14, fontWeight: 700,
                    outline: "none", color: "#2d1b69",
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>Category</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {CATEGORIES.map(c => (
                    <button key={c.id} onClick={() => setForm(f => ({ ...f, category: c.id }))}
                      style={{
                        border: "2px solid", borderRadius: 99, padding: "5px 12px",
                        fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit",
                        borderColor: form.category === c.id ? c.color : "#eee",
                        background: form.category === c.id ? c.color : "white",
                        color: form.category === c.id ? "white" : c.color,
                        transition: "all 0.15s",
                      }}>
                      {c.icon} {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>Start Hour</label>
                  <select
                    value={form.hour}
                    onChange={e => setForm(f => ({ ...f, hour: +e.target.value }))}
                    style={{
                      width: "100%", border: "2px solid #e8dcff", borderRadius: 12,
                      padding: "10px 12px", fontSize: 13, fontWeight: 700, color: "#2d1b69",
                      background: "white", outline: "none",
                    }}>
                    {HOURS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>Duration (hrs)</label>
                  <select
                    value={form.duration}
                    onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}
                    style={{
                      width: "100%", border: "2px solid #e8dcff", borderRadius: 12,
                      padding: "10px 12px", fontSize: 13, fontWeight: 700, color: "#2d1b69",
                      background: "white", outline: "none",
                    }}>
                    {[0.5, 1, 1.5, 2, 3, 4].map(d => <option key={d} value={d}>{d}h</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>Note (optional)</label>
                <textarea
                  value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  rows={2}
                  placeholder="Any notes..."
                  style={{
                    width: "100%", border: "2px solid #e8dcff", borderRadius: 12,
                    padding: "10px 14px", fontSize: 13, resize: "none",
                    outline: "none", color: "#2d1b69", fontWeight: 600,
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button
                className="btn-bounce"
                onClick={() => setShowModal(false)}
                style={{
                  flex: 1, border: "2px solid #e8dcff", background: "white", borderRadius: 14,
                  padding: "12px", fontWeight: 800, fontSize: 14, color: "#9985c0", cursor: "pointer",
                  fontFamily: "inherit",
                }}>
                Cancel
              </button>
              <button
                className="btn-bounce"
                onClick={saveActivity}
                style={{
                  flex: 2,
                  background: form.title.trim() ? "linear-gradient(135deg, #A78BFA, #7C3AED)" : "#e8dcff",
                  color: form.title.trim() ? "white" : "#c4a8fb",
                  border: "none", borderRadius: 14,
                  padding: "12px", fontWeight: 900, fontSize: 14, cursor: form.title.trim() ? "pointer" : "default",
                  boxShadow: form.title.trim() ? "0 4px 14px rgba(124,58,237,0.35)" : "none",
                  fontFamily: "inherit", transition: "all 0.2s",
                }}>
                {editActivity ? "Save Changes" : "Add Activity"} ✦
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <div className="modal-backdrop"
          onClick={() => setConfirmDelete(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(45,27,105,0.25)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 300, backdropFilter: "blur(4px)" }}>
          <div className="modal-box"
            onClick={e => e.stopPropagation()}
            style={{ background: "white", borderRadius: 24, padding: 28, width: "100%", maxWidth: 340, textAlign: "center", boxShadow: "0 20px 60px rgba(124,58,237,0.25)", border: "2px solid #ffe0e0" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 17, fontWeight: 900, color: "#2d1b69", marginBottom: 8 }}>Delete this activity?</div>
            <div style={{ fontSize: 13, color: "#9985c0", marginBottom: 24 }}>This can't be undone.</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-bounce" onClick={() => setConfirmDelete(null)}
                style={{ flex: 1, border: "2px solid #e8dcff", background: "white", borderRadius: 14, padding: "12px", fontWeight: 800, fontSize: 14, color: "#9985c0", cursor: "pointer", fontFamily: "inherit" }}>
                Cancel
              </button>
              <button className="btn-bounce" onClick={() => deleteActivity(confirmDelete)}
                style={{ flex: 1, background: "linear-gradient(135deg, #ff8a8a, #FF6B6B)", border: "none", borderRadius: 14, padding: "12px", fontWeight: 900, fontSize: 14, color: "white", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(255,107,107,0.35)" }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
