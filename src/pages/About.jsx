import { motion } from 'framer-motion';

function About() {
  return (
    <div className="about-container">
      <motion.div 
        className="about-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h1>🏥 About MedVision</h1>
        <p className="mission-text">
          Bridging the gap between complex medical data and patient understanding.
        </p>
        
        <hr className="divider" />

        <div className="about-section">
          <h2>❓ The Problem</h2>
          <p>
            Millions of patients in India struggle to read their lab reports because they are written 
            in complex English medical jargon. This leads to anxiety, misunderstanding, and delayed treatment.
          </p>
        </div>

        <div className="about-section">
          <h2>💡 Our Solution</h2>
          <p>
            MedVision uses advanced **Generative AI (Gemini 2.5)** to scan medical images and translate them 
            into simple, regional languages (Hindi, Tamil, etc.). We provide:
          </p>
          <ul className="feature-list">
            <li>✅ <strong>Instant Simplification:</strong> No more Googling complex terms.</li>
            <li>✅ <strong>Visual Health Scores:</strong> Understand your health at a glance.</li>
            <li>✅ <strong>Personalized Diets:</strong> Food advice based on your specific bloodwork.</li>
            <li>✅ <strong>Voice Assistance:</strong> We read the report out loud for elderly users.</li>
          </ul>
        </div>

        <div className="about-section">
          <h2>🛡️ Privacy & Tech</h2>
          <p>
            Built with <strong>React + Vite</strong> and powered by <strong>Google Gemini AI</strong>. 
            Data is securely stored using <strong>Google Firebase</strong>. We prioritize user privacy 
            and data security.
          </p>
        </div>

        <div className="disclaimer-box">
          <strong>⚠️ Disclaimer:</strong> 
          <p>This AI tool is for informational purposes only. Always consult a certified doctor for official diagnosis and medication.</p>
        </div>

      </motion.div>
    </div>
  );
}

export default About;