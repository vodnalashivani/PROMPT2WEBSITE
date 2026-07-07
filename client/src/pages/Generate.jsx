import { ArrowLeft } from "lucide-react";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import ThemeToggleButton from "../components/ThemeToggleButton";
import { useTheme } from "../context/ThemeContext";

const PHASES = [
  "Analyzing your idea…",
  "Designing layout & structure…",
  "Writing HTML & CSS…",
  "Adding animations & interactions…",
  "Final quality checks…",
];
function Generate() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [error, setError] = useState("");

  const bgColor = theme === "dark" ? "#050505" : "#f9fafb";
  const textColor = theme === "dark" ? "#ffffff" : "#1f2937";
  const headerBg =
    theme === "dark" ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.8)";
  const borderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";

  const handleGenerateWebsite = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/website/generate`,
        { prompt },
        { withCredentials: true },
      );
      console.log("✅ Generation response:", result.data);

      const websiteId = result.data?.data?.websiteId;
      if (
        !websiteId ||
        typeof websiteId !== "string" ||
        websiteId === "undefined"
      ) {
        console.error("❌ Invalid websiteId in response:", {
          websiteId,
          type: typeof websiteId,
          fullResponse: result.data,
        });
        setError("Failed to get website ID from server response");
        setLoading(false);
        return;
      }

      if (websiteId.trim().length === 0) {
        console.error("❌ websiteId is empty");
        setError("Server returned empty website ID");
        setLoading(false);
        return;
      }

      console.log(`✅ Valid websiteId received: ${websiteId}`);
      console.log(`🎯 Navigating to /editor/${websiteId}`);
      setProgress(100);
      setLoading(false);
      navigate(`/editor/${websiteId}`);
    } catch (error) {
      setLoading(false);
      console.error("❌ Generation error:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "something went wrong",
      );
    }
  };

  useEffect(() => {
    if (!loading) {
      setPhaseIndex(0);
      setProgress(0);
      return;
    }

    let value = 0;
    let phase = 0;

    const interval = setInterval(() => {
      const increment =
        value < 20
          ? Math.random() * 1.5
          : value < 60
            ? Math.random() * 1.2
            : Math.random() * 0.6;
      value += increment;

      if (value >= 93) value = 93;

      phase = Math.min(
        Math.floor((value / 100) * PHASES.length),
        PHASES.length - 1,
      );

      setProgress(Math.floor(value));
      setPhaseIndex(phase);
    }, 1200);

    return () => clearInterval(interval);
  }, [loading]);

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
    >
      <div
        className="sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300"
        style={{
          backgroundColor: headerBg,
          borderBottomColor: borderColor,
        }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-lg font-semibold">
              Prompt<span className="text-gray-500 dark:text-zinc-300">2</span>
              <span className="text-gray-500 dark:text-zinc-300">website</span>
            </h1>
          </div>
          <ThemeToggleButton />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-5 leading-tight">
            Build Websites with
            <span className="block bg-linear-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Real AI Power
            </span>
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            ✨ Watch as your ideas transform into beautiful, production-ready
            code in real-time. No templates. No compromises. Pure AI magic.
          </p>
        </motion.div>
        <div className="mb-14">
          <h1 className="text-xl font-semibold mb-2">Describe your website</h1>
          <div className="relative">
            <textarea
              onChange={(e) => setPrompt(e.target.value)}
              value={prompt}
              placeholder="Describe your website in detail..."
              className="w-full h-56 p-6 rounded-3xl bg-gray-100 dark:bg-black/60 border border-gray-300 dark:border-white/10 outline-none resize-none text-sm leading-relaxed focus:ring-2 focus:ring-gray-400 dark:focus:ring-white/20 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-zinc-400"
            ></textarea>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-500 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleGenerateWebsite}
            disabled={!prompt.trim() && loading}
            className={`px-14 py-4 rounded-2xl font-semibold text-lg ${
              prompt.trim() && !loading
                ? "bg-gray-900 dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
                : "bg-gray-200 dark:bg-white/20 text-gray-600 dark:text-zinc-400 cursor-not-allowed"
            }`}
          >
            Generate Website
          </motion.button>
        </div>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-xl mx-auto mt-12"
          >
            <div className="flex justify-between mb-2 text-xs text-gray-600 dark:text-zinc-400">
              <span>{PHASES[phaseIndex]}</span>
              <span>{progress}%</span>
            </div>

            <div className="h-2 w-full bg-gray-300 dark:bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-gray-900 dark:from-white to-gray-700 dark:to-zinc-300"
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.8 }}
              />
            </div>

            <div className="text-center text-xs text-gray-600 dark:text-zinc-400 mt-4">
              <span className="text-gray-900 dark:text-white font-medium animate-pulse">
                🚀 Creating something extraordinary...
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Generate;
