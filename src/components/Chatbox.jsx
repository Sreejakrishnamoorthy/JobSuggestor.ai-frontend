import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import Cookies from "js-cookie";

const Chatbox = () => {
  const [userData, setUserData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [chatActive, setChatActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  /* -----------------------------SIDEBAR----------------------------- */
  const Sidebar = () => {
    const pages = [
      { label: "Profile", link: "/profile" },
      { label: "Update My Career", link: "/suggestion" },
      { label: "Suggestion History", link: "/dashboard" }
    ];

    return (
      <div className="h-screen w-64 fixed left-0 top-0 bg-white/60 backdrop-blur-xl 
                      border-r border-gray-200 shadow-lg flex flex-col pt-[80px] p-6 z-20">
        <h2 className="text-2xl font-bold text-gray-800 mb-8 tracking-tight">
          Dashboard
        </h2>

        <nav className="flex flex-col gap-3 text-gray-700 font-medium">
          {pages.map((item, i) => (
            <a
              key={i}
              href={item.link}
              className="px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-blue-500 
                         hover:to-blue-600 hover:text-white transition-all duration-300"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    );
  };

  /* -----------------------------LOAD USER DATA----------------------------- */
  useEffect(() => {
    try {
      const storedCareer = Cookies.get("careerProfile");
      if (storedCareer) {
        setUserData(JSON.parse(storedCareer));
      }
    } catch (err) {
      console.error("Invalid cookie JSON:", err);
    }
  }, []);

  /* -----------------------------SCROLL ON NEW MESSAGE----------------------------- */
  useEffect(() => {
    if (chatActive) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, chatActive]);

  /* -----------------------------FOLLOW-UP EXTRACTOR----------------------------- */
  const extractFollowUps = (text) => {
    if (!text) return [];

    const match = text.split("[FOLLOW_UPS]")[1];
    if (!match) return [];

    return match
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.startsWith("-"))
      .map((line) => line.slice(1).trim());
  };

  /* -----------------------------SEND TO LLM----------------------------- */
  const sendToLLM = async (prompt) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userData?.name,
          degree: userData?.degree,
          specialization: userData?.specialization,
          skills: userData?.skills,
          experience: userData?.experience,
          jobRole: userData?.jobRole,
          query: prompt,
          chatHistory: messages
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          { sender: "ai", text: `⚠️ ${data.error || "Server error occurred."}` }
        ]);
        return;
      }

      const aiText = data.aiResponse || data.message || "⚠️ No response received.";
      const followUps = extractFollowUps(aiText);

      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: aiText, followUps }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "❌ Error contacting AI. Please try again." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* -----------------------------FOLLOW UP CLICK----------------------------- */
  const handleFollowUpClick = async (question) => {
    setMessages((prev) => [...prev, { sender: "user", text: question }]);
    await sendToLLM(question);
  };

  /* -----------------------------GENERATE BUTTON----------------------------- */
  const handleGenerate = async () => {
    if (
      !userData?.name ||
      !userData?.degree ||
      !userData?.specialization ||
      !userData?.skills ||
      userData?.experience == null ||
      !userData?.jobRole
    ) {
      alert("⚠️ Please complete your profile before chatting.");
      return;
    }

    setChatActive(true);
    setMessages([{ sender: "user", text: "Generate my career suggestion." }]);
    await sendToLLM("Generate career suggestion for my profile.");
  };

  /* -----------------------------SEND TYPED MESSAGE----------------------------- */
  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInput("");
    await sendToLLM(text);
  };

  /* -----------------------------LOGIN REQUIRED PAGE----------------------------- */
  if (!userData) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] text-gray-700 text-lg">
        ⚠️ Please{" "}
        <a href="/login" className="text-blue-600 underline ml-1">
          log in
        </a>{" "}
        to access the AI Career Assistant.
      </div>
    );
  }

  /* -----------------------------FINAL RETURN (FULLY FIXED LAYOUT)----------------------------- */
  return (
    <div className="flex bg-gray-50 pt-[80px] min-h-screen">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className="ml-64 flex justify-center items-start min-h-screen w-full  pr-6">

        {/* Generate Button */}
        <AnimatePresence>
          {!chatActive && (
            <motion.button
              onClick={handleGenerate}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-xl shadow-md hover:bg-blue-700 transition"
            >
              Generate Career Suggestion
            </motion.button>
          )}
        </AnimatePresence>

        {/* Chatbox */}
        {chatActive && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col w-full max-w-5xl h-[83vh]  bg-white shadow-xl border border-gray-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-5 text-lg font-semibold">
              AI Career Assistant
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-5 bg-gray-50 space-y-3">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
                      msg.sender === "user"
                        ? "bg-blue-500 text-white rounded-br-none"
                        : "bg-gray-200 text-gray-900 rounded-bl-none"
                    }`}
                  >
                    <ReactMarkdown>{msg.text || ""}</ReactMarkdown>

                    {msg.sender === "ai" && msg.followUps?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.followUps.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => handleFollowUpClick(q)}
                            className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex items-center space-x-2 ml-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></div>
                </div>
              )}

              <div ref={chatEndRef}></div>
            </div>

            {/* Input */}
            <div className="flex items-center border-t border-gray-200 p-3 bg-white">
              <input
                type="text"
                placeholder="Ask a follow-up question..."
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className="ml-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Chatbox;
