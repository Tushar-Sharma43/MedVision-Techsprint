import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import '../App.css';

function Navbar() {
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">🏥</span>
        <h2 className="nav-logo">{t.nav.brand}</h2>
      </div>

      <div className="nav-right">
        <div className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>{t.nav.home}</Link>
          <Link to="/analyze" className={`nav-link ${location.pathname === '/analyze' ? 'active' : ''}`}>{t.nav.analyze}</Link>
          <Link to="/history" className={`nav-link ${location.pathname === '/history' ? 'active' : ''}`}>{t.nav.history}</Link>
          <Link to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}>{t.nav.about}</Link>
        </div>

        {/* 🌍 GLOBAL LANGUAGE SELECTOR */}
        <div className="lang-select-container">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="lang-select"
          >
            <option value="English">English</option>
            <option value="Hindi">हिंदी (Hindi)</option>
            <option value="Tamil">தமிழ் (Tamil)</option>
          </select>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;