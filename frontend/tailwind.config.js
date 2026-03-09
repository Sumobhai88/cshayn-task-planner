import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        mist: "#f2efe9",
        ink: "#1f2937",
        ocean: "#0f766e",
        coral: "#f97316"
      },
      fontFamily: {
        heading: ["'Space Grotesk'", "sans-serif"],
        body: ["'IBM Plex Sans'", "sans-serif"]
      },
      keyframes: {
        liftIn: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        liftIn: "liftIn 0.5s ease-out"
      }
    }
  },
  daisyui: {
    themes: [
      {
        smarttask: {
          primary: "#0f766e",
          secondary: "#f97316",
          accent: "#2dd4bf",
          neutral: "#1f2937",
          "base-100": "#f8fafc",
          info: "#0ea5e9",
          success: "#22c55e",
          warning: "#f59e0b",
          error: "#ef4444"
        }
      }
    ]
  },
  plugins: [daisyui]
};
