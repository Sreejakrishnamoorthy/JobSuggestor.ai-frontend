import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Suggestion from "./components/Suggestion";
import Landing from "./components/Landing";
import Navbar from "./components/Navbar";
import Chatbox from "./components/Chatbox";
import ProfileDashboard from "./components/ProfileDashboard";
import ProfileCard from "./components/ProfileCard";
function App() {
  return (
    <Router>
      <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/suggestion" element={<Suggestion />} />
          <Route path="/chatbox" element={<Chatbox />} />
          <Route path="/dashboard" element={<ProfileDashboard />} />
          <Route path="/profile" element={<ProfileCard />} />
        </Routes>
      <footer className="fixed bottom-0 left-0 w-full bg-gray-100 text-center py-3 border-t border-gray-200 z-50">
        <p className="text-gray-600 text-sm">
          © {new Date().getFullYear()} JobSuggestion. All rights reserved.
        </p>
      </footer>
    </Router>
  );
}
export default App;
