import "./DropOffFilters.css";

const DropOffFilters = ({ filters, setFilters }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    setFilters({ status: "", areaType: "", barangay: "", search: "" });
  };

  return (
    <div className="dof-bar">
      {/* Search */}
      <div className="dof-search">
        <svg className="dof-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          name="search"
          className="dof-search-input"
          placeholder="Search name, address, barangay…"
          value={filters.search}
          onChange={handleChange}
        />
      </div>

      {/* Status */}
      <select name="status" className="dof-select" value={filters.status} onChange={handleChange}>
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>

      {/* Type */}
      <select name="areaType" className="dof-select" value={filters.areaType} onChange={handleChange}>
        <option value="">All Types</option>
        <option value="mrf">MRF</option>
        <option value="collection_point">Collection Point</option>
      </select>

      {/* Clear */}
      <button className="dof-clear-btn" onClick={handleClear}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
        Clear
      </button>
    </div>
  );
};

export default DropOffFilters;
