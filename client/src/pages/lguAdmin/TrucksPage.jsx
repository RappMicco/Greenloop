import { useEffect, useMemo, useState } from "react";
import {
  getAllTrucks,
  createTruck,
  updateTruckStatus,
  updateTruckDetails,
} from "../../services/admin/truckServices.js";
import TruckTable from "../../components/admin/TruckTable";
import CreateTruckModal from "../../components/admin/CreateTruckModal.jsx";
import UpdateTruckStatusModal from "../../components/admin/UpdateTruckStatusModal.jsx";
import TruckStatsCards from "../../components/admin/TruckStatsCard.jsx";
import "./TrucksPage.css";

const TrucksPage = () => {
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const [createLoading, setCreateLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTrucks = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getAllTrucks();
      const truckList = Array.isArray(response) ? response : response.data || [];
      setTrucks(truckList);
    } catch (err) {
      setError(err.message || "Failed to load trucks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrucks(); }, []);

  const filteredTrucks = useMemo(() => {
    if (statusFilter === "all") return trucks;
    return trucks.filter((t) => t.status === statusFilter);
  }, [trucks, statusFilter]);

  const stats = useMemo(() => ({
    total:       trucks.length,
    available:   trucks.filter((t) => t.status === "available").length,
    inUse:       trucks.filter((t) => t.status === "in_use").length,
    maintenance: trucks.filter((t) => t.status === "maintenance").length,
  }), [trucks]);

  const handleCreateTruck = async (formData) => {
    try {
      setCreateLoading(true);
      await createTruck(formData);
      setIsCreateModalOpen(false);
      await fetchTrucks();
    } catch (err) {
      alert(err.message || "Failed to create truck");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenStatusModal = (truck) => {
    setSelectedTruck(truck);
    setIsStatusModalOpen(true);
  };

  const handleUpdateTruckStatus = async (formData) => {
    if (!selectedTruck?._id) return;
    try {
      setStatusLoading(true);
      await updateTruckDetails(selectedTruck._id, formData);
      setIsStatusModalOpen(false);
      setSelectedTruck(null);
      await fetchTrucks();
    } catch (err) {
      alert(err.message || "Failed to update truck");
    } finally {
      setStatusLoading(false);
    }
  };

  const filters = [
    { key: "all",         label: "All" },
    { key: "available",   label: "Available" },
    { key: "in_use",      label: "In Use" },
    { key: "maintenance", label: "Maintenance" },
  ];

  return (
    <div className="tkp-page">

      {/* Hero */}
      <div className="tkp-hero">
        <div className="tkp-hero-inner">
          <div className="tkp-hero-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2"/>
              <path d="M16 8h4l3 5v4h-7V8z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <div>
            <div className="tkp-hero-title">Truck Management</div>
            <div className="tkp-hero-sub">Monitor status and manage garbage collection vehicles</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <TruckStatsCards stats={stats} />

      {/* Filter bar */}
      <div className="tkp-bar">
        <div className="tkp-filters">
          {filters.map((f) => (
            <button
              key={f.key}
              className={`tkp-filter-btn${statusFilter === f.key ? " active" : ""}`}
              onClick={() => setStatusFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="tkp-add-btn" onClick={() => setIsCreateModalOpen(true)}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Truck
        </button>
      </div>

      {error && <div className="tkp-error">{error}</div>}

      <TruckTable
        trucks={filteredTrucks}
        loading={loading}
        onUpdateStatusClick={handleOpenStatusModal}
      />

      <CreateTruckModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateTruck}
        loading={createLoading}
      />

      <UpdateTruckStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => { setIsStatusModalOpen(false); setSelectedTruck(null); }}
        truck={selectedTruck}
        onSubmit={handleUpdateTruckStatus}
        loading={statusLoading}
      />
    </div>
  );
};

export default TrucksPage;
