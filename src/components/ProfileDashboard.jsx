import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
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

/* --------------------------MAIN DASHBOARD-------------------------- */
const ProfileDashboard = () => {
  const [userData, setUserData] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState("");

useEffect(() => {
  const hours = new Date().getHours();

  if (hours < 12) setGreeting("Good Morning");
  else if (hours < 17) setGreeting("Good Afternoon");
  else setGreeting("Good Evening");
}, []);

  useEffect(() => {
    try {
      const storedCareer = Cookies.get("careerProfile");
      if (storedCareer) setUserData(JSON.parse(storedCareer));
      fetch("http://localhost:5000/api/ai/chat-history")
        .then((res) => res.json())
        .then((data) => setChatHistory(data.history || []))
        .finally(() => setLoading(false));
    } catch (err) {
      console.error("Error loading:", err);
      setLoading(false);
    }
  }, []);

  if (!userData) {
    return (
      <div className="ml-64 flex justify-center items-center min-h-[80vh] text-gray-700  text-lg">
        ⚠️ Please{" "}
        <a href="/login" className="text-blue-600 underline ml-1">
          log in
        </a>{" "}
        to view chat history.
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50 pt-[80px] min-h-screen">
      <Sidebar />
      <div className="ml-64 p-10 w-full">
        <motion.h2
  initial={{ opacity: 0, y: -12 }}
  animate={{ opacity: 1, y: 0 }}
  className="text-4xl font-bold text-gray-900 mb-8 tracking-tight"
>
  {greeting}, {userData.name} 👋
</motion.h2>

        <div className="bg-white/90 backdrop-blur-xl border rounded-2xl shadow-xl p-6">
          <div className="flex justify-between items-center mb-6">
  <h3 className="text-2xl font-semibold text-gray-800">My History</h3>

  {/* Generate Button */}
  <button
    onClick={() => window.location.href = "/chatbox"}
    className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm shadow-md 
               hover:bg-blue-700 hover:shadow-lg transition-all duration-200"
  >
    Ask AI!
  </button>
</div>


          <div className="overflow-x-auto">
            <table className="w-full border-collapse rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm uppercase tracking-wide">
                  <th className="p-4 text-left">Date</th>
                  <th className="p-4 text-left">User Message</th>
                  <th className="p-4 text-left">AI Response</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center p-8 text-gray-600">
                      Loading…
                    </td>
                  </tr>
                ) : chatHistory.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center p-8 text-gray-500">
                      No chat history found.
                    </td>
                  </tr>
                ) : (
                  chatHistory.map((entry, index) => (
                    <motion.tr
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="p-4 font-medium text-gray-700">{index + 1}</td>
                      <td className="p-4 text-gray-600">{entry.date}</td>
                      <td className="p-4 max-w-[320px] text-gray-700">
                        <ReactMarkdown>{entry.user}</ReactMarkdown>
                      </td>
                      <td className="p-4 max-w-[320px] text-gray-700">
                        <ReactMarkdown>{entry.ai}</ReactMarkdown>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfileDashboard;
