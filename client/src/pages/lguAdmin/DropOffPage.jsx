import { useEffect, useState } from "react";
import DropOffTable from "../../components/admin/DropOffTable";
import DropOffModal from "../../components/admin/DropOffModal";
import DropOffFilters from "../../components/admin/DropOffFilters";
import {
  getAllDropOffAreas,
  createDropOffArea,
  updateDropOffArea,
  toggleDropOffAreaStatus,
} from "../../services/admin/dropOffServices.js";
import "./DropOffPage.css";

const initialFilters = { status: "", areaType: "", barangay: "", search: "" };

const DropOffPage = () => {
  const [dropOffAreas, setDropOffAreas] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchDropOffAreas = async () => {
    try {
      setLoading(true);
      const res = await getAllDropOffAreas(filters);
      setDropOffAreas(res.data || []);
    } catch (error) {
      console.error("Failed to fetch drop-off areas:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDropOffAreas(); }, [filters]);

  const handleOpenCreate = () => { setSelectedArea(null); setIsModalOpen(true); };
  const handleOpenEdit   = (area) => { setSelectedArea(area); setIsModalOpen(true); };
  const handleCloseModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setSelectedArea(null);
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      if (selectedArea?._id) {
        await updateDropOffArea(selectedArea._id, formData);
      } else {
        await createDropOffArea(formData);
      }
      handleCloseModal();
      fetchDropOffAreas();
    } catch (error) {
      console.error("Failed to save drop-off area:", error.message);
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleDropOffAreaStatus(id);
      fetchDropOffAreas();
    } catch (error) {
      console.error("Failed to toggle status:", error.message);
      alert(error.message);
    }
  };

  return (
    <div className="dop-page">

      {/* Hero */}
      <div className="dop-hero">
        <div className="dop-hero-inner">
          <div className="dop-hero-left">
            <div className="dop-hero-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div>
              <div className="dop-hero-title">Drop-Off Management</div>
              <div className="dop-hero-sub">Manage MRFs and collection points for residents</div>
            </div>
          </div>
          <button className="dop-add-btn" onClick={handleOpenCreate}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Drop-Off Area
          </button>
        </div>
      </div>

      <DropOffFilters filters={filters} setFilters={setFilters} />

      <DropOffTable
        dropOffAreas={dropOffAreas}
        loading={loading}
        onEdit={handleOpenEdit}
        onToggleStatus={handleToggleStatus}
      />

      {isModalOpen && (
        <DropOffModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          initialData={selectedArea}
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default DropOffPage;
