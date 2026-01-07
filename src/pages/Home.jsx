import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

function Home() {
  const { t } = useLanguage();

  return (
    <div className="home-container">
      <motion.div 
        className="hero-content"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
      >
        <div className="hero-badge">✨ AI-Powered Health Assistant</div>
        <h1 className="hero-title">
          {t.home.hero_title_1} <br/> 
          <span className="text-gradient">{t.home.hero_title_2}</span>
        </h1>
        <p className="hero-subtitle">{t.home.subtitle}</p>
        
        <div className="button-group">
          <Link to="/analyze">
            <motion.button className="primary-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              {t.home.btn_start}
            </motion.button>
          </Link>
          <Link to="/about">
            <motion.button className="secondary-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              {t.home.btn_learn}
            </motion.button>
          </Link>
        </div>
      </motion.div>

      <motion.div 
        className="features"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}
      >
        {[
          { icon: "⚡", title: t.home.feat_1, desc: t.home.feat_1_desc },
          { icon: "🔒", title: t.home.feat_2, desc: t.home.feat_2_desc },
          { icon: "🗣️", title: t.home.feat_3, desc: t.home.feat_3_desc },
          { icon: "🩺", title: t.home.feat_4, desc: t.home.feat_4_desc }
        ].map((feature, index) => (
          <motion.div 
            key={index}
            className="feature-card"
            whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 * index }}
          >
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default Home;