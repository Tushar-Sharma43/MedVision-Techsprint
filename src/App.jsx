import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Analyze from './pages/Analyze';
import History from './pages/History'; // Import History
import About from './pages/About';     // Import About
import './App.css';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/history" element={<History />} /> {/* Added Route */}
          <Route path="/about" element={<About />} />     {/* Added Route */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;