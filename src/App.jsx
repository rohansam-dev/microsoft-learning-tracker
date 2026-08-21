import { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import "./App.css";

const learningPaths = {
  Cloud: [
    {
      id: 1,
      name: "Introduction to Cloud Computing",
      description:
        "Learn the fundamentals of cloud computing and cloud services.",
      duration: "2 hours",
      link: "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/",
    },
    {
      id: 2,
      name: "Azure Fundamentals",
      description: "Understand the core concepts of Microsoft Azure.",
      duration: "4 hours",
      link: "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/",
    },
    {
      id: 3,
      name: "Azure Architecture Basics",
      description:
        "Learn how Azure services work together to build solutions.",
      duration: "5 hours",
      link: "https://learn.microsoft.com/en-us/training/paths/azure-architecture-services/",
    },
    {
      id: 4,
      name: "Azure Administrator Fundamentals",
      description:
        "Build foundational skills for managing Azure resources.",
      duration: "6 hours",
      link: "https://learn.microsoft.com/en-us/training/paths/az-104-administrator-prerequisites/",
    },
  ],

  "AI / Data": [
    {
      id: 1,
      name: "Introduction to AI",
      description:
        "Understand artificial intelligence and its real-world applications.",
      duration: "2 hours",
    },
    {
      id: 2,
      name: "Machine Learning Fundamentals",
      description: "Learn the basic concepts behind machine learning.",
      duration: "4 hours",
    },
    {
      id: 3,
      name: "Azure AI Fundamentals",
      description:
        "Explore AI services available through Microsoft Azure.",
      duration: "5 hours",
    },
    {
      id: 4,
      name: "Data Fundamentals",
      description:
        "Learn the fundamentals of data concepts and analytics.",
      duration: "4 hours",
    },
  ],

  Security: [
    {
      id: 1,
      name: "Introduction to Cybersecurity",
      description:
        "Understand basic cybersecurity concepts and threats.",
      duration: "2 hours",
    },
    {
      id: 2,
      name: "Security Fundamentals",
      description:
        "Learn essential security principles and practices.",
      duration: "4 hours",
    },
    {
      id: 3,
      name: "Azure Security Fundamentals",
      description:
        "Explore security concepts within Microsoft Azure.",
      duration: "5 hours",
    },
    {
      id: 4,
      name: "Identity and Access Management",
      description:
        "Learn how identities and access are managed securely.",
      duration: "4 hours",
    },
  ],
};

/* Gemini AI client */
const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

/* Fallback explanation if Gemini fails */
const fallbackExplanation =
  "This step comes next because it builds on the skills you completed in the previous stage.";

async function getAIExplanation(currentStep, previousStep, domain) {
  try {
    const prompt = `
You are an encouraging learning-path assistant.

A student is following a Microsoft learning path.

Domain: ${domain}

Previous completed step:
${previousStep ? previousStep.name : "None"}

New available step:
${currentStep.name}

Description:
${currentStep.description}

Explain in 1-2 short sentences why this learning step comes next.
Do not choose a different certification.
Do not mention that you are an AI.
Keep the explanation encouraging and beginner-friendly.
Return plain text only. Do not use Markdown, bold text, bullet points, or special formatting. 
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return response.text || fallbackExplanation;
  } catch (error) {
    console.error("Gemini API error:", error);
    return fallbackExplanation;
  }
}

function App() {
  const [selectedDomain, setSelectedDomain] = useState("Cloud");
  const [completed, setCompleted] = useState([]);
  const [aiExplanation, setAiExplanation] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  const currentPath = learningPaths[selectedDomain];

  /* Determine certification status */
  const getStatus = (id) => {
    if (completed.includes(id)) {
      return "completed";
    }

    if (id === 1 || completed.includes(id - 1)) {
      return "available";
    }

    return "locked";
  };

  /* Complete a certification */
  const completeStep = async (id) => {
    if (getStatus(id) !== "available") {
      return;
    }

    const completedStep = currentPath.find((step) => step.id === id);

    const nextStep = currentPath.find((step) => step.id === id + 1);

    setCompleted((prev) => [...prev, id]);

    /* If there is another step, generate AI explanation */
    if (nextStep) {
      setLoadingAI(true);
      setAiExplanation("");

      const explanation = await getAIExplanation(
        nextStep,
        completedStep,
        selectedDomain
      );

      setAiExplanation(explanation);
      setLoadingAI(false);
    } else {
      setAiExplanation(
        "🎉 Congratulations! You have completed the entire learning path."
      );
    }
  };

  /* Calculate progress */
  const completedCount = completed.length;

  const progress = Math.round(
    (completedCount / currentPath.length) * 100
  );

  /* Change domain */
  const changeDomain = (domain) => {
    setSelectedDomain(domain);
    setCompleted([]);
    setAiExplanation("");
    setLoadingAI(false);
  };

  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">
        <div>
          <div className="logo">MICROSOFT</div>

          <h1>Learning Path Tracker</h1>

          <p>
            Build your skills. Track your progress. Reach your goals.
          </p>
        </div>

        <div className="progress-box">
          <span>Your Progress</span>

          <strong>{progress}%</strong>
        </div>
      </header>

      <main className="container">

        {/* HERO */}
        <section className="hero">

          <div>
            <span className="badge">
              MIC DEVELOPMENT TASK
            </span>

            <h2>Choose your learning goal</h2>

            <p>
              Select a domain and follow a structured Microsoft
              learning path. Complete each step to unlock the next one.
            </p>
          </div>

        </section>

        {/* DOMAIN SELECTOR */}
        <section className="domains">

          {Object.keys(learningPaths).map((domain) => (
            <button
              key={domain}
              className={`domain-btn ${
                selectedDomain === domain ? "active" : ""
              }`}
              onClick={() => changeDomain(domain)}
            >
              {domain}
            </button>
          ))}

        </section>

        {/* PATH HEADER */}
        <section className="path-header">

          <div>
            <h2>
              {selectedDomain} Learning Path
            </h2>

            <p>
              {completedCount} of {currentPath.length} steps completed
            </p>
          </div>

          <div className="progress-bar">
            <div
              style={{
                width: `${progress}%`,
              }}
            ></div>
          </div>

        </section>

        {/* AI EXPLANATION */}
        {(loadingAI || aiExplanation) && (
          <section className="ai-card">

            <div className="ai-icon">
              ✨
            </div>

            <div>

              <h3>
                AI Learning Assistant
              </h3>

              {loadingAI ? (
                <p className="ai-loading">
                  Generating your personalized explanation...
                </p>
              ) : (
                <p>
                  {aiExplanation}
                </p>
              )}

            </div>

          </section>
        )}

        {/* LEARNING PATH */}
        <section className="learning-path">

          {currentPath.map((step) => {

            const status = getStatus(step.id);

            return (
              <div
                className="path-item"
                key={step.id}
              >

                {/* STEP NUMBER */}
                <div
                  className={`step-number ${status}`}
                >
                  {status === "completed"
                    ? "✓"
                    : step.id}
                </div>

                {/* CONNECTOR */}
                {step.id !== currentPath.length && (
                  <div className="connector"></div>
                )}

                {/* COURSE CARD */}
                <div
                  className={`course-card ${status}`}
                >

                  <div className="course-top">

                    <div>

                      <span
                        className={`status ${status}`}
                      >
                        {status === "completed" &&
                          "COMPLETED"}

                        {status === "available" &&
                          "AVAILABLE"}

                        {status === "locked" &&
                          "LOCKED"}
                      </span>

                      <h3>
                        {step.name}
                      </h3>

                    </div>

                    <span className="duration">
                      ⏱ {step.duration}
                    </span>

                  </div>

                  <p>
                    {step.description}
                  </p>

                  {/* AVAILABLE */}
                  {status === "available" && (
                    <div className="course-actions">
                      <button
                        className="complete-btn"
                        onClick={() => completeStep(step.id)}
                      >
                        Mark as Completed →
                      </button>

                      <a
                        href={step.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="learn-btn"
                      >
                        Microsoft Learn ↗
                      </a>
                    </div>
                  )}

                  {/* COMPLETED */}
                  {status === "completed" && (
                    <div className="completed-message">
                      ✓ Step completed. The next step is now unlocked.
                    </div>
                  )}

                  {/* LOCKED */}
                  {status === "locked" && (
                    <div className="locked-message">
                      🔒 Complete the previous step to unlock this.
                    </div>
                  )}

                </div>

              </div>
            );
          })}

        </section>

      </main>

    </div>
  );
}

export default App; 