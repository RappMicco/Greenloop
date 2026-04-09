import "./PickupFilters.css";

const PickupFilters = ({ filters, setFilters }) => {
  const set = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  const handleReset = () => setFilters({ status: "", wasteType: "", paymentStatus: "" });

  return (
    <div className="pf-bar">
      <div className="pf-group">
        <label>Status</label>
        <select value={filters.status} onChange={set("status")}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="en_route">En Route</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="pf-group">
        <label>Waste Type</label>
        <select value={filters.wasteType} onChange={set("wasteType")}>
          <option value="">All Types</option>
          <option value="general">General</option>
          <option value="recyclable">Recyclable</option>
          <option value="organic">Organic</option>
          <option value="hazardous">Hazardous</option>
        </select>
      </div>

      <div className="pf-group">
        <label>Payment</label>
        <select value={filters.paymentStatus} onChange={set("paymentStatus")}>
          <option value="">All</option>
          <option value="paid">Paid / Priority</option>
          <option value="unpaid">Unpaid / Normal</option>
        </select>
      </div>

      <button className="pf-reset" onClick={handleReset}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
        </svg>
        Reset
      </button>
    </div>
  );
};

export default PickupFilters;
