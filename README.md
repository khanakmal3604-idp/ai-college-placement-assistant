# 🚀 PlaceMentor AI PRO
### AI-Powered College Placement Preparation Platform

**PlaceMentor AI PRO** is an AI-powered placement preparation platform designed to help college students prepare for campus recruitment through intelligent resume analysis, job matching, personalized preparation roadmaps, coding practice, voice-based interview preparation, and company-specific guidance.

The platform brings multiple placement preparation tools together into one integrated application, helping students understand their strengths, identify skill gaps, and prepare more effectively for their dream jobs.

---

## 🎯 Problem Statement

Many college students face difficulties during placement preparation because their preparation resources are scattered across different platforms.

Common challenges include:
- Difficulty identifying resume strengths and weaknesses.
- Not knowing which skills are required for a target job role.
- Lack of personalized placement preparation plans.
- Limited access to company-specific interview preparation.
- Insufficient opportunities for realistic interview practice.
- Difficulty tracking learning progress and placement readiness.

**PlaceMentor AI PRO aims to address these challenges through a centralized, AI-powered placement preparation ecosystem.**

---

## ✨ Key Features

### 1. 🤖 AI Resume Analysis
- Upload and analyze resumes in PDF format.
- Extract educational qualifications, technical skills, projects, certifications, and experience.
- Identify resume strengths and areas for improvement.
- Generate structured resume insights using Gemini AI.

### 2. 🎯 Intelligent Job Matching & ATS Analysis
- Analyze resumes against target job descriptions.
- Generate skill match insights.
- Identify matched and missing skills.
- Provide job-specific recommendations.
- Help students understand their alignment with target roles.

### 3. 📝 AI Resume Builder
- Generate and improve professional resume content.
- Enhance resume sections using AI.
- Customize resume templates.
- Generate downloadable PDF resumes.
- Support ATS-oriented resume improvements.

### 4. 💻 Coding & Aptitude Practice Arena
- Practice programming questions.
- Solve coding challenges.
- Execute supported programming languages through the backend code judge.
- Practice aptitude and multiple-choice questions.
- Track practice attempts and progress.
- Bookmark questions for future revision.

### 5. 🎙️ Voice AI Interview & Doubt-Solving Assistant
- Practice mock interviews through voice interactions.
- Use speech recognition and speech synthesis where supported by the browser.
- Receive AI-generated interview questions and answer evaluations.
- Practice technical and HR interview conversations.
- Ask doubts and receive explanations through the AI assistant.

### 6. 🏢 Company Preparation Hub
- Explore company-specific placement preparation.
- Review recruitment processes and interview rounds.
- Access technical and aptitude preparation questions.
- Use the AI company preparation assistant.
- Prepare for companies such as TCS, Infosys, Wipro, Amazon, and others.

### 7. 💡 AI Project Recommendation & Workspace
- Discover project ideas based on student skills and interests.
- Receive AI-powered project guidance.
- Organize project development into milestones.
- Get code review and improvement suggestions.
- Generate portfolio-oriented project documentation.

### 8. 📊 Placement Readiness Roadmap
- Follow a structured placement preparation roadmap.
- Track important preparation milestones.
- Monitor placement readiness progress.
- Identify the next preparation activities.

### 9. 🧠 AI Placement Copilot
- Interact with an AI placement assistant.
- Ask placement preparation questions.
- Get guidance based on available student profile and preparation context.

### 10. 📈 Learning Progress & Opportunity Comparison
- Monitor learning activity and streaks.
- Track preparation progress.
- Compare career opportunities across important factors.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| AI SDK | Google Gen AI SDK |
| Resume Processing | PDF.js |
| Browser Voice Features | Web Speech API |
| Data Persistence | Browser LocalStorage |
| PDF Generation | html2pdf.js |
| Programming Execution | Backend code execution service |

---

## 🏗️ Application Architecture

PlaceMentor AI PRO follows a full-stack architecture.

```text
                 STUDENT
                    |
                    v
          React + TypeScript UI
                    |
                    v
           Frontend Services
                    |
                    v
           Express.js Backend
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Gemini AI  PDF       Code Judge
                  Parser
          |
          v
    AI-Generated Insights
          |
          v
    Student Dashboard
          |
          v
    Progress & Preparation
```

The frontend communicates with the Express backend through API endpoints. Gemini-powered services handle AI-related tasks, while browser storage maintains supported user-specific application data.

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

A valid Google Gemini API key is required for Gemini-powered features.

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd YOUR_PROJECT_FOLDER
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and configure the server-side Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

**Important:** Never commit your `.env` file or expose your API key in frontend code.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

*Note: Available commands depend on the scripts configured in package.json.*

---

## 🔐 Security & Privacy

- Gemini API credentials should remain server-side.
- User-specific workflow information is stored in browser LocalStorage where applicable.
- Active resume workflow data is separated by user ID.
- Authentication currently uses a client-side demonstration flow and is not a production Google OAuth implementation.
- The code execution service requires additional operating-system-level isolation before untrusted public use.

---

## 🚧 Project Status

**Development Stage: Functional Prototype / Beta**

The application includes multiple integrated placement preparation modules. Development and testing are ongoing, with further improvements planned for resume extraction accuracy, integration reliability, authentication, and deployment security.

---

## 🔮 Future Enhancements

- Improved resume extraction and validation.
- Stronger integration between preparation modules.
- Real Google OAuth authentication.
- More advanced and secure code execution isolation.
- Enhanced voice-based interview experiences.
- Additional placement analytics and progress insights.
- Public deployment and accessibility across devices.

---

## 🎓 Project Objective

The primary objective of PlaceMentor AI PRO is to make placement preparation more personalized, structured, accessible, and effective by combining artificial intelligence with practical learning and interview preparation tools.

**Prepare smarter. Practice better. Get placement ready.**

---

## 👨‍💻 Developer

**Project:** PlaceMentor AI PRO  
**Category:** Artificial Intelligence | Full-Stack Development | Education Technology  
**Purpose:** College Placement Preparation

---

⭐ If you find this project interesting, consider giving the repository a star!
