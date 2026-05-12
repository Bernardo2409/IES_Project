import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { authApi } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    birthDate: "",
  });
  const [consentTerms, setConsentTerms] = useState(false);
  const [consentEmergency, setConsentEmergency] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!consentTerms || !consentEmergency) {
      setError("You must accept both consent checkboxes to continue.");
      return;
    }

    setIsLoading(true);
    try {
      await authApi.register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        username: form.username,
        password: form.password,
        birthDate: form.birthDate,
      });
      navigate("/login");
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = consentTerms && consentEmergency && !isLoading;

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1B3A4B] flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#4CAF82] flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <span className="text-white font-semibold text-lg">EvoBlast Health</span>
        </div>

        <div>
          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Start your health<br />journey today.
          </h1>
          <p className="text-[#627B87] text-lg">
            Join thousands of users tracking their well-being with EvoBlast.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {[
            { text: "Real-time biometric monitoring" },
            { text: "Automated emergency alerts" },
            { text: "Monthly health recaps" },
            { text: "Sleep quality analysis" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-[#4CAF82] flex items-center justify-center shrink-0">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span className="text-[#A0B4BE] text-sm">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-md py-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-full bg-[#4CAF82] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <span className="text-[#1B3A4B] font-semibold text-lg">EvoBlast Health</span>
          </div>

          <h2 className="text-[#1B3A4B] text-3xl font-bold mb-2">Create account</h2>
          <p className="text-[#627B87] mb-8">Fill in your details to get started</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1B3A4B] mb-1">First name</label>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Last name</label>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="johndoe"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Date of birth</label>
              <input
                type="date"
                name="birthDate"
                value={form.birthDate}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 8 characters"
                required
                minLength={8}
                className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B3A4B] mb-1">Confirm password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] placeholder-[#A0B4BE] focus:outline-none focus:border-[#4CAF82] focus:ring-2 focus:ring-[#4CAF82]/20 transition-all"
              />
            </div>

            {/* Consent checkboxes */}
            <div className="flex flex-col gap-3 mt-1 p-4 bg-[#F8FAFB] rounded-xl border border-[#E0E9ED]">
              <p className="text-xs font-semibold text-[#627B87] uppercase tracking-wide mb-1">Privacy & Consent</p>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  id="consent-terms"
                  type="checkbox"
                  checked={consentTerms}
                  onChange={(e) => setConsentTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#4CAF82] cursor-pointer shrink-0"
                />
                <span className="text-sm text-[#3D5A67] leading-snug">
                  I agree to the{" "}
                  <span className="text-[#4CAF82] font-medium">Terms & Conditions</span> and{" "}
                  <span className="text-[#4CAF82] font-medium">Privacy Policy</span>, including the
                  collection and storage of my biometric data.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  id="consent-emergency"
                  type="checkbox"
                  checked={consentEmergency}
                  onChange={(e) => setConsentEmergency(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#4CAF82] cursor-pointer shrink-0"
                />
                <span className="text-sm text-[#3D5A67] leading-snug">
                  I confirm my emergency contact has been informed and agrees to receive{" "}
                  <span className="font-medium">automated health alerts</span> on my behalf.
                </span>
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full bg-[#1B3A4B] text-white py-3 rounded-xl font-semibold hover:bg-[#2a5268] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isLoading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center text-[#627B87] text-sm mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-[#4CAF82] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
