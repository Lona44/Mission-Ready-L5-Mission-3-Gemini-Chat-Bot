import { useState, useEffect, useRef } from "react";
import axios from "axios";
import interviewImg from "./assets/ai.png";
import "./App.css";

const API_BASE_URL = "http://localhost:4000";

function App() {
  // ===== STATE MANAGEMENT =========
  // stores users name
  const [name, setName] = useState("");
  // track if consultation has started
  const [started, setStarted] = useState(false);
  // store all chat messages (user and ai)
  const [messages, setMessages] = useState([]);
  // current input text from user
  const [input, setInput] = useState("");
  // show loading state when waiting for ai
  const [loading, setLoading] = useState(false);
  // store backend session ID
  const [sessionId, setSessionId] = useState(null);
  // track if consultation is complete
  const [isComplete, setIsComplete] = useState(false);

  const chatBoxRef = useRef(null);

  // ===== AUTO-SCROLL EFFECT ========
  // automatically scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // ===== START CONSULTATION ============
  const handleStart = async () => {
    // checks if name field is filled
    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }

    setStarted(true); //switch to consultation screen
    setLoading(true); //show loading indicator

    try {
      // call backend API to start consultation
      const response = await axios.post(`${API_BASE_URL}/api/insurance/start`);

      // store session ID from backend
      setSessionId(response.data.sessionId);

      // adds Tina's first message to the chat
      setMessages([{ role: "tina", text: response.data.message }]);
    } catch (error) {
      // if something goes wrong, show error message
      console.error("Error starting consultation:", error);
      setMessages([
        {
          role: "tina",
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
      const response = await axios.post(`${API_BASE_URL}/api/insurance/message`, {
        sessionId: sessionId,
        message: input,
      });

      setMessages([...newMessages, { role: "tina", text: response.data.message }]);
      setIsComplete(response.data.isComplete);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages([
        ...newMessages,
        {
          role: "tina",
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
        {!started ? ( //IF not started, show start screen ELSE show consultation screen
          // START SCREEN
          <div>
            <img src={interviewImg} alt="Insurance Consultant" className="ai-image" />

            <h1 className="app-title">Turners Insurance Assistant</h1>
            <p className="app-subtitle">
              Get personalised car insurance recommendations from Tina, our AI consultant
            </p>
            <div className="app-form">
              <input
                type="text"
                placeholder="Your Name..."
                value={name}
                onChange={(e) => setName(e.target.value)} //when user types, update name
                // e.target.value = what the user typed
                className="app-input"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleStart();
                  }
                }}
              />
              <button onClick={handleStart} className="app-button">
                Start Consultation
              </button>
            </div>
          </div>
        ) : (
          // CONSULTATION SCREEN
          <div>
            <div className="interview-header">
              <img src={interviewImg} alt="Insurance Consultant" className="ai-image" />

              <h1 className="app-title">Turners Insurance Assistant</h1>

              <p className="job-info">
                <strong>Chatting with Tina</strong>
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
                  <em>Tina is thinking...</em>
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
