import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';
import TheaterSidebar from "../../components/TheaterSidebar";
import API from "../../api"; 

const TheaterDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Concurrent fetching for performance optimization
        const [showsRes, bookingsRes] = await Promise.all([
          API.get("/shows/my-shows").catch(() => ({ data: [] })),
          API.get("/bookings/theater-bookings").catch(() => ({ data: [] }))
        ]);

        const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];
        const shows = Array.isArray(showsRes.data) ? showsRes.data : [];
        const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
        
        // Generate last 7 days for the chart labels
        const last7Days = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - i);
          return d.toISOString().split('T')[0];
        }).reverse();

        const formattedChartData = last7Days.map(date => {
          const dayTotal = bookings
            .filter(b => b.createdAt && b.createdAt.split('T')[0] === date)
            .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
          return { name: date.split('-').reverse().slice(0, 2).join('/'), revenue: dayTotal };
        });

        setChartData(formattedChartData);
        setStats([
          { title: "Active Movies", value: [...new Set(shows.map(s => s.movie?._id))].filter(Boolean).length, icon: "bi-film", color: "#ef4444", trend: "Movies" },
          { title: "Total Shows", value: shows.length, icon: "bi-calendar2-range", color: "#3b82f6", trend: "Live" },
          { title: "Total Tickets", value: bookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0), icon: "bi-ticket-perforated", color: "#10b981", trend: "Seats" },
          { title: "Total Revenue", value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: "bi-currency-rupee", color: "#f59e0b", trend: "Gross" },
        ]);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="spinner-border text-danger mb-3" style={{ width: '3.5rem', height: '3.5rem' }}></div>
      <p className="text-secondary fw-bold animate-pulse tracking-widest">ANALYZING CINEMA DATA...</p>
    </div>
  );

  return (
    <div className="universal-dashboard-container">
      <TheaterSidebar />
      
      <main className="dashboard-content-wrapper p-3 p-md-4 p-xl-5">
        
        {/* Responsive Header */}
        <header className="mb-5 d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-4">
          <div className="animate-fade-in">
            <h1 className="fw-black mb-1 letter-spacing-tight display-5 text-white">THEATER <span className="text-danger">INSIGHTS</span></h1>
            <div className="d-flex align-items-center gap-2">
               <span className="live-indicator"></span>
               <p className="text-secondary small fw-bold text-uppercase tracking-wider opacity-75 mb-0">Real-time Analytics Engine</p>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="btn btn-refresh-custom shadow-sm">
            <i className="bi bi-arrow-clockwise me-2"></i> Sync Database
          </button>
        </header>

        {/* Fluid Statistics Grid */}
        <div className="row g-3 g-lg-4 mb-5">
          {stats.map((item, index) => (
            <div key={index} className="col-12 col-sm-6 col-xl-3">
              <div className="stat-card h-100 shadow-sm">
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div className="icon-pill" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                    <i className={`bi ${item.icon} fs-4`}></i>
                  </div>
                  <span className="trend-label">{item.trend}</span>
                </div>
                <div className="card-data">
                  <p className="stat-label">{item.title}</p>
                  <h2 className="stat-value text-white">{item.value}</h2>
                </div>
                <div className="card-accent" style={{ background: `linear-gradient(to right, transparent, ${item.color}15)` }}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Responsive Area Chart */}
        <section className="chart-wrapper p-3 p-lg-5 mb-5 shadow-2xl overflow-hidden">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-3 mb-5">
            <div>
              <h5 className="fw-bold mb-1 text-white">Revenue Performance</h5>
              <p className="text-secondary small mb-0 font-monospace">Daily gross collection • Last 7 Operating Days</p>
            </div>
            <div className="performance-badge d-none d-md-flex">
              <i className="bi bi-graph-up-arrow me-2"></i>Market Trend: Positive
            </div>
          </div>
          
          <div className="chart-render-area" style={{ width: '100%', height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={15} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#ef4444', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ef4444" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Quick Management Grid */}
        <section className="mb-4">
          <h6 className="section-title mb-4">System Operations</h6>
          <div className="row g-3 g-lg-4">
            {[
              { icon: "bi-calendar-plus", color: "text-danger", title: "Schedule Show", desc: "Plan new screenings", path: "/theater/add-show" },
              { icon: "bi-receipt-cutoff", color: "text-info", title: "Sales Ledger", desc: "Audit detailed bookings", path: "/theater/bookings" },
              { icon: "bi-sliders", color: "text-warning", title: "Manage Shows", desc: "Update existing slots", path: "/theater/manage-shows" }
            ].map((action, i) => (
              <div key={i} className="col-12 col-md-4">
                <div onClick={() => navigate(action.path)} className="action-tile h-100 shadow-sm border-0">
                  <div className="d-flex align-items-center gap-3 w-100">
                    <div className="action-icon-bg">
                       <i className={`bi ${action.icon} ${action.color} fs-3`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <span className="fw-bold d-block text-white mb-0">{action.title}</span>
                      <small className="text-secondary d-block extra-small">{action.desc}</small>
                    </div>
                    <i className="bi bi-chevron-right text-secondary opacity-50"></i>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <style>{`
        .universal-dashboard-container { 
          display: flex; 
          background-color: #050505; 
          min-height: 100vh; 
          width: 100%; 
          overflow-x: hidden; 
        }

        .dashboard-content-wrapper { 
          flex-grow: 1; 
          width: 100%; 
          transition: margin 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
        }

        @media (min-width: 992px) {
          .dashboard-content-wrapper { margin-left: 260px; }
        }

        .fw-black { font-weight: 900; }
        .letter-spacing-tight { letter-spacing: -3px; }
        .extra-small { font-size: 11px; }

        .stat-card { 
          background: #0f1218; 
          border: 1px solid #1e293b; 
          padding: 2rem; 
          border-radius: 24px; 
          position: relative; 
          overflow: hidden;
          transition: all 0.4s ease;
        }
        .stat-card:hover { transform: translateY(-8px); border-color: #ef444480; }
        
        .icon-pill { width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; border-radius: 16px; }
        .trend-label { font-size: 10px; font-weight: 800; color: #94a3b8; background: #1e293b; padding: 4px 12px; border-radius: 20px; }
        .stat-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 0.5rem; }
        .stat-value { font-size: calc(1.5rem + 0.5vw); font-weight: 900; margin: 0; }

        .chart-wrapper { background: #0f1218; border: 1px solid #1e293b; border-radius: 32px; }
        .performance-badge { font-size: 11px; font-weight: 800; background: rgba(16, 185, 129, 0.1); color: #10b981; padding: 10px 20px; border-radius: 100px; text-transform: uppercase; letter-spacing: 1px; }

        .action-tile { 
          background: #0f1218; 
          padding: 1.5rem; 
          border-radius: 20px; 
          cursor: pointer; 
          transition: all 0.3s ease;
          border: 1px solid transparent !important;
        }
        .action-tile:hover { background: #161b22; border-color: #ef4444 !important; transform: scale(1.03); }
        .action-icon-bg { width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.03); border-radius: 14px; }

        .section-title { font-size: 12px; font-weight: 900; text-transform: uppercase; color: #334155; letter-spacing: 3px; }
        .btn-refresh-custom { background: #ef4444; border: none; color: white; border-radius: 14px; padding: 12px 28px; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; transition: 0.3s; }
        .btn-refresh-custom:hover { background: #dc2626; transform: translateY(-2px); box-shadow: 0 10px 20px rgba(239, 68, 68, 0.3); }

        .live-indicator { width: 10px; height: 10px; background: #10b981; border-radius: 50%; display: inline-block; box-shadow: 0 0 12px #10b981; animation: blink 2s infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.8); } }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }

        @media (max-width: 576px) {
          .display-5 { font-size: 1.8rem; }
          .stat-card { padding: 1.5rem; }
          .btn-refresh-custom { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default TheaterDashboard;