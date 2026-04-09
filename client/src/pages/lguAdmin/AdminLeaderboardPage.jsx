import { useState, useEffect } from "react";
import { getResidentLeaderboard, getBarangayLeaderboard } from "../../api/residentApi";
import "../resident/Leaderboard.css";
import "./AdminLeaderboardPage.css";

const medalColor = (rank) => {
  if (rank === 1) return "#F2C94C";
  if (rank === 2) return "#b0b8c1";
  if (rank === 3) return "#cd7f32";
  return null;
};

const RankBadge = ({ rank }) => {
  const color = medalColor(rank);
  if (color) {
    return <span className="lb-medal" style={{ background: color }}>{rank}</span>;
  }
  return <span className="lb-rank-num">#{rank}</span>;
};

const AdminLeaderboardPage = () => {
  const [tab, setTab] = useState("residents");
  const [residents, setResidents] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getResidentLeaderboard(), getBarangayLeaderboard()])
      .then(([r, b]) => {
        setResidents(r.data || []);
        setBarangays(b.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="alb-page">

      {/* Hero */}
      <div className="alb-hero">
        <div className="alb-hero-inner">
          <div className="alb-hero-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>
          <div className="alb-hero-text">
            <p className="alb-kicker">Admin · Community</p>
            <h2 className="alb-title">Leaderboard</h2>
            <p className="alb-sub">Top residents and barangays by points</p>
          </div>
          <div className="alb-hero-chips">
            <div className="alb-chip">
              <span className="alb-chip-label">Residents</span>
              <span className="alb-chip-val">{residents.length}</span>
            </div>
            <div className="alb-chip">
              <span className="alb-chip-label">Barangays</span>
              <span className="alb-chip-val">{barangays.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="lb-legend" style={{ padding: "0 4px" }}>
        <div className="lb-legend-item">
          <span className="lb-legend-dot" style={{ background: "#3FAE6A" }} />
          +10 pts per successful pickup
        </div>
        <div className="lb-legend-item">
          <span className="lb-legend-dot" style={{ background: "#F2C94C" }} />
          +5 pts per on-time payment
        </div>
      </div>

      {/* Tabs */}
      <div className="lb-tabs">
        <button className={`lb-tab ${tab === "residents" ? "lb-tab-active" : ""}`} onClick={() => setTab("residents")}>
          Households
        </button>
        <button className={`lb-tab ${tab === "barangay" ? "lb-tab-active" : ""}`} onClick={() => setTab("barangay")}>
          Barangay
        </button>
      </div>

      {loading ? (
        <div className="lb-loading">Loading rankings...</div>
      ) : tab === "residents" ? (
        <div className="lb-card">
          {residents.length === 0 ? (
            <div className="lb-empty">No rankings yet.</div>
          ) : (
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Resident</th>
                  <th>Barangay</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {residents.map((r) => (
                  <tr key={r.rank} className={r.rank <= 3 ? "lb-top3" : ""}>
                    <td><RankBadge rank={r.rank} /></td>
                    <td className="lb-name">{r.name}</td>
                    <td className="lb-muted">{r.barangay}</td>
                    <td><span className="lb-pts-badge">{r.points} pts</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="lb-card">
          {barangays.length === 0 ? (
            <div className="lb-empty">No barangay data yet.</div>
          ) : (
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Barangay</th>
                  <th>Households</th>
                  <th>Total Points</th>
                </tr>
              </thead>
              <tbody>
                {barangays.map((b) => (
                  <tr key={b.rank} className={b.rank <= 3 ? "lb-top3" : ""}>
                    <td><RankBadge rank={b.rank} /></td>
                    <td className="lb-name">{b.barangay}</td>
                    <td className="lb-muted">{b.households}</td>
                    <td><span className="lb-pts-badge">{b.totalPoints} pts</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminLeaderboardPage;
