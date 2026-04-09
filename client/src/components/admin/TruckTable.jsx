import "./TruckTable.css";

const formatStatus = (status) => {
  if (status === "in_use") return "In Use";
  if (status === "maintenance") return "Maintenance";
  if (status === "available") return "Available";
  return status;
};

const TruckTable = ({ trucks, loading, onUpdateStatusClick }) => {
  if (loading) {
    return (
      <div className="tkt-wrap">
        <div className="tkt-state">Loading trucks...</div>
      </div>
    );
  }

  if (!trucks || trucks.length === 0) {
    return (
      <div className="tkt-wrap">
        <div className="tkt-state">No trucks found.</div>
      </div>
    );
  }

  return (
    <div className="tkt-wrap">
      <div className="tkt-scroll">
        <table className="tkt-table">
          <thead>
            <tr>
              <th>Truck No.</th>
              <th>Plate Number</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Assigned Collector</th>
              <th className="tkt-th-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {trucks.map((truck) => {
              const collectorName = truck.assignedCollector?.user?.firstName
                ? `${truck.assignedCollector.user.firstName} ${truck.assignedCollector.user.lastName || ""}`.trim()
                : truck.assignedCollector?.firstName
                ? `${truck.assignedCollector.firstName} ${truck.assignedCollector.lastName || ""}`.trim()
                : null;

              return (
                <tr key={truck._id}>
                  <td>
                    <div className="tkt-truck-cell">
                      <div className="tkt-truck-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="3" width="15" height="13" rx="2"/>
                          <path d="M16 8h4l3 5v4h-7V8z"/>
                          <circle cx="5.5" cy="18.5" r="2.5"/>
                          <circle cx="18.5" cy="18.5" r="2.5"/>
                        </svg>
                      </div>
                      <span className="tkt-truck-num">{truck.truckNumber}</span>
                    </div>
                  </td>
                  <td>{truck.plateNumber}</td>
                  <td>{truck.capacity || "—"}</td>
                  <td>
                    <span className={`tkt-status ${truck.status}`}>
                      <span className="tkt-status-dot" />
                      {formatStatus(truck.status)}
                    </span>
                  </td>
                  <td>
                    {collectorName
                      ? collectorName
                      : <span className="tkt-muted">Not assigned</span>
                    }
                  </td>
                  <td className="tkt-td-center">
                    <button
                      className="tkt-btn-manage"
                      onClick={() => onUpdateStatusClick(truck)}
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

export default TruckTable;
