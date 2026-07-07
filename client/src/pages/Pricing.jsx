import { ArrowLeft, Check, Coins } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ThemeToggleButton from "../components/ThemeToggleButton";
import { motion } from "motion/react";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { useTheme } from "../context/ThemeContext";

const plans = [
  {
    key: "free",
    name: "Free",
    price: "₹0",
    credits: 300,
    description: "Perfect to explore Prompt2website",
    features: [
      "AI website generation",
      "Responsive HTML output",
      "Basic animations",
    ],
    popular: false,
    button: "Get Started",
  },
  {
    key: "pro",
    name: "Pro",
    price: "₹499",
    credits: 500,
    description: "For serious creators & freelancers",
    features: ["Everything in Free", "Faster generation", "Edit & regenerate"],
    popular: true,
    button: "Upgrade to Pro",
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: "₹1499",
    credits: 1000,
    description: "For teams & power users",
    features: [
      "Unlimited iterations",
      "Highest priority",
      "Team collaboration",
      "Dedicated support",
    ],
    popular: false,
    button: "Contact Sales",
  },
];
function Pricing() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(null);

  const bgColor = theme === "dark" ? "#050505" : "#ffffff";
  const textColor = theme === "dark" ? "#ffffff" : "#1f2937";
  const gradientOverlay =
    theme === "dark"
      ? "linear-gradient(to right, transparent, transparent)"
      : "linear-gradient(to right, transparent, transparent)";

  const handleBuy = async (planKey) => {
    if (!userData) {
      navigate("/");
      return;
    }
    if (planKey == "free") {
      navigate("/dashboard");
      return;
    }
    setLoading(planKey);
    try {
      const result = await axios.post(
        `${serverUrl}/api/billing`,
        { planType: planKey },
        { withCredentials: true },
      );
      window.location.href = result.data.sessionUrl;
    } catch (error) {
      console.log(error);
      setLoading(null);
    }
  };
  return (
    <div
      className="relative min-h-screen overflow-hidden px-6 pt-16 pb-24 transition-colors duration-300"
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className={`absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-[120px]`}
          style={{
            backgroundColor:
              theme === "dark"
                ? "rgba(99, 102, 241, 0.2)"
                : "rgba(99, 102, 241, 0.1)",
          }}
        />
        <div
          className={`absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-[120px]`}
          style={{
            backgroundColor:
              theme === "dark"
                ? "rgba(147, 51, 234, 0.2)"
                : "rgba(147, 51, 234, 0.1)",
          }}
        />
      </div>

      <div className="relative z-10 mb-8 flex items-center justify-between">
        <button
          className="flex items-center gap-2 text-sm text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white transition"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <ThemeToggleButton />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-4xl mx-auto text-center mb-14"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          {" "}
          Simple, transparent pricing
        </h1>
        <p className="text-gray-600 dark:text-zinc-400 text-lg">
          {" "}
          Buy credits once. Build anytime.
        </p>
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}
            whileHover={{ y: -14, scale: 1.03 }}
            className={`relative rounded-3xl p-8 border backdrop-blur-xl transition-all
              ${
                p.popular
                  ? "border-indigo-500 bg-gradient-to-b from-indigo-500/20 dark:from-indigo-500/20 to-transparent shadow-2xl shadow-indigo-500/30 dark:shadow-indigo-500/30"
                  : "border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-white/5 hover:border-indigo-400 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}
          >
            {p.popular && (
              <span className="absolute top-5 right-5 px-3 py-1 text-xs rounded-full bg-indigo-500 text-white">
                Most Popular
              </span>
            )}

            <h1 className="text-xl font-semibold mb-2">{p.name}</h1>
            <p className="text-gray-600 dark:text-zinc-400 text-sm mb-6">
              {p.description}
            </p>
            <div className="flex items-end gap-1 mb-4">
              <span className="text-4xl font-bold">{p.price}</span>
              <span className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
                /one-time
              </span>
            </div>

            <div className="flex items-center gap-2 mb-8">
              <Coins size={18} className="text-yellow-400" />
              <span className="font-semibold">{p.credits} Credits</span>
            </div>

            <ul className="space-y-3 mb-10">
              {p.features.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-zinc-300"
                >
                  <Check
                    size={16}
                    className="text-green-500 dark:text-green-400"
                  />
                  {f}
                </li>
              ))}
            </ul>

            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={loading}
              onClick={() => handleBuy(p.key)}
              className={`w-full py-3 rounded-xl font-semibold transition text-white
                              ${
                                p.popular
                                  ? "bg-indigo-600 hover:bg-indigo-700"
                                  : "bg-gray-900 dark:bg-white/10 hover:bg-gray-800 dark:hover:bg-white/20 text-gray-900 dark:text-white"
                              } disabled:opacity-60`}
            >
              {loading === p.key ? "Redirecting..." : p.button}
            </motion.button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Pricing;
