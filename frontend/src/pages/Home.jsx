import React, { useContext, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { UserDataContext } from "../context/UserContext";
import axios from "axios";

const Home = () => {
  const { userData, selectedImage, logout } = useContext(UserDataContext);
  const navigate = useNavigate();

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [assistantReply, setAssistantReply] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);

  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!userData) {
      navigate("/signin");
    }
  }, [userData, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate("/signin");
  };

  const speak = (text) => {
    if (!window.speechSynthesis) return;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const sendPromptToGemini = async (promptText) => {
    if (!promptText) return;

    setLoadingReply(true);

    try {
      const res = await axios.get("http://localhost:8000", {
        params: { prompt: promptText },
      });

      let reply = "";
      const d = res?.data;

      if (!d) reply = "No response";
      else if (typeof d === "string") reply = d;
      else if (d.candidates && d.candidates[0]?.content?.parts?.[0]?.text) {
        reply = d.candidates[0].content.parts[0].text;
      } else if (d.text) reply = d.text;
      else reply = JSON.stringify(d);

      setAssistantReply(reply);
      speak(reply);
    } catch (error) {
      console.log(error);
      setAssistantReply("Failed to connect with AI");
    }

    setLoadingReply(false);
  };

  const runJarvisCommand = (text) => {
    const command = text.toLowerCase();

    if (command.includes("open youtube")) {
      speak("Opening YouTube");
      window.open("https://youtube.com", "_blank");
      return;
    }

    if (command.includes("open google")) {
      speak("Opening Google");
      window.open("https://google.com", "_blank");
      return;
    }

    if (command.includes("open github")) {
      speak("Opening GitHub");
      window.open("https://github.com", "_blank");
      return;
    }

    if (command.includes("search")) {
      const query = command.replace("search", "");
      speak("Searching Google");
      window.open(`https://www.google.com/search?q=${query}`, "_blank");
      return;
    }

    if (command.includes("youtube")) {
      const query = command.replace("youtube", "");
      speak("Searching YouTube");
      window.open(
        `https://www.youtube.com/results?search_query=${query}`,
        "_blank"
      );
      return;
    }

    if (command.includes("time")) {
      const time = new Date().toLocaleTimeString();
      setAssistantReply(`Current time is ${time}`);
      speak(`Current time is ${time}`);
      return;
    }

    if (command.includes("date")) {
      const date = new Date().toDateString();
      setAssistantReply(`Today is ${date}`);
      speak(`Today is ${date}`);
      return;
    }

    if (command.includes("joke")) {
      const jokes = [
        "Why do programmers hate nature? Too many bugs.",
        "Why did the computer show up at work late? It had a hard drive.",
        "Why do Java developers wear glasses? Because they don't see sharp.",
      ];

      const joke = jokes[Math.floor(Math.random() * jokes.length)];

      setAssistantReply(joke);
      speak(joke);
      return;
    }

    if (command.includes("calculate")) {
      try {
        const exp = command.replace("calculate", "");
        const result = eval(exp);

        setAssistantReply(`Answer is ${result}`);
        speak(`Answer is ${result}`);
      } catch {
        speak("Sorry I cannot calculate that");
      }
      return;
    }

    if (command.includes("weather")) {
      speak("Showing weather");
      window.open("https://www.google.com/search?q=weather", "_blank");
      return;
    }

    sendPromptToGemini(text);
  };

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = true;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onresult = (event) => {
      const text = event.results[event.results.length - 1][0].transcript;

      setTranscript(text);
      runJarvisCommand(text);
    };

    recognition.onerror = (event) => {
      console.log(event.error);
      // Provide clearer user guidance when permission is denied
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        alert(
          "Speech recognition error: permission denied. Please allow microphone access in your browser (click the lock icon → Site settings → Allow microphone), then reload the page."
        );
      }

      setListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = async () => {
    const rec = recognitionRef.current;

    if (!rec) return;

    try {
      // If Permissions API is available, check microphone permission first
      try {
        if (navigator.permissions && navigator.permissions.query) {
          const p = await navigator.permissions.query({ name: "microphone" });
          if (p.state === "denied") {
            alert(
              "Microphone access is blocked for this site. Please allow microphone in browser/site settings (click the lock icon in the address bar)."
            );
            return;
          }
        }
      } catch (permErr) {
        // ignore permission API errors and continue to prompt via getUserMedia
        console.log("Permissions API check failed:", permErr);
      }

      // Trigger browser permission prompt (or succeed if already allowed)
      await navigator.mediaDevices.getUserMedia({ audio: true });

      setTranscript("");
      setAssistantReply("");

      rec.start();
    } catch (err) {
      console.log(err);
      // Provide explicit guidance for common permission errors
      if (err && (err.name === "NotAllowedError" || err.name === "SecurityError")) {
        alert(
          "Microphone permission denied. Click the lock icon in the address bar → Site settings → Allow Microphone, then reload the page."
        );
      } else {
        alert("Could not access microphone: " + (err.message || err.name));
      }
    }
  };

  const stopListening = () => {
    const rec = recognitionRef.current;

    if (rec) {
      rec.stop();
    }

    setListening(false);
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-t from-black to-[#030335] px-4">
      <h1 className="text-4xl font-bold text-white mb-4">Welcome Home</h1>

      {selectedImage ? (
        <img
          src={selectedImage}
          alt="assistant"
          className="w-[200px] h-[300px] rounded-2xl object-cover mb-4 border-2 border-blue-500"
        />
      ) : (
        <div className="w-[200px] h-[300px] bg-gray-700 rounded-2xl flex items-center justify-center text-white">
          No Image
        </div>
      )}

      <p className="text-white text-2xl mb-6">
        Name: {userData?.assistantName || "Your Assistant"}
      </p>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => navigate("/customize")}
          className="px-6 py-3 bg-blue-500 text-white rounded-full"
        >
          Customize
        </button>

        <button
          onClick={handleLogout}
          className="px-6 py-3 bg-red-500 text-white rounded-full"
        >
          Logout
        </button>
      </div>

      <div className="w-full max-w-md bg-white/5 p-6 rounded-lg border border-white/10 text-white">
        <h2 className="text-2xl mb-3">Voice Assistant</h2>

        {!listening ? (
          <button
            onClick={startListening}
            className="px-4 py-2 bg-green-500 rounded-full"
          >
            Start Listening
          </button>
        ) : (
          <button
            onClick={stopListening}
            className="px-4 py-2 bg-yellow-500 rounded-full"
          >
            Stop
          </button>
        )}

        <div className="mt-4">
          <div className="text-gray-300">Transcript</div>
          <div className="bg-black/30 p-2 rounded mt-1 min-h-[40px]">
            {transcript || "—"}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-gray-300">Assistant Reply</div>
          <div className="bg-black/30 p-2 rounded mt-1 min-h-[40px]">
            {loadingReply ? "Thinking..." : assistantReply || "—"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

