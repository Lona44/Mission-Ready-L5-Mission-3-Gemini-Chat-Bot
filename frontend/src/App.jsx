import { useState, useEffect, useRef } from "react";
import axios from "axios";
import interviewImg from "./assets/ai.png";
import "./App.css";

const API_BASE_URL = "http://localhost:4000";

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
  // store backend session ID
  const [sessionId, setSessionId] = useState(null);
  // track if interview is complete
  const [isComplete, setIsComplete] = useState(false);

  const chatBoxRef = useRef(null);

  // ===== AUTO-SCROLL EFFECT ========
  // automatically scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // ===== START INTERVIEW ============
  const handleStart = async () => {
    // checks if fields are filled
    if (!name.trim() || !jobTitle.trim()) {
      alert("Please enter both your name and job title");
      return;
    }

    setStarted(true); //switch to interview screen
    setLoading(true); //show loading indicator

    try {
      // call backend API to start interview
      const response = await axios.post(`${API_BASE_URL}/api/interview/start`, {
        jobTitle: jobTitle,
      });

      // store session ID from backend
      setSessionId(response.data.sessionId);

      // adds AI first message to the chat
      setMessages([{ role: "interviewer", text: response.data.message }]);
      setQuestionCount(response.data.questionCount);
    } catch (error) {
      // if something goes wrong, show error message
      console.error("Error starting interview:", error);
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
      // call backend API to send message and get response
      const response = await axios.post(`${API_BASE_URL}/api/interview/message`, {
        sessionId: sessionId,
        message: input,
      });

      setMessages([...newMessages, { role: "interviewer", text: response.data.message }]);
      setQuestionCount(response.data.questionCount);
      setIsComplete(response.data.isComplete);
    } catch (error) {
      console.error("Error sending message:", error);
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
                    setSessionId(null);
                    setIsComplete(false);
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
                disabled={isComplete || loading}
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
                disabled={isComplete || loading} //button turns grey when unclicable : when intervieq is over , ai is rsponding ,
              >
                {isComplete ? "Session Finished" : "Submit"}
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
