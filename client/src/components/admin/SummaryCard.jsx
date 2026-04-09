import "./SummaryCard.css";

const SummaryCard = ({ title, value, variant = "default", icon }) => {
  return (
    <div className={`sc-card sc-${variant}`}>
      {icon && <div className="sc-icon">{icon}</div>}
      <p className="sc-value">{value}</p>
      <p className="sc-title">{title}</p>
    </div>
  );
};

export default SummaryCard;
