import { useEffect, useState } from "react";

import PickupFilters from "../../components/admin/PickupFilters";
import PickupTable from "../../components/admin/PickupTable";
import AssignCollectorModal from "../../components/admin/AssignCollectorModal";
import ViewPickupDetailsModal from "../../components/admin/ViewPickupDetailsModal";

import { getAllPickupRequests } from "../../services/admin/pickupReqServices.js";
import { socket } from "../../lib/socket.js";
import "./PickupRequestsPage.css";

const PickupRequestsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [filters, setFilters] = useState({ status: "", wasteType: "", paymentStatus: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchPickupRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getAllPickupRequests(filters);
      setPickups(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch pickup requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPickupRequests(); }, [filters.status, filters.wasteType]);

  useEffect(() => {
    const onUpdate = () => fetchPickupRequests();
    socket.on("pickup:new", onUpdate);
    socket.on("pickup:updated", onUpdate);
    return () => {
      socket.off("pickup:new", onUpdate);
      socket.off("pickup:updated", onUpdate);
    };
  }, [filters.status, filters.wasteType]);

  const handleOpenViewModal   = (pickup) => { setSelectedPickup(pickup); setIsViewModalOpen(true); };
  const handleCloseViewModal  = ()       => { setSelectedPickup(null);   setIsViewModalOpen(false); };
  const handleOpenAssignModal = (pickup) => { setSelectedPickup(pickup); setIsAssignModalOpen(true); };
  const handleCloseAssignModal = ()      => { setSelectedPickup(null);   setIsAssignModalOpen(false); };

  const filteredPickups = pickups.filter((pickup) => {
    if (filters.paymentStatus === "paid"   && !pickup.isPriority) return false;
    if (filters.paymentStatus === "unpaid" &&  pickup.isPriority) return false;
    return true;
  });

  return (
    <div className="pkp-page">

      {/* Hero header */}
      <div className="pkp-header">
        <div className="pkp-header-text">
          <p className="pkp-kicker">Admin · Pickups</p>
          <h2 className="pkp-title">Pickup Requests</h2>
          <p className="pkp-subtitle">Manage and monitor all resident pickup requests</p>
        </div>
        <div className="pkp-header-badge">
          <div className="pkp-badge-num">{filteredPickups.length}</div>
          <div className="pkp-badge-lbl">Total Shown</div>
        </div>
      </div>

      {error && <div className="pkp-error">{error}</div>}

      <PickupFilters filters={filters} setFilters={setFilters} />

      <PickupTable
        pickups={filteredPickups}
        loading={loading}
        onViewClick={handleOpenViewModal}
        onAssignClick={handleOpenAssignModal}
      />

      <ViewPickupDetailsModal
        isOpen={isViewModalOpen}
        onClose={handleCloseViewModal}
        pickup={selectedPickup}
      />

      <AssignCollectorModal
        isOpen={isAssignModalOpen}
        onClose={handleCloseAssignModal}
        pickup={selectedPickup}
        onAssigned={fetchPickupRequests}
      />
    </div>
  );
};

export default PickupRequestsPage;
