import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { User, GraduationCap, Briefcase, Star } from "lucide-react";

const ProfileCard = () => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    try {
      const stored = Cookies.get("careerProfile");
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Invalid cookie:", err);
    }
  }, []);

  if (!profile) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-600 text-center px-4">
        No profile data found.
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="
          relative w-full 
          max-w-sm sm:max-w-md md:max-w-lg 
          bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100
        "
      >
        {/* Banner */}
        <div className="h-24 sm:h-28 md:h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>

        {/* Profile Avatar */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="
            w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28
            bg-white rounded-full shadow-lg border-4 border-white
            -mt-10 sm:-mt-12 md:-mt-14
            mx-auto flex items-center justify-center
          "
        >
          <User
            size={40}
            className="text-indigo-600 sm:text-indigo-700 md:text-indigo-700"
          />
        </motion.div>

        {/* Content */}
        <div className="px-4 sm:px-6 md:px-8 pb-8 text-center mt-2">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800">
            {profile?.name}
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm md:text-base">
            Career Profile Summary
          </p>

          {/* Details */}
          <div className="mt-6 space-y-4 text-left">
            {/* Degree */}
            <div className="flex items-start gap-3">
              <GraduationCap className="text-blue-600 w-5 h-5 sm:w-6 sm:h-6" />
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Degree</p>
                <p className="font-medium text-sm sm:text-base">
                  {profile.degree}
                </p>
              </div>
            </div>

            {/* Specialization */}
            <div className="flex items-start gap-3">
              <Star className="text-blue-600 w-5 h-5 sm:w-6 sm:h-6" />
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Specialization</p>
                <p className="font-medium text-sm sm:text-base">
                  {profile.specialization}
                </p>
              </div>
            </div>

            {/* Experience */}
            <div className="flex items-start gap-3">
              <Briefcase className="text-blue-600 w-5 h-5 sm:w-6 sm:h-6" />
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Experience</p>
                <p className="font-medium text-sm sm:text-base">
                  {profile.experience} years — {profile.jobRole}
                </p>
              </div>
            </div>

            {/* Skills */}
            <div>
              <p className="text-xs sm:text-sm text-gray-500 mb-1">Skills</p>
              <div className="flex flex-wrap gap-2">
                {profile.skills?.map((skill, i) => (
                  <span
                    key={i}
                    className="
                      px-3 py-1 rounded-full text-xs sm:text-sm 
                      bg-blue-100 text-blue-700
                    "
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Button */}
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="
              mt-6 w-full
              bg-blue-600 text-white 
              py-2 rounded-xl 
              hover:bg-blue-700 
              transition 
              text-sm sm:text-base
            "
          >
            Back to Dashboard
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileCard;
