import { useEffect, useState } from "react";
import CollectorTable from "../../components/admin/CollectorTable.jsx";
import UpdateCollectorModal from "../../components/admin/UpdateCollectorModal.jsx";
import AlertCard from "../../components/admin/AlertCard.jsx";
import ConfirmCard from "../../components/admin/ConfirmCard.jsx";
import {
  updateCollectorStatus,
  getCollectorsWithAssignedRequestCount
} from "../../services/admin/collectorServices.js";
import CreateCollectorModal from "../../components/admin/CreateCollectorModal.jsx";
import "./CollectorsPage.css";

const CollectorsPage = () => {
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [alertState, setAlertState] = useState({ type: "", message: "" });

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: null,
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [selectedCollector, setSelectedCollector] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const showAlert = (type, message) => {
    setAlertState({ type, message });
    setTimeout(() => setAlertState({ type: "", message: "" }), 3000);
  };

  const openConfirm = ({ title, message, onConfirm }) => {
    setConfirmState({ isOpen: true, title, message, onConfirm });
  };

  const closeConfirm = () => {
    if (confirmLoading) return;
    setConfirmState({ isOpen: false, title: "", message: "", onConfirm: null });
  };

  const handleConfirmAction = async () => {
    if (!confirmState.onConfirm) return;
    try {
      setConfirmLoading(true);
      await confirmState.onConfirm();
    } finally {
      setConfirmLoading(false);
      closeConfirm();
    }
  };

  const fetchCollectors = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getCollectorsWithAssignedRequestCount();
      setCollectors(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch collectors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCollectors(); }, []);

  const handleOpenUpdateModal = (collector) => {
    setSelectedCollector(collector);
    setIsUpdateModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setSelectedCollector(null);
    setIsUpdateModalOpen(false);
  };

  const handleToggleStatus = async (collector) => {
    if (collector.isActive && collector.assignedTruck) {
      openConfirm({
        title: "Deactivate Collector",
        message: "Deactivating this collector will also remove the assigned truck. Do you want to continue?",
        onConfirm: async () => {
          try {
            await updateCollectorStatus(collector._id);
            await fetchCollectors();
            showAlert("success", "Collector status updated successfully");
          } catch (err) {
            showAlert("error", err.message || "Failed to update collector status");
          }
        },
      });
      return;
    }

    try {
      await updateCollectorStatus(collector._id);
      await fetchCollectors();
      showAlert("success", "Collector status updated successfully");
    } catch (err) {
      showAlert("error", err.message || "Failed to update collector status");
    }
  };

  return (
    <div className="clp-page">

      {/* Hero */}
      <div className="clp-hero">
        <div className="clp-hero-inner">
          <div className="clp-hero-left">
            <div className="clp-hero-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div>
              <div className="clp-hero-title">Collectors</div>
              <div className="clp-hero-sub">Manage collectors, status, and truck assignments</div>
              <div className="clp-hero-badge">{collectors.length} collector{collectors.length !== 1 ? "s" : ""}</div>
            </div>
          </div>
          <button className="clp-create-btn" onClick={() => setIsCreateModalOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Collector
          </button>
        </div>
      </div>

      <AlertCard
        type={alertState.type}
        message={alertState.message}
        onClose={() => setAlertState({ type: "", message: "" })}
      />

      {error && <div className="clp-error">{error}</div>}

      <CollectorTable
        collectors={collectors}
        loading={loading}
        onToggleStatusClick={handleToggleStatus}
        onUpdateClick={handleOpenUpdateModal}
      />

      <UpdateCollectorModal
        isOpen={isUpdateModalOpen}
        onClose={handleCloseUpdateModal}
        collector={selectedCollector}
        onUpdated={fetchCollectors}
      />

      <ConfirmCard
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Yes, Continue"
        cancelText="Cancel"
        onConfirm={handleConfirmAction}
        onCancel={closeConfirm}
        loading={confirmLoading}
      />

      <CreateCollectorModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={fetchCollectors}
      />
    </div>
  );
};

export default CollectorsPage;
