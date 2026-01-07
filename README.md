# 🏥 MedVision: AI-Powered Medical Report Analyzer

> **TechSprint Submission** - *Leveraging the power of AI to make healthcare human-readable.*

## 📜 Overview
**MedVision** is an intelligent web application designed to bridge the gap between complex medical data and patient understanding. By leveraging **Google Gemini 2.5 Flash**, it instantly analyzes photos of medical lab reports and converts them into simplified summaries, visual health meters, and actionable lifestyle advice.

Most patients struggle to understand the medical jargon and numerical ranges in their reports. MedVision solves this by acting as a personal **AI Health Assistant**, offering analysis in multiple languages (English, Hindi, Tamil) and providing voice-interactive support.

## ✨ Key Features

* **📄 Instant Report Analysis:** Upload a photo of any lab report to get a simplified breakdown in seconds.
* **📊 Visual Health Meters:** "Green/Red" zones help users instantly spot Critical High/Low values without needing medical knowledge.
* **💯 Wellness Score:** A dynamic 0-100 score that gives a quick snapshot of overall health.
* **🗣️ MedBot Assistant:** A voice-enabled AI chatbot that answers follow-up questions (e.g., *"What should I eat for high cholesterol?"*).
* **🌍 Multilingual Support:** Full interface and report translation in **English, Hindi, and Tamil**.
* **🥗 Personalized Diet Plans:** AI-generated Vegetarian or Non-Vegetarian diet recommendations based on specific report findings.
* **🔒 Secure History:** All reports are securely saved using **Firebase Firestore** for future tracking.
* **📥 PDF Reports:** Download a detailed, professional PDF summary of the analysis.

## 🛠️ Tech Stack

* **Frontend:** React.js + Vite (Glassmorphism UI)
* **AI Engine:** Google Gemini 2.5 Flash API
* **Backend & Database:** Firebase Firestore
* **Speech Services:** Web Speech API (Text-to-Speech & Speech-to-Text)
* **Visualization:** Chart.js & React-Chartjs-2
* **Styling:** CSS3 (Responsive & Modern)

## 🚀 Getting Started

Follow these steps to run MedVision locally on your machine.

### Prerequisites
* Node.js installed (v16 or higher)
* A Google Gemini API Key
* A Firebase Project (optional, for database features)

### Installation

1.  **Clone the Repository**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/MedVision-TechSprint.git](https://github.com/YOUR_USERNAME/MedVision-TechSprint.git)
    cd MedVision-TechSprint
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Setup Environment Variables**
    * Create a `.env` file in the root directory.
    * Add your Google Gemini API Key:
    ```env
    VITE_GEMINI_KEY=your_actual_api_key_here
    ```
    *(Note: The Firebase config is handled inside `src/firebase.js`. If cloning fresh, you may need to add your own Firebase config keys).*

4.  **Run the App**
    ```bash
    npm run dev
    ```
    * Open your browser and navigate to `http://localhost:5173`.


## 🔮 Future Roadmap
* **Wearable Integration:** Syncing data with Fitbit/Google Fit.
* **Doctor Connect:** One-click appointment booking for critical results.
* **Medication Reminders:** Automated reminders based on the report's prescription data.

## 👥 Team
**Team Name:** SNOWFLAKE
* Tushar Sharma- Lead Developer

## 🤖 Acknowledgments
* **Google Gemini:** Development of this project was assisted by Google Gemini AI, which provided code generation, debugging support, and documentation help.
* **Open Source:** Built using React, Vite, and Chart.js.

  
## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
