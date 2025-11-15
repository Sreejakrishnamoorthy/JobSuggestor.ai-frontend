import React, { useState, useRef, useEffect } from "react";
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

 useEffect(() => {
  try {
    const storedCareer = Cookies.get("careerProfile");
    if (storedCareer) {
      setUserData(JSON.parse(storedCareer));
    } else {
      console.warn("⚠️ No career profile found in cookies");
    }
  } catch (err) {
    console.error("Invalid cookie JSON:", err);
  }
}, []);

  useEffect(() => {
    if (chatActive) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, chatActive]);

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
          chatHistory: messages,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          { sender: "ai", text: `⚠️ ${data.error || "Server error occurred."}` },
        ]);
        return;
      }

      const aiText =
        data.aiResponse || data.message || "⚠️ No response received from AI.";

      setMessages((prev) => [...prev, { sender: "ai", text: aiText }]);
    } catch (err) {
      console.error("Fetch error:", err);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "❌ Error contacting AI. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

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

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");
    await sendToLLM(userMsg);
  };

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
  return (
    <div className="flex justify-center items-center min-h-[85vh] mt-[60px] gap-x-10">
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
      {chatActive && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col w-full max-w-7xl h-[83vh] bg-white shadow-xl border border-gray-200 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-5 text-lg font-semibold rounded-md">
            AI Career Assistant
          </div>
          {/* Chat body */}
          <div className="flex-1 overflow-y-auto p-5 bg-gray-50 space-y-3">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
                    msg.sender === "user"
                      ? "bg-blue-500 text-white rounded-br-none"
                      : "bg-gray-200 text-gray-900 rounded-bl-none"
                  }`}
                  style={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                    overflow: "hidden",
                  }}
                >
                  <ReactMarkdown>{msg.text || ""}</ReactMarkdown>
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

          {/* Input area */}
          <div className="flex items-center border-t border-gray-200 p-3 bg-white rounded-md">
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
  );
};

export default Chatbox;
