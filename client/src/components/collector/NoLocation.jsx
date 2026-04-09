export const NoLocation = () => {
  return (
    <div
      style={{
        height: "100%",
        minHeight: "200px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        background: "rgba(255,255,255,0.5)",
        border: "1px solid rgba(0,0,0,0.08)",
        borderRadius: "12px",
        color: "#9ca3af",
        fontFamily: "'Poppins', sans-serif",
        fontSize: "13px",
      }}
    >
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>
      <p style={{ margin: 0 }}>No location available</p>
    </div>
  );
};
