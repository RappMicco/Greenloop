import { useState, useEffect } from "react";
import { getResidentLeaderboard, getBarangayLeaderboard, getMyRank } from "../../api/residentApi";
import "./Leaderboard.css";

const medalColor = (rank) => {
  if (rank === 1) return "#F2C94C";
  if (rank === 2) return "#b0b8c1";
  if (rank === 3) return "#cd7f32";
  return null;
};

const RankBadge = ({ rank }) => {
  const color = medalColor(rank);
  if (color) {
    return (
      <span className="lb-medal" style={{ background: color }}>
        {rank === 1 ? "1" : rank === 2 ? "2" : "3"}
      </span>
    );
  }
  return <span className="lb-rank-num">#{rank}</span>;
};

const Leaderboard = () => {
  const [tab, setTab] = useState("residents");
  const [residents, setResidents] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getResidentLeaderboard(), getBarangayLeaderboard(), getMyRank()])
      .then(([r, b, me]) => {
        setResidents(r.data || []);
        setBarangays(b.data || []);
        setMyRank(me);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="lb-page">
      {/* Header */}
      <div className="lb-header">
        <div className="lb-header-left">
          <h1 className="lb-title">Leaderboard</h1>
          <p className="lb-sub">Top residents and barangays based on successful collections and on-time payments.</p>
        </div>
        {myRank && (
          <div className="lb-my-card">
            <div className="lb-my-label">Your Rank</div>
            <div className="lb-my-rank">#{myRank.rank}</div>
            <div className="lb-my-pts">{myRank.points} pts</div>
          </div>
        )}
      </div>

      {/* Points legend */}
      <div className="lb-legend">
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
            <div className="lb-empty">No rankings yet. Start collecting!</div>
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
                    <td>
                      <span className="lb-pts-badge">{r.points} pts</span>
                    </td>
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
                    <td>
                      <span className="lb-pts-badge">{b.totalPoints} pts</span>
                    </td>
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

export default Leaderboard;
