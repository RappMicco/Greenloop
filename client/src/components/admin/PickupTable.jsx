import "./PickupTable.css";

const statusClass = (status) => status?.replace("_", "") || "pending";

const PickupTable = ({ pickups, loading, onViewClick, onAssignClick }) => {
  if (loading) {
    return (
      <div className="pt-wrap">
        <div className="pt-empty">
          <div className="pt-empty-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          Loading pickup requests...
        </div>
      </div>
    );
  }

  if (!pickups || pickups.length === 0) {
    return (
      <div className="pt-wrap">
        <div className="pt-empty">
          <div className="pt-empty-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
          </div>
          No pickup requests found.
        </div>
      </div>
    );
  }

  return (
    <div className="pt-wrap">
      <div className="pt-scroll">
        <table className="pt-table">
          <thead>
            <tr>
              <th>Resident</th>
              <th>Waste Type</th>
              <th>Pickup Mode</th>
              <th>Status</th>
              <th>Collector</th>
              <th>Truck</th>
              <th>Preferred Date</th>
              <th>Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pickups.map((pickup) => {
              const residentName = pickup.resident?.user
                ? `${pickup.resident.user.firstName} ${pickup.resident.user.lastName}`
                : "N/A";
              const barangay = pickup.resident?.address?.barangay || "";
              const collectorName = pickup.assignedCollector?.user
                ? `${pickup.assignedCollector.user.firstName} ${pickup.assignedCollector.user.lastName}`
                : null;
              const truckName = pickup.assignedTruck
                ? `${pickup.assignedTruck.truckNumber} – ${pickup.assignedTruck.plateNumber}`
                : null;
              const isPending  = pickup.status === "pending";
              const isAssigned = pickup.status === "assigned";
              const isPriority = pickup.isPriority ?? false;

              return (
                <tr key={pickup._id}>
                  <td>
                    <div className="pt-resident-name">{residentName}</div>
                    {barangay && <div className="pt-resident-bgy">{barangay}</div>}
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{pickup.wasteType}</td>
                  <td style={{ textTransform: "capitalize" }}>{pickup.pickupMode}</td>
                  <td>
                    <span className={`pt-status ${pickup.status}`}>
                      <span className="pt-status-dot" />
                      {pickup.status?.replace("_", " ")}
                    </span>
                  </td>
                  <td>{collectorName ?? <span className="pt-unassigned">Unassigned</span>}</td>
                  <td>{truckName ?? <span className="pt-unassigned">Unassigned</span>}</td>
                  <td>
                    {pickup.preferredPickupDate
                      ? new Date(pickup.preferredPickupDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <span className={`pt-payment ${isPriority ? "priority" : "normal"}`}>
                      {isPriority ? "Priority" : "Normal"}
                    </span>
                  </td>
                  <td>
                    <div className="pt-actions">
                      <button className="pt-btn pt-btn-view" onClick={() => onViewClick(pickup)}>
                        View
                      </button>
                      {(isPending || isAssigned) && (
                        <button className="pt-btn pt-btn-assign" onClick={() => onAssignClick(pickup)}>
                          {isPending ? "Assign" : "Reassign"}
                        </button>
                      )}
                    </div>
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

export default PickupTable;
