import { useState, useEffect, useRef } from "react";
import interviewImg from "./assets/ai.png";
import "./App.css";

function App() {
  // ===== STATE MANAGEMENT =========
  // stores users name
  const [name, setName] = useState("");
  // stores the job title theyre interviewing for
  const [jobTitle, setJobTitle] = useState("");
  // track if interview has started
  const [started, setStarted] = useState(false);
  // store all chat messages (user and ai)
  const [messages, setMessages] = useState([]);
  // current input text from user
  const [input, setInput] = useState("");
  // track number of questions asked (to end after 6)
  const [questionCount, setQuestionCount] = useState(0);
  // show loading state whe waiting for ai
  const [loading, setLoading] = useState(false);

  const chatBoxRef = useRef(null);

  // ===== MOCK BACKEND RESPONSES =========
  //  Replace this  and the one below with backend API when ready
  const mockInterviewQuestions = [
    "Great! Tell me about yourself and your background in this field.",
    "What interests you most about this role?",
    "Can you describe a challenging situation you've faced and how you handled it?",
    "What are your greatest strengths that make you suitable for this position?",
    "Where do you see yourself in five years?",
    "Do you have any questions for me about the role or company?",
  ];

  const mockFinalFeedback = `Thank you for completing this interview session! Here's my assessment:

Overall Performance: You demonstrated good communication skills and showed enthusiasm for the role. Your responses were thoughtful and showed relevant experience.

Strengths:
- Clear and concise answers
- Good examples from past experience
- Positive attitude throughout

Areas for Improvement:
- Consider providing more specific metrics or results in your examples
- Practice the STAR method (Situation, Task, Action, Result) for behavioral questions
- Research the company more thoroughly before the actual interview

Best of luck with your job search! Keep practicing and you'll do great.`;

  // ===== AUTO-SCROLL EFFECT ========
  // automatically scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // ===== MOCK API CALL =====
  // have to replace this function with real backend API call once ready
  //e.g  POST http://localhost:3000/interview
  const mockAPICall = async (userResponse, currentQuestion) => {
    // Simulate network delay (500-1500ms)
    const delay = Math.random() * 1000 + 500;
    await new Promise((resolve) => setTimeout(resolve, delay));

    // if asked 6 questions, return final feedback otherwise return next questions from array
    if (currentQuestion >= 6) {
      return mockFinalFeedback;
    } else {
      return mockInterviewQuestions[currentQuestion];
    }
  };

  // ===== START INTERVIEW ============
  const handleStart = async () => {
    // checks if fields are filled
    if (!name.trim() || !jobTitle.trim()) {
      alert("Please enter both your name and job title");
      return;
    }

    setStarted(true); //switch to inteview screen
    setLoading(true); //show loading indicator

    try {
      // will replace with real API call when backend is ready

      // calls mock api to get first question
      const response = await mockAPICall(
        `Hi, I'm ${name} applying for ${jobTitle}`,
        0
      );

      // adds ai first message to the chat
      setMessages([{ role: "interviewer", text: response }]);
      setQuestionCount(1); //weve now adked question 1
    } catch (error) {
      // if something goes wrong, show error message
      setMessages([
        {
          role: "interviewer",
          text: "Error connecting to server. Please try again.",
        },
      ]);
    }

    setLoading(false); //hide loading indicator
  };

  // ===== SEND USER RESPONSE =================

  // this runs when user clicks "submit button"
  const handleSend = async () => {
    if (!input.trim() || loading) return;
    // dont send if input is empty
    // dont send if already loading (prevent double clicking)

    // add user message to chat
    const newMessages = [...messages, { role: "user", text: input }];
    setMessages(newMessages); //updates state with new array
    setInput(""); //empty the textarea so user can type next response
    setLoading(true);

    try {
      // replace with real API call when backend is ready
      const response = await mockAPICall(input, questionCount);
      // sends users answer to mock backend
      // backend returns next question or feedback if done

      setMessages([...newMessages, { role: "interviewer", text: response }]);
      setQuestionCount(questionCount + 1); //question counter
    } catch (error) {
      setMessages([
        ...newMessages,
        {
          role: "interviewer",
          text: "Error connecting to server. Please try again.",
        },
      ]);
    }

    setLoading(false);
  };

  // ===== RENDER UI ================
  return (
    <div className="app-container">
      <div className="app-card">
        {!started ? ( //IF not started, show start screen ELSE show interview screen
          // START SCREEN
          <div>
            <img src={interviewImg} alt="AI Interview" className="ai-image" />

            <h1 className="app-title">AI Mock Interview</h1>
            <p className="app-subtitle">
              Prepare for your next interview with our AI assistant
            </p>
            <div className="app-form">
              <input
                type="text"
                placeholder="Full Name..."
                value={name}
                onChange={(e) => setName(e.target.value)} //when user types, update name
                // e.target.value = what the user typed
                className="app-input"
              />
              <input
                type="text"
                placeholder="Role you're applying for (e.g., Data Analyst)..."
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="app-input"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleStart();
                  }
                }}
              />
              <button onClick={handleStart} className="app-button">
                Begin Interview
              </button>
            </div>
          </div>
        ) : (
          // INTERVIEW SCREEN
          <div>
            <div className="interview-header">
              <img src={interviewImg} alt="AI Interview" className="ai-image" />

              <h1 className="app-title">AI Mock Interview</h1>

              <p className="job-info">
                <strong>Role:</strong> {jobTitle} | <strong>Progress:</strong>{" "}
                {questionCount} of 6
              </p>
            </div>

            <div className="chat-box" ref={chatBoxRef}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`message ${
                    msg.role === "user" ? "message-user" : "message-interviewer"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {loading && ( //means "IF loading is true, THEN show this"
                <div className="message message-interviewer">
                  <em>The interviewer is composing a response...</em>
                </div>
              )}
            </div>

            <div className="input-form">
              <div className="back-button-container">
                <button
                  className="app-button"
                  onClick={() => {
                    // Reset everything to start again
                    setStarted(false);
                    setMessages([]);
                    setInput("");
                    setQuestionCount(0);
                  }}
                >
                  Back to Start
                </button>
              </div>
              <textarea //detects when user presses a key
                placeholder="Enter your answer here..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="input-textarea"
                disabled={questionCount > 6 || loading}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault(); // stop enter from creating a new line
                    handleSend();
                  }
                }}
              />
              <button
                onClick={handleSend}
                className="send-button"
                disabled={questionCount > 6 || loading} //button turns grey when unclicable : when intervieq is over , ai is rsponding ,
              >
                {questionCount > 6 ? "Session Finished" : "Submit"}
                {/* button chages to submit when session is finished */}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
