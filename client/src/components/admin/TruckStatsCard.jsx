import "./TruckStatsCard.css";

const icons = {
  total: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="2"/>
      <path d="M16 8h4l3 5v4h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/>
      <circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  available: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  in_use: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  maintenance: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  ),
};

const TruckStatsCards = ({ stats }) => {
  const cards = [
    { key: "total",       label: "Total Trucks", value: stats.total },
    { key: "available",   label: "Available",    value: stats.available },
    { key: "in_use",      label: "In Use",       value: stats.inUse },
    { key: "maintenance", label: "Maintenance",  value: stats.maintenance },
  ];

  return (
    <div className="tsc-grid">
      {cards.map((card) => (
        <div key={card.key} className={`tsc-card ${card.key}`}>
          <div className="tsc-top">
            <div>
              <div className="tsc-value">{card.value}</div>
              <div className="tsc-label">{card.label}</div>
            </div>
            <div className="tsc-icon">{icons[card.key]}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TruckStatsCards;
