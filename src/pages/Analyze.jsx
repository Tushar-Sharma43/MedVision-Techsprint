import { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { jsPDF } from "jspdf";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion'; 
import { useLanguage } from '../context/LanguageContext'; 
import './Analyze.css';

// --- FIREBASE SAFETY ---
let db = null, addDoc = null, collection = null, serverTimestamp = null;
try {
  const fb = await import('../firebase');
  const firestore = await import("firebase/firestore");
  db = fb.db;
  addDoc = firestore.addDoc;
  collection = firestore.collection;
  serverTimestamp = firestore.serverTimestamp;
} catch (e) { console.warn("Firebase offline"); }

ChartJS.register(ArcElement, Tooltip, Legend);

// 🔴🔴🔴 PASTE YOUR API KEY HERE 🔴🔴🔴
const API_KEY = import.meta.env.VITE_GEMINI_KEY;

function Analyze() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [dietType, setDietType] = useState("Veg"); 
  const [activeTab, setActiveTab] = useState("summary"); 
  
  // Chat States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);

  const { language, t } = useLanguage();

  useEffect(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), [chatHistory, chatLoading]);
  useEffect(() => { 
    if (data) setChatHistory([{ role: "bot", text: t.analyze.chat_welcome }]); 
  }, [data, language, t]);

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (language === "Hindi") utterance.lang = "hi-IN";
    else if (language === "Tamil") utterance.lang = "ta-IN";
    else utterance.lang = "en-US";
    utterance.rate = 1; 
    window.speechSynthesis.speak(utterance);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImage({ file, url: URL.createObjectURL(file) });
      setData(null);
      setChatHistory([]);
      setActiveTab("summary");
    }
  };

  const saveToDatabase = async (analysisData) => {
    if (!db || !addDoc) return;
    try {
      await addDoc(collection(db, "reports"), {
        date: serverTimestamp(),
        wellness_score: analysisData.wellness_score,
        summary: analysisData.summary,
        critical_findings: analysisData.lab_results.filter(r => r.status !== "Normal").map(r => r.test),
        language: language
      });
    } catch (e) { console.error("DB Save Error", e); }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const reader = new FileReader();
      
      reader.onloadend = async () => {
        try {
            const base64Data = reader.result.split(',')[1];
            const imagePart = { inlineData: { data: base64Data, mimeType: image.file.type } };

            const prompt = `
            Analyze this medical report. Output Language: ${language}.
            Return ONLY valid JSON. Structure:
            {
                "summary": "2 friendly sentences.",
                "wellness_score": 85,
                "lab_results": [
                  { "test": "Test Name", "value": "Value", "unit": "Unit", "normal_range": "Range", "status": "Slight High" }
                ],
                "simplified_definitions": ["Hemoglobin: Oxygen carrier..."],
                "diet_veg": ["Brief vegetarian diet baesed on the report"],
                "diet_non_veg": ["Brief non-vegetarian diet baesed on the report"],
                "lifestyle_tip": "Specific advice based on the report."
            }
            * "status" MUST be one of: "Critical Low", "Slight Low", "Normal", "Slight High", "Critical High".
            `;

            const result = await model.generateContent([prompt, imagePart]);
            const response = await result.response;
            const text = response.text().replace(/```json|```/g, '').trim();
            const parsedData = JSON.parse(text);
            
            setData(parsedData);
            saveToDatabase(parsedData);
        } catch (innerError) {
            alert("Analysis failed. Try a clearer image.");
        } finally {
            setLoading(false);
        }
      };
      reader.readAsDataURL(image.file);
    } catch (error) {
      alert("API Error. Check API Key.");
      setLoading(false);
    }
  };

  // ⚡️ REAL AI CHAT (No Auto-Speak)
  const handleChat = async () => {
    if (!chatInput.trim() || !data) return;
    const userMsg = chatInput;
    
    // UI Update
    setChatHistory(prev => [...prev, { role: "user", text: userMsg }]);
    setChatInput(""); 
    setChatLoading(true);
    
    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      
      const contextString = `
        Summary: ${data.summary}
        Wellness Score: ${data.wellness_score}
        Abnormal Results: ${data.lab_results.filter(r => r.status !== 'Normal').map(r => `${r.test} is ${r.status} (${r.value})`).join(', ')}
      `;

      const prompt = `
        You are MedBot, a helpful medical assistant.
        Patient Context: ${contextString}
        User Question: "${userMsg}"
        Answer briefly and kindly in ${language}. Do not use markdown.
      `;
      
      const result = await model.generateContent(prompt);
      const botResponse = result.response.text();
      
      setChatHistory(prev => [...prev, { role: "bot", text: botResponse }]);
      // 🔇 NOTE: speakText() is removed here so it doesn't auto-talk.

    } catch (e) { 
        console.error("Chat Error:", e);
        setChatHistory(prev => [...prev, { role: "bot", text: "I'm having trouble reaching the server. Please check your API Key." }]); 
    }
    setChatLoading(false);
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = language === 'Hindi' ? 'hi-IN' : language === 'Tamil' ? 'ta-IN' : 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => setChatInput(e.results[0][0].transcript);
    recognition.start();
  };

  // 📝 DETAILED PDF GENERATOR
  const downloadPDF = () => {
     if (!data) return;
     const doc = new jsPDF();
     let y = 20; // Vertical cursor position
     const leftMargin = 20;
     const lineHeight = 7;

     // 1. Header
     doc.setFontSize(22);
     doc.setTextColor(8, 145, 178); // Teal Color
     doc.text("MedVision Health Report", leftMargin, y);
     y += 15;

     // 2. Score & Summary
     doc.setFontSize(14);
     doc.setTextColor(0, 0, 0);
     doc.text(`Wellness Score: ${data.wellness_score}/100`, leftMargin, y);
     y += 10;

     doc.setFontSize(11);
     doc.setTextColor(60, 60, 60);
     const summaryText = doc.splitTextToSize(`Summary: ${data.summary}`, 170);
     doc.text(summaryText, leftMargin, y);
     y += (summaryText.length * 6) + 10;

     // 3. Lab Findings Table
     doc.setFontSize(16);
     doc.setTextColor(8, 145, 178);
     doc.text("1. Detailed Lab Findings", leftMargin, y);
     y += 10;
     
     doc.setFontSize(10);
     doc.setTextColor(0, 0, 0);
     data.lab_results.forEach(item => {
        if (y > 270) { doc.addPage(); y = 20; } // New Page if full
        const row = `${item.test}: ${item.value} ${item.unit} | Status: ${item.status}`;
        doc.text(row, leftMargin, y);
        y += 6;
     });
     y += 10;

     // 4. Meanings
     if (y > 250) { doc.addPage(); y = 20; }
     doc.setFontSize(16);
     doc.setTextColor(8, 145, 178);
     doc.text("2. Simplified Definitions", leftMargin, y);
     y += 10;
     doc.setFontSize(10);
     doc.setTextColor(60, 60, 60);
     (data.simplified_definitions || []).forEach(def => {
        if (y > 270) { doc.addPage(); y = 20; }
        const defLines = doc.splitTextToSize(`• ${def}`, 170);
        doc.text(defLines, leftMargin, y);
        y += (defLines.length * 5) + 3;
     });
     y += 10;

     // 5. Diet Plan (Dynamic based on Selection)
     if (y > 250) { doc.addPage(); y = 20; }
     doc.setFontSize(16);
     doc.setTextColor(8, 145, 178);
     doc.text(`3. Recommended Diet (${dietType})`, leftMargin, y);
     y += 10;
     doc.setFontSize(11);
     doc.setTextColor(0, 0, 0);
     const dietList = dietType === "Veg" ? (data.diet_veg || []) : (data.diet_non_veg || []);
     dietList.forEach(item => {
         if (y > 270) { doc.addPage(); y = 20; }
         // Remove emojis for PDF cleanliness
         const cleanItem = item.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/gu, '');
         doc.text(`• ${cleanItem}`, leftMargin, y);
         y += 7;
     });
     y += 10;

     // 6. Lifestyle Advice
     if (y > 250) { doc.addPage(); y = 20; }
     doc.setFontSize(16);
     doc.setTextColor(8, 145, 178);
     doc.text("4. Lifestyle Advice", leftMargin, y);
     y += 10;
     doc.setFontSize(11);
     doc.setTextColor(0, 0, 0);
     const tipLines = doc.splitTextToSize(data.lifestyle_tip, 170);
     doc.text(tipLines, leftMargin, y);

     doc.save("MedVision_Detailed_Report.pdf");
  };

  const getPosition = (s) => { if(!s) return "50%"; const l=s.toLowerCase(); if(l.includes("critical low")) return "10%"; if(l.includes("slight low")) return "30%"; if(l.includes("normal")) return "50%"; if(l.includes("slight high")) return "70%"; return "90%"; };
  const getColor = (s) => { if(!s) return "#10b981"; return s.toLowerCase().includes("normal") ? "#10b981" : s.toLowerCase().includes("slight") ? "#f59e0b" : "#ef4444"; };
  const getWellnessLabel = (s) => s >= 85 ? "Excellent" : s >= 70 ? "Good" : s >= 50 ? "Fair" : "Needs Attention";
  const chartData = { labels: ['Wellness', 'Risk'], datasets: [{ data: data ? [data.wellness_score, 100 - data.wellness_score] : [0,0], backgroundColor: ['#10b981', '#cbd5e1'], borderWidth: 0 }] };

  // Animation Variants
  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

  return (
    <motion.div className="analyze-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="glass-card">
        <h1>🔍 {t.analyze.title}</h1>
        <div className="upload-box">
          <input type="file" onChange={handleImageUpload} id="file" />
          <label htmlFor="file" className="upload-label">{image ? t.analyze.loaded_text : `📂 ${t.analyze.upload_text}`}</label>
        </div>
        {image && !data && <motion.button onClick={analyzeImage} disabled={loading} className="analyze-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>{loading ? t.analyze.analyzing : t.analyze.analyze_btn}</motion.button>}

        {data && (
          <motion.div className="dashboard" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
            <div className="stats-row">
              <motion.div className="chart-box" whileHover={{ y: -5 }}>
                <div style={{width: '130px', margin: '0 auto'}}><Doughnut data={chartData} options={{cutout: '75%'}} /></div>
                <h2 style={{color: '#10b981'}}>{data.wellness_score}</h2>
                <p>{t.analyze.score_title}</p>
                <small style={{display: 'block', marginTop: '5px', fontWeight: 'bold', color: '#64748b'}}>{getWellnessLabel(data.wellness_score)}</small>
              </motion.div>
              <motion.div className="summary-box" whileHover={{ y: -5 }}>
                <h3>{t.analyze.summary_title}</h3>
                <p>{data.summary}</p>
                <div className="advice-box"><strong>💡 Advice:</strong> {data.lifestyle_tip}</div>
                <div className="action-buttons">
                    <button onClick={downloadPDF} className="icon-btn primary">{t.analyze.btn_pdf}</button>
                    <a href="https://www.google.com/maps/search/doctors+near+me" target="_blank" rel="noreferrer"><button className="icon-btn">{t.analyze.btn_doctor}</button></a>
                </div>
              </motion.div>
            </div>

            <div className="tabs">
                {['summary', 'glossary', 'diet'].map(tab => (
                    <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>
                        {tab === 'summary' ? t.analyze.tabs.findings : tab === 'glossary' ? t.analyze.tabs.meanings : t.analyze.tabs.diet}
                    </button>
                ))}
            </div>

            <div className="tab-content">
                <AnimatePresence mode='wait'>
                    {activeTab === 'summary' && (
                        <motion.div key="summary" className="lab-results-grid" variants={containerVariants} initial="hidden" animate="visible" exit="hidden">
                            {data.lab_results.map((item, index) => (
                                <motion.div key={index} className="result-row" variants={itemVariants}>
                                    <div className="res-info"><strong>{item.test}</strong><div className="res-values"><span>You: <b>{item.value}</b> {item.unit}</span><span className="ref-range">Ref: {item.normal_range}</span></div></div>
                                    <div className="res-meter-container"><div className="res-meter-bar"><div className="meter-section critical-low"></div><div className="meter-section slight-low"></div><div className="meter-section normal"></div><div className="meter-section slight-high"></div><div className="meter-section critical-high"></div></div><motion.div className="meter-marker" initial={{ left: '50%' }} animate={{ left: getPosition(item.status) }} style={{ borderColor: getColor(item.status) }}><div className="marker-dot" style={{ background: getColor(item.status) }}></div></motion.div></div>
                                    <span className="status-badge" style={{backgroundColor: getColor(item.status) + '20', color: getColor(item.status)}}>{item.status}</span>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                    
                    {activeTab === 'glossary' && (
                        <motion.div key="glossary" className="glossary-grid" variants={containerVariants} initial="hidden" animate="visible" exit="hidden">
                             {(data.simplified_definitions || []).map((def, i) => {
                                const parts = def.split(":");
                                return (
                                    <motion.div key={i} className="glossary-card" variants={itemVariants} whileHover={{ y: -5 }}>
                                        <div className="glossary-icon">📖</div>
                                        <div className="glossary-content">
                                            <h4>{parts[0]}</h4>
                                            <p>{parts.slice(1).join(":")}</p>
                                        </div>
                                    </motion.div>
                                );
                             })}
                        </motion.div>
                    )}

                    {/* 🥗 MINIMALIST DIET SECTION */}
                    {activeTab === 'diet' && (
                        <motion.div key="diet" className="diet-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="toggle-wrapper">
                                <div className="modern-toggle">
                                    <button onClick={() => setDietType("Veg")} className={dietType === "Veg" ? "active" : ""}>
                                        <span style={{zIndex: 2, position: 'relative'}}>Vegetarian</span>
                                        {dietType === "Veg" && <motion.div className="toggle-bg" layoutId="togglebg" />}
                                    </button>
                                    <button onClick={() => setDietType("Non-Veg")} className={dietType === "Non-Veg" ? "active" : ""}>
                                        <span style={{zIndex: 2, position: 'relative'}}>Non-Vegetarian</span>
                                        {dietType === "Non-Veg" && <motion.div className="toggle-bg" layoutId="togglebg" />}
                                    </button>
                                </div>
                            </div>

                            <motion.div className="diet-grid" variants={containerVariants} initial="hidden" animate="visible">
                                {(dietType === "Veg" ? (data.diet_veg || []) : (data.diet_non_veg || [])).map((item, i) => (
                                    <motion.div key={i} className="diet-card minimalist" variants={itemVariants} whileHover={{ x: 5 }}>
                                        {item.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/gu, '')}
                                    </motion.div>
                                ))}
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          </motion.div>
        )}
      </div>

      {data && (
        <>
            {/* 🤖 ROBOT BUTTON RIGHT ALIGNED */}
            <motion.button className="floating-chat-btn" onClick={() => setIsChatOpen(!isChatOpen)} whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }}>
                🤖
            </motion.button>
            <AnimatePresence>
                {isChatOpen && (
                    <motion.div className="chat-overlay" initial={{ opacity: 0, scale: 0.8, y: 50, x: 50 }} animate={{ opacity: 1, scale: 1, y: 0, x: 0 }} exit={{ opacity: 0, scale: 0.8, y: 50, x: 50 }}>
                        <div className="chat-header">
                            <div><h3 style={{margin:0}}>MedBot</h3><small>AI Assistant</small></div>
                            <button onClick={() => setIsChatOpen(false)}>✖</button>
                        </div>
                        <div className="chat-window">
                            {chatHistory.map((m,i) => (
                                <motion.div key={i} className={`chat-msg ${m.role}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                    {m.text}
                                    {m.role === 'bot' && <button className="msg-speak-btn" onClick={() => speakText(m.text)}>🔊</button>}
                                </motion.div>
                            ))}
                            {chatLoading && <div className="chat-msg bot typing"><span>●</span><span>●</span><span>●</span></div>}
                            <div ref={chatEndRef}></div>
                        </div>
                        <div className="chat-input-area">
                            <input value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder={t.analyze.chat_placeholder} onKeyPress={e=>e.key==='Enter'&&handleChat()} />
                            <button onClick={startListening} className={`mic-btn ${isListening?'listening':''}`}>🎙️</button>
                            <button onClick={handleChat} className="send-btn">➤</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}
export default Analyze;