import "./DropOffTable.css";

const DropOffTable = ({ dropOffAreas, loading, onEdit, onToggleStatus }) => {
  if (loading) {
    return (
      <div className="dot-wrap">
        <div className="dot-state">Loading drop-off areas...</div>
      </div>
    );
  }

  if (!dropOffAreas || dropOffAreas.length === 0) {
    return (
      <div className="dot-wrap">
        <div className="dot-state">No drop-off areas found.</div>
      </div>
    );
  }

  return (
    <div className="dot-wrap">
      <div className="dot-scroll">
        <table className="dot-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Address</th>
              <th>Barangay</th>
              <th>Type</th>
              <th>Status</th>
              <th className="dot-th-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {dropOffAreas.map((area) => (
              <tr key={area._id}>
                <td><span className="dot-name">{area.name}</span></td>
                <td><span className="dot-addr">{area.address || "—"}</span></td>
                <td><span className="dot-addr">{area.barangay || "—"}</span></td>
                <td>
                  <span className={`dot-type ${area.areaType}`}>
                    {area.areaType === "mrf" ? "MRF" : "Collection Point"}
                  </span>
                </td>
                <td>
                  <span className={`dot-status ${area.status}`}>
                    <span className="dot-status-dot" />
                    {area.status}
                  </span>
                </td>
                <td className="dot-td-center">
                  <div className="dot-actions">
                    <button className="dot-btn-edit" onClick={() => onEdit(area)}>
                      Edit
                    </button>
                    <button
                      className={`dot-btn-toggle ${area.status === "active" ? "deactivate" : "activate"}`}
                      onClick={() => onToggleStatus(area._id)}
                    >
                      {area.status === "active" ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DropOffTable;
