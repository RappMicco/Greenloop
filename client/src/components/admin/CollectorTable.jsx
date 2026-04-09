import "./CollectorTable.css";

const CollectorTable = ({ collectors, loading, onToggleStatusClick, onUpdateClick }) => {
  if (loading) {
    return (
      <div className="clt-wrap">
        <div className="clt-state">Loading collectors...</div>
      </div>
    );
  }

  if (!collectors || collectors.length === 0) {
    return (
      <div className="clt-wrap">
        <div className="clt-state">No collectors found.</div>
      </div>
    );
  }

  return (
    <div className="clt-wrap">
      <div className="clt-scroll">
        <table className="clt-table">
          <thead>
            <tr>
              <th>Collector</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Assigned Truck</th>
              <th className="clt-th-center">Requests</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {collectors.map((collector) => {
              const firstName = collector.user?.firstName || "";
              const lastName  = collector.user?.lastName  || "";
              const fullName  = [firstName, lastName].filter(Boolean).join(" ") || "N/A";
              const initials  = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "?";
              const email     = collector.user?.email || "—";
              const phone     = collector.user?.phone || "—";
              const isActive  = collector.isActive;
              const truckLabel = collector.assignedTruck
                ? `${collector.assignedTruck.truckNumber} – ${collector.assignedTruck.plateNumber}`
                : null;
              const reqCount = collector.assignedRequestsCount ?? 0;

              return (
                <tr key={collector._id}>
                  <td>
                    <div className="clt-collector-cell">
                      <div className="clt-initials">{initials}</div>
                      <span className="clt-name">{fullName}</span>
                    </div>
                  </td>
                  <td>{email}</td>
                  <td>{phone}</td>
                  <td>
                    <div className="clt-status-cell">
                      <button
                        type="button"
                        className={`clt-toggle${isActive ? " on" : ""}`}
                        onClick={() => onToggleStatusClick(collector)}
                        title={isActive ? "Deactivate collector" : "Activate collector"}
                      >
                        <span className="clt-toggle-thumb" />
                      </button>
                      <span className={`clt-status-badge ${isActive ? "active" : "inactive"}`}>
                        <span className="clt-status-dot" />
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </td>
                  <td>
                    {truckLabel
                      ? <span className="clt-truck">{truckLabel}</span>
                      : <span className="clt-muted">Unassigned</span>
                    }
                  </td>
                  <td className="clt-td-center">
                    <span className="clt-req-count">{reqCount}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="clt-btn-manage"
                      onClick={() => onUpdateClick(collector)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CollectorTable;
