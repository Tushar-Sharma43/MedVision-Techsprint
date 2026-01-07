import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import './History.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function History() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchReports = async () => {
      if (!db) { setLoading(false); return; }
      try {
        const q = query(collection(db, "reports"), orderBy("date", "asc"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setReports(data);
      } catch (error) { console.error(error); } 
      finally { setLoading(false); }
    };
    fetchReports();
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    return new Date(timestamp.seconds * 1000).toLocaleDateString("en-IN", {
      day: 'numeric', month: 'short'
    });
  };

  const chartData = {
    labels: reports.map(r => formatDate(r.date)),
    datasets: [{
      label: 'Wellness Score',
      data: reports.map(r => r.wellness_score),
      borderColor: '#06b6d4',
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, "rgba(6, 182, 212, 0.4)");
        gradient.addColorStop(1, "rgba(6, 182, 212, 0.0)");
        return gradient;
      },
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#fff',
      pointBorderColor: '#0891b2',
      pointRadius: 6,
      pointHoverRadius: 9,
      pointBorderWidth: 3
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // ⚠️ KEY: Allows chart to fill height
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { 
        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
        titleColor: '#fff', 
        bodyColor: '#cbd5e1',
        padding: 12,
        cornerRadius: 8,
        displayColors: false
      }
    },
    scales: {
      y: { 
        min: 0, max: 100, 
        grid: { color: '#f1f5f9', borderDash: [5, 5] },
        ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } }
      },
      x: { 
        grid: { display: false },
        ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } }
      }
    }
  };

  return (
    <motion.div className="history-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      
      <div className="history-header">
        <h1>📂 {t.history.title}</h1>
        <p>{t.history.subtitle}</p>
      </div>

      {loading && <div className="loading-spinner"></div>}

      {!loading && reports.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>{t.history.empty}</h3>
          <Link to="/analyze"><button className="primary-btn">{t.history.btn_analyze}</button></Link>
        </div>
      )}

      {/* 📈 FULL WIDTH GRAPH */}
      {!loading && reports.length > 0 && (
        <motion.div className="trend-card glass-panel" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="trend-header">
            <div>
                <h3>📈 {t.history.trend}</h3>
                <small style={{color: '#64748b'}}>Your progress over the last {reports.length} checkups</small>
            </div>
            <span className="trend-badge">Current: {reports[reports.length-1].wellness_score}</span>
          </div>
          {/* Container with fixed height but 100% width */}
          <div className="chart-wrapper" style={{ height: '350px', width: '100%' }}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </motion.div>
      )}

      <div className="history-grid">
        {[...reports].reverse().map((report, index) => (
          <motion.div 
            key={report.id} 
            className="history-card"
            whileHover={{ y: -5, boxShadow: "0 15px 30px rgba(0,0,0,0.1)" }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="hc-header">
              <span className="hc-date">{formatDate(report.date)}</span>
              <span className="hc-lang-tag">{report.language || "English"}</span>
            </div>
            <div className="hc-body">
              <div className="hc-score-circle" style={{
                    borderColor: report.wellness_score >= 80 ? '#10b981' : report.wellness_score >= 50 ? '#f59e0b' : '#ef4444',
                    color: report.wellness_score >= 80 ? '#059669' : report.wellness_score >= 50 ? '#d97706' : '#dc2626',
                    background: report.wellness_score >= 80 ? '#ecfdf5' : report.wellness_score >= 50 ? '#fffbeb' : '#fef2f2'
              }}>
                <h1>{report.wellness_score}</h1>
                <small>Score</small>
              </div>
              <div className="hc-summary">
                <h4>{t.history.card_summary}</h4>
                <p>{report.summary}</p>
              </div>
            </div>
            <div className="hc-footer">
              <span className="hc-label">{t.history.critical}</span>
              <div className="hc-tags">
                {report.critical_findings && report.critical_findings.length > 0 ? (
                  report.critical_findings.slice(0, 3).map((tag, i) => (
                    <span key={i} className="hc-tag warning">{tag}</span>
                  ))
                ) : (
                  <span className="hc-tag safe">All Normal ✅</span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default History;