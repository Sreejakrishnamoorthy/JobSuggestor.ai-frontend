import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "react-hot-toast";
import Cookies from "js-cookie";

const Suggestion = () => {
  const [step, setStep] = useState(1);
  const [selectedDegree, setSelectedDegree] = useState("");
  const [otherDegree, setOtherDegree] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [experience, setExperience] = useState("");
  const [years, setYears] = useState("");
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("");

  const degrees = ["SSLC", "HSC", "Under Graduate", "Post Graduate", "Diploma", "Others"];
  const suggestion = ["Artificial Intelligence", "Git", "React.js", "Communication", "Java", "Spring Framework"];

  useEffect(() => {
    try {
      const stored = Cookies.get("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUserName(parsed?.firstName || parsed?.fullName || "User");
      }
    } catch (err) {
      console.error("Invalid user data in cookies:", err);
    }
  }, []);

  const addSkill = (skill) => {
    const formatted = skill.trim();
    if (formatted && !skills.includes(formatted)) setSkills([...skills, formatted]);
  };

  const handleNext = () => {
    if (step === 1 && !selectedDegree && !otherDegree) return toast.error("Please select or enter your degree.");
    if (step === 2 && !specialization.trim()) return toast.error("Please enter your specialization.");
    if (step === 3 && skills.length === 0) return toast.error("Please add at least one skill.");
    setStep(step + 1);
  };

  const handleFinish = async () => {
    if (years.trim() === "") return toast.error("Please enter your years of experience.");
    if (Number(years) > 0 && !experience.trim()) return toast.error("Please enter your job title.");

    const degree = selectedDegree === "Others" ? otherDegree.trim() : selectedDegree;

    const payload = {
      name: userName,
      degree,
      specialization,
      skills,
      experience: years,
      jobRole: experience || "N/A",
    };

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) return toast.error(data.error || "Failed to save data");

      Cookies.set("careerProfile", JSON.stringify(payload), { expires: 7 });
      toast.success("Suggestion saved successfully!");
      setTimeout(() => (window.location.href = "/dashboard"), 2000);
    } catch (err) {
      console.error("Save Suggestion Error:", err);
      toast.error("Internal Server Error");
      setLoading(false);
    }
  };

  const pageVariants = { initial: { opacity: 0, y: 50 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -50 } };
  const bubbles = Array.from({ length: 15 }, (_, i) => i);

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden 
      bg-gradient-to-br from-blue-50 via-white to-blue-100 
      p-4 sm:p-6">

      <Toaster position="top-center" />

      {/* Background Bubbles */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {bubbles.map((i) => (
          <motion.div
            key={i}
            className="absolute bg-blue-300/30 rounded-full mix-blend-multiply filter blur-2xl"
            style={{
              width: Math.random() * 100 + 40,
              height: Math.random() * 100 + 40,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{ y: [0, -40, 0], x: [0, 20, 0], opacity: [0.3, 0.6, 0.3], scale: [1, 1.2, 1] }}
            transition={{ duration: 6 + Math.random() * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 bg-white/40 backdrop-blur-md shadow-xl 
        rounded-2xl p-5 sm:p-8 
        w-full max-w-md sm:max-w-2xl">

        <h2 className="text-xl sm:text-3xl font-semibold mb-4 sm:mb-6 text-center">
          {step === 1 && "Select Your Education Level"}
          {step === 2 && "Area of Specialization"}
          {step === 3 && "Add Your Skills"}
          {step === 4 && "Add Your Experience"}
        </h2>

        <AnimatePresence mode="wait">
          {/* STEP 1 */}
          {step === 1 && (
            <motion.div key="step1" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 max-sm:gap-2">
                {degrees.map((deg) => (
                  <button
                    key={deg}
                    onClick={() => { setSelectedDegree(deg); if (deg !== "Others") setOtherDegree(""); }}
                    className={`py-2 sm:py-3 rounded-xl border-2 text-xs sm:text-sm font-medium transition-all 
                      ${selectedDegree === deg ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-300 hover:border-blue-400"}`}
                  >
                    {deg}
                  </button>
                ))}
              </div>
              {selectedDegree === "Others" && (
                <input
                  type="text"
                  placeholder="Enter your degree"
                  value={otherDegree}
                  onChange={(e) => setOtherDegree(e.target.value)}
                  className="mt-2 w-full border border-gray-300 rounded-full px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              )}
            </motion.div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <motion.div key="step2" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4 }}>
              <input
                type="text"
                placeholder="Enter your Specialization"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full border border-gray-300 rounded-full px-4 py-2 sm:py-3 text-sm sm:text-base focus:ring-2 focus:ring-blue-500"
              />
            </motion.div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <motion.div key="step3" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4 }} className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter a skill"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="flex-grow border border-gray-300 rounded-full px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
                <button onClick={() => { addSkill(skillInput); setSkillInput(""); }} className="bg-blue-600 text-white px-4 py-2 text-xs sm:text-sm rounded-full hover:bg-blue-700 transition">Add</button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {suggestion.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addSkill(s)}
                    className={`py-2 rounded-xl border text-xs sm:text-sm font-medium 
                      ${skills.includes(s) ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-300 hover:border-blue-400"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center">
                  {skills.map((s) => (
                    <span key={s} className="bg-blue-100 text-blue-700 text-xs sm:text-sm px-3 py-1 rounded-full cursor-pointer hover:bg-blue-200"
                      onClick={() => setSkills(skills.filter((sk) => sk !== s))}>{s} ✕</span>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <motion.div key="step4" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4 }} className="space-y-4">
              <input
                type="number"
                placeholder="Years of Experience"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="w-full border border-gray-300 rounded-full px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />

              {Number(years) > 0 && (
                <input
                  type="text"
                  placeholder="Job Title"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full border border-gray-300 rounded-full px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6 sm:mt-8">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="text-gray-600 hover:text-gray-800 text-sm sm:text-base"
            >
              ← Back
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={handleNext}
              className="ml-auto bg-blue-600 text-white py-2 px-5 sm:px-6 rounded-full text-sm hover:bg-blue-700 transition"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={loading}
              className={`ml-auto bg-blue-600 text-white py-2 px-5 sm:px-6 rounded-full text-sm transition 
                ${loading ? "bg-blue-700 cursor-not-allowed" : "hover:bg-blue-800"}`}
            >
              {loading ? "Saving..." : "Finish"}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Suggestion;
