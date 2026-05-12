import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { authApi } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authApi.isAuthenticated()) navigate("/");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await authApi.login(username, password);
      navigate("/");
    } catch (err: any) {
      console.error("Login Error Full:", err);
      setError("Erro Real: " + (err.message || String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[#1B3A4B] flex-col justify-between p-12">
                <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4CAF82] to-[#3a8f68] shadow-lg flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <span className="text-white text-3xl font-extrabold tracking-tight">
            EvoBlast <span className="text-[#4CAF82] font-normal">Health</span>
          </span>
        </div>

        <div>
          <h1 className="text-white text-5xl font-bold leading-tight mb-6">
            Monitor your health,<br />every single day.
          </h1>
          <p className="text-[#627B87] text-xl max-w-md">
            Track heart rate, sleep, steps and SpO₂ from your wearable in one place.
          </p>
        </div>
        <div></div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4CAF82] to-[#3a8f68] flex items-center justify-center shadow-md">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <span className="text-[#1B3A4B] text-2xl font-extrabold tracking-tight">
              EvoBlast <span className="text-[#4CAF82] font-normal">Health</span>
            </span>
          </div>

          <h2 className="text-[#1B3A4B] text-3xl font-bold mb-2">Welcome back!</h2>
          <p className="text-[#627B87] mb-8">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-[#1B3A4B] mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                className="w-full px-4 py-3.5 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all bg-gray-50/50 hover:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1B3A4B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-3.5 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all bg-gray-50/50 hover:bg-white"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#1B3A4B] text-white py-3.5 rounded-xl font-bold text-lg hover:bg-[#2a5268] active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2 shadow-sm"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-center text-[#627B87] text-sm mt-8">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#4CAF82] font-bold hover:underline transition-all">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}