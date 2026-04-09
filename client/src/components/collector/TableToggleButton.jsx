import { useContext } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";

export const TableToggleButton = () => {
  const { stateCollector, activeTab, setActiveTab } = useContext(CollectorContext);
  const today = new Date().toDateString();
  const data = stateCollector.assigned?.data || [];
  const todayCount = data.filter(
    (i) =>
      new Date(i.preferredPickupDate).toDateString() === today &&
      i.status === "assigned"
  ).length;
  const pendingCount = data.filter(
    (i) =>
      new Date(i.preferredPickupDate).toDateString() !== today &&
      i.status === "assigned"
  ).length;

  return (
    <div className="cdb-tabs">
      <button
        className={`cdb-tab ${activeTab === "today" ? "cdb-tab-active" : ""}`}
        onClick={() => setActiveTab("today")}
      >
        Today's Pickups ({todayCount})
      </button>
      <button
        className={`cdb-tab ${activeTab === "missed" ? "cdb-tab-missed" : ""}`}
        onClick={() => setActiveTab("missed")}
      >
        Pending ({pendingCount})
      </button>
    </div>
  );
};
