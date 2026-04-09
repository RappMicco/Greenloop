import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from "recharts";
import { getDashboardAnalytics, getRuleGuidedInsights } from "../../services/admin/analyticsService";
import "./AnalyticsPage.css";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

const CardHeader = ({ icon, title, sub }) => (
  <div className="anp-card-header">
    <div className="anp-card-icon">{icon}</div>
    <div>
      <div className="anp-card-title">{title}</div>
      {sub && <div className="anp-card-sub">{sub}</div>}
    </div>
  </div>
);

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await getDashboardAnalytics();
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = async () => {
    try {
      setInsightsLoading(true);
      const res = await getRuleGuidedInsights();
      setInsights(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <p style={{ color: "#9ca3af", fontSize: "14px", fontFamily: "'Poppins', sans-serif" }}>Loading analytics...</p>
    </div>
  );
  if (!data) return null;

  const statusData    = data.requestsByStatus.map((i)   => ({ name: i._id, value: i.count }));
  const wasteData     = data.requestsByWasteType.map((i) => ({ name: i._id, value: i.count }));
  const pickupModeData = data.requestsByPickupMode.map((i) => ({ name: i._id, value: i.count }));

  return (
    <div className="anp-page">

      {/* Hero */}
      <div className="anp-hero">
        <div className="anp-hero-inner">
          <div className="anp-hero-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <div>
            <div className="anp-hero-title">Analytics</div>
            <div className="anp-hero-sub">Performance insights and operational trends</div>
          </div>
        </div>
      </div>

      {/* Operations stats */}
      <div className="anp-stats-grid">
        <div className="anp-stat-card">
          <div className="anp-stat-top">
            <div>
              <div className="anp-stat-value">{data.summary.totalRequests}</div>
              <div className="anp-stat-label">Total Requests</div>
            </div>
            <div className="anp-stat-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="anp-stat-card green">
          <div className="anp-stat-top">
            <div>
              <div className="anp-stat-value">{data.summary.completionRate}%</div>
              <div className="anp-stat-label">Completion Rate</div>
            </div>
            <div className="anp-stat-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="anp-stat-card blue">
          <div className="anp-stat-top">
            <div>
              <div className="anp-stat-value">{data.summary.truckUtilizationRate}%</div>
              <div className="anp-stat-label">Truck Utilization</div>
            </div>
            <div className="anp-stat-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2"/>
                <path d="M16 8h4l3 5v4h-7V8z"/>
                <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="anp-stat-card amber">
          <div className="anp-stat-top">
            <div>
              <div className="anp-stat-value">{data.summary.averageCompletionTimeHours}<span style={{fontSize:"16px",fontWeight:600,letterSpacing:0}}> hrs</span></div>
              <div className="anp-stat-label">Avg Completion Time</div>
            </div>
            <div className="anp-stat-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Payment stats */}
      <div className="anp-payment-grid">
        <div className="anp-payment-card revenue">
          <div className="anp-payment-label">Revenue This Month</div>
          <div className="anp-payment-value">₱{data.summary.revenueThisMonth}</div>
        </div>
        <div className="anp-payment-card paid">
          <div className="anp-payment-label">Paid Residents</div>
          <div className="anp-payment-value">{data.summary.paidResidentsThisMonth}</div>
        </div>
        <div className="anp-payment-card priority">
          <div className="anp-payment-label">Priority Requests</div>
          <div className="anp-payment-value">{data.summary.priorityRequestsThisMonth}</div>
        </div>
      </div>

      {/* Requests by Status */}
      <div className="anp-card">
        <CardHeader
          icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>}
          title="Requests by Status"
          sub="Breakdown of all pickup request statuses"
        />
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={statusData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <YAxis tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <Tooltip contentStyle={{ borderRadius: "10px", fontFamily: "'Poppins', sans-serif", fontSize: "12px" }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie charts */}
      <div className="anp-2col">
        <div className="anp-card">
          <CardHeader
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>}
            title="Waste Type"
            sub="Distribution by waste category"
          />
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={wasteData} dataKey="value" label={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }}>
                {wasteData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "10px", fontFamily: "'Poppins', sans-serif", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "'Poppins', sans-serif" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="anp-card">
          <CardHeader
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>}
            title="Pickup Mode"
            sub="Distribution by pickup method"
          />
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pickupModeData} dataKey="value" label={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }}>
                {pickupModeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "10px", fontFamily: "'Poppins', sans-serif", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "'Poppins', sans-serif" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Trends */}
      <div className="anp-card">
        <CardHeader
          icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
          title="Daily Trends"
          sub="Pickup requests created per day"
        />
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data.dailyRequestsCreated} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <YAxis tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <Tooltip contentStyle={{ borderRadius: "10px", fontFamily: "'Poppins', sans-serif", fontSize: "12px" }} />
            <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "'Poppins', sans-serif" }} />
            <Line type="monotone" dataKey="count" name="Created" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Requests by Barangay */}
      <div className="anp-card">
        <CardHeader
          icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>}
          title="Requests by Barangay"
          sub="Geographic distribution of pickups"
        />
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.requestsByBarangay} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <XAxis dataKey="barangay" tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <YAxis tick={{ fontSize: 11, fontFamily: "'Poppins', sans-serif" }} />
            <Tooltip contentStyle={{ borderRadius: "10px", fontFamily: "'Poppins', sans-serif", fontSize: "12px" }} />
            <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Collectors */}
      <div className="anp-card">
        <CardHeader
          icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
          title="Top Collectors"
          sub="Most completed pickups this period"
        />
        <table className="anp-collectors-table">
          <thead>
            <tr>
              <th>Collector</th>
              <th>Completed</th>
            </tr>
          </thead>
          <tbody>
            {data.topCollectors.map((c, i) => (
              <tr key={c._id}>
                <td>
                  <span className="anp-collectors-rank">{i + 1}</span>
                  {c.collectorName}
                </td>
                <td><span className="anp-collectors-count">{c.completedCount}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* AI Insights */}
      <div className="anp-card">
        <div className="anp-insights-header">
          <div className="anp-insights-title-wrap">
            <div className="anp-insights-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <div>
              <div className="anp-card-title">AI Insights</div>
              <div className="anp-card-sub">Rule-guided analysis based on current data</div>
            </div>
          </div>
          <button className="anp-insights-refresh" onClick={fetchInsights} disabled={insightsLoading}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            {insightsLoading ? "Refreshing..." : "Refresh Insights"}
          </button>
        </div>

        {!insights && !insightsLoading && (
          <div className="anp-insights-empty">
            Click <strong>Refresh Insights</strong> to generate the latest rule-guided analysis.
          </div>
        )}

        {insightsLoading && (
          <div className="anp-insights-empty">Generating insights...</div>
        )}

        {insights?.aiInsights && !insightsLoading && (
          <div className="anp-insight-block">
            <div className="anp-insight-section summary">
              <div className="anp-insight-section-label">Summary</div>
              <div className="anp-insight-text">{insights.aiInsights.summary}</div>
            </div>

            <div className="anp-insight-section insights">
              <div className="anp-insight-section-label">Key Insights</div>
              <ul className="anp-insight-list">
                {insights.aiInsights.keyInsights.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="anp-insight-section risks">
              <div className="anp-insight-section-label">Risks</div>
              <ul className="anp-insight-list">
                {insights.aiInsights.risks.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="anp-insight-section actions">
              <div className="anp-insight-section-label">Recommended Actions</div>
              <ul className="anp-insight-list">
                {insights.aiInsights.recommendedActions.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default AnalyticsPage;
