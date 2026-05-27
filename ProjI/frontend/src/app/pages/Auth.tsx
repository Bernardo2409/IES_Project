import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authApi } from "../api";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User as UserIcon, 
  ShieldCheck,
  Chrome,
  ArrowLeft
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { motion, AnimatePresence } from "motion/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [activeTab, setActiveTab] = useState<"login" | "register">(
    location.pathname === "/register" ? "register" : "login"
  );

  useEffect(() => {
    setActiveTab(location.pathname === "/register" ? "register" : "login");
  }, [location.pathname]);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regForm, setRegForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    birthDate: "",
  });
  const [termsAccepted, setRegTermsAccepted] = useState(false);

  useEffect(() => {
    if (authApi.isAuthenticated()) navigate("/");
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await authApi.login(loginUsername, loginPassword);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const newFieldErrors: Record<string, string> = {};

    if (regForm.password !== regForm.confirmPassword) {
      newFieldErrors.confirmPassword = "Passwords do not match.";
    }
    if (regForm.password.length < 6) {
      newFieldErrors.password = "Password must be at least 6 characters long.";
    }
    if (!regForm.password.trim()) {
      newFieldErrors.password = "Password is required.";
    }
    if (!termsAccepted) {
      setError("Please accept the terms of service.");
    }

    // Validation for birth date (minimum 9 years old)
    const birthDateObj = new Date(regForm.birthDate);
    const today = new Date();
    let age = today.getFullYear() - birthDateObj.getFullYear();
    const monthDiff = today.getMonth() - birthDateObj.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
      age--;
    }

    if (age < 9) {
      newFieldErrors.birthDate = "You must be at least 9 years old.";
    }

    if (birthDateObj > today) {
      newFieldErrors.birthDate = "Birth date cannot be in the future.";
    }

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      return;
    }

    if (!termsAccepted) return;

    // No need to split anymore, we have separate fields
    const { firstName, lastName } = regForm;

    setIsLoading(true);
    try {
      await authApi.register({
        firstName,
        lastName,
        email: regForm.email,
        username: regForm.username,
        password: regForm.password,
        birthDate: regForm.birthDate,
      });
      setActiveTab("login");
      setError("");
      // Clear form
      setRegForm({
        firstName: "",
        lastName: "",
        email: "",
        username: "",
        password: "",
        confirmPassword: "",
        birthDate: "",
      });
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.setCustomValidity("");
    setRegForm({ ...regForm, [e.target.name]: e.target.value });
  };

  const handleInvalid = (e: React.InvalidEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    
    // Prevent infinite loop from reportValidity
    if (target.dataset.customInvalid) return;
    
    e.preventDefault();
    target.dataset.customInvalid = "true";
    
    // Clear to get native validity state
    target.setCustomValidity("");
    
    if (target.validity.valueMissing) {
      target.setCustomValidity("Please fill out this field.");
    } else if (target.type === "email" && target.validity.typeMismatch) {
      target.setCustomValidity(`Please include an '@' in the email address. '${target.value}' is missing an '@'.`);
    } else if (target.validity.tooShort) {
      target.setCustomValidity(`Please use at least ${target.minLength} characters.`);
    } else {
      target.setCustomValidity("Please fill out this field correctly.");
    }
    
    // Only show the tooltip for the first invalid element in the form
    const form = target.form;
    const firstInvalid = form ? form.querySelector(':invalid') : null;
    if (!form || firstInvalid === target) {
      target.reportValidity();
    }
    
    delete target.dataset.customInvalid;
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-['Inter',sans-serif]">
      {/* Background Pattern - Subtle Fluid Health Visualization */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.05] overflow-hidden">
        <svg width="100%" height="100%" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,500 C150,400 350,600 500,500 C650,400 850,600 1000,500" stroke="#98D17B" strokeWidth="2" fill="none" />
          <path d="M0,600 C150,500 350,700 500,600 C650,500 850,700 1000,600" stroke="#98D17B" strokeWidth="2" fill="none" />
          <path d="M0,400 C150,300 350,500 500,400 C650,300 850,500 1000,400" stroke="#98D17B" strokeWidth="2" fill="none" />
          <path d="M100,200 Q250,100 400,200 T700,200" stroke="#98D17B" strokeWidth="1" fill="none" />
          <path d="M200,800 Q350,700 500,800 T800,800" stroke="#98D17B" strokeWidth="1" fill="none" />
        </svg>
      </div>

      {/* Header / Logo - Positioned outside central card */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-8 left-8 flex items-center z-10"
      >
        <button 
          onClick={() => navigate("/")}
          className="flex items-center gap-3 p-2 hover:bg-[#E9ECEF]/50 rounded-2xl transition-all group"
          aria-label="Back to landing page"
        >
          <div className="p-2 bg-[#F8F9FA] group-hover:bg-[#E9ECEF] rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-[#6C757D]" />
          </div>
          <img src="/logo.png" alt="EvoBlast Logo" className="w-10 h-10 object-contain" />
          <span className="text-[24px] font-bold text-[#333333] tracking-tight">EvoBlast</span>
        </button>
      </motion.div>

      {/* Central Card Container */}
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[480px] bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-[#F1F3F5] overflow-hidden transition-all duration-500"
        >
          
          {/* Tab System */}
          <div className="flex border-b border-[#F1F3F5]">
            <button
              onClick={() => { setActiveTab("login"); setError(""); }}
              className={`flex-1 py-6 text-sm font-bold tracking-wider uppercase transition-all relative ${
                activeTab === "login" ? "text-[#333333]" : "text-[#A0B4BE] hover:text-[#333333]"
              }`}
            >
              Sign In
              {activeTab === "login" && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 w-full h-[3px] bg-[#98D17B]" 
                />
              )}
            </button>
            <button
              onClick={() => { setActiveTab("register"); setError(""); }}
              className={`flex-1 py-6 text-sm font-bold tracking-wider uppercase transition-all relative ${
                activeTab === "register" ? "text-[#333333]" : "text-[#A0B4BE] hover:text-[#333333]"
              }`}
            >
              Create Account
              {activeTab === "register" && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 w-full h-[3px] bg-[#98D17B]" 
                />
              )}
            </button>
          </div>

          <div className="p-10">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-2xl flex items-center gap-3 overflow-hidden"
                >
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {activeTab === "login" ? (
                <motion.div 
                  key="login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-[#333333] mb-1">Welcome Back</h2>
                    <p className="text-[#6C757D] text-sm">Log in to your health dashboard</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Username</label>
                      <div className="relative group">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A0B4BE] group-focus-within:text-[#98D17B] transition-colors" />
                        <input
                          type="text"
                          required
                          onInvalid={handleInvalid}
                          value={loginUsername}
                          onChange={(e) => { e.target.setCustomValidity(""); setLoginUsername(e.target.value); }}
                          placeholder="Username"
                          className="w-full pl-12 pr-4 py-4 bg-[#F8F9FA] border border-[#E9ECEF] rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-[#333333]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center ml-1">
                        <label className="text-[13px] font-semibold text-[#6C757D]">Password</label>
                        <button type="button" className="text-[12px] font-bold text-[#98D17B] hover:underline focus:outline-none focus:ring-2 focus:ring-[#98D17B]/20 rounded-lg px-1">Forgot password?</button>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A0B4BE] group-focus-within:text-[#98D17B] transition-colors" />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          onInvalid={handleInvalid}
                          value={loginPassword}
                          onChange={(e) => { e.target.setCustomValidity(""); setLoginPassword(e.target.value); }}
                          placeholder="••••••••"
                          className="w-full pl-12 pr-12 py-4 bg-[#F8F9FA] border border-[#E9ECEF] rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-[#333333]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A0B4BE] hover:text-[#6C757D] focus:outline-none focus:text-[#98D17B]"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-7 bg-[#98D17B] hover:bg-[#86c06a] text-white rounded-2xl font-bold text-base shadow-[0_10px_25px_rgba(152,209,123,0.3)] transition-all active:scale-[0.97] focus:ring-4 focus:ring-[#98D17B]/30 mt-4"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          SIGNING IN...
                        </div>
                      ) : (
                        "SIGN IN"
                      )}
                    </Button>
                  </form>
                </motion.div>
              ) : (
                <motion.div 
                  key="register"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-[#333333] mb-1">Create Account</h2>
                    <p className="text-[#6C757D] text-sm">Join the EvoBlast health community</p>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">First Name</label>
                        <div className="relative group">
                          <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B4BE] group-focus-within:text-[#98D17B]" />
                          <input
                            type="text"
                            name="firstName"
                            required
                            onInvalid={handleInvalid}
                            value={regForm.firstName}
                            onChange={handleRegChange}
                            placeholder="John"
                            className={`w-full pl-11 pr-4 py-3 bg-[#F8F9FA] border ${fieldErrors.firstName ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                          />
                        </div>
                        {fieldErrors.firstName && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.firstName}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Last Name</label>
                        <div className="relative group">
                          <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B4BE] group-focus-within:text-[#98D17B]" />
                          <input
                            type="text"
                            name="lastName"
                            required
                            onInvalid={handleInvalid}
                            value={regForm.lastName}
                            onChange={handleRegChange}
                            placeholder="Doe"
                            className={`w-full pl-11 pr-4 py-3 bg-[#F8F9FA] border ${fieldErrors.lastName ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                          />
                        </div>
                        {fieldErrors.lastName && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.lastName}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Email Address</label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B4BE] group-focus-within:text-[#98D17B]" />
                        <input
                          type="email"
                          name="email"
                          required
                          onInvalid={handleInvalid}
                          value={regForm.email}
                          onChange={handleRegChange}
                          placeholder="john@example.com"
                          className={`w-full pl-11 pr-4 py-3 bg-[#F8F9FA] border ${fieldErrors.email ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                        />
                      </div>
                      {fieldErrors.email && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.email}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Username</label>
                        <input
                          type="text"
                          name="username"
                          required
                          onInvalid={handleInvalid}
                          value={regForm.username}
                          onChange={handleRegChange}
                          placeholder="johndoe"
                          className={`w-full px-4 py-3 bg-[#F8F9FA] border ${fieldErrors.username ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                        />
                        {fieldErrors.username && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.username}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Date of Birth</label>
                        <input
                          type="date"
                          name="birthDate"
                          required
                          onInvalid={handleInvalid}
                          max={new Date(new Date().getFullYear() - 9, new Date().getMonth(), new Date().getDate()).toISOString().split('T')[0]}
                          value={regForm.birthDate}
                          onChange={handleRegChange}
                          className={`w-full px-4 py-3 bg-[#F8F9FA] border ${fieldErrors.birthDate ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                        />
                        {fieldErrors.birthDate && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.birthDate}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Create Password</label>
                        <input
                          type="password"
                          name="password"
                          required
                          onInvalid={handleInvalid}
                          minLength={6}
                          value={regForm.password}
                          onChange={handleRegChange}
                          placeholder="••••••••"
                          className={`w-full px-4 py-3 bg-[#F8F9FA] border ${fieldErrors.password ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                        />
                        {fieldErrors.password && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.password}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#6C757D] ml-1">Confirm Password</label>
                        <input
                          type="password"
                          name="confirmPassword"
                          required
                          onInvalid={handleInvalid}
                          minLength={6}
                          value={regForm.confirmPassword}
                          onChange={handleRegChange}
                          placeholder="••••••••"
                          className={`w-full px-4 py-3 bg-[#F8F9FA] border ${fieldErrors.confirmPassword ? 'border-red-400' : 'border-[#E9ECEF]'} rounded-2xl focus:outline-none focus:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/10 focus:bg-white transition-all text-sm`}
                        />
                        {fieldErrors.confirmPassword && <p className="text-[11px] text-red-500 ml-1">{fieldErrors.confirmPassword}</p>}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 mt-2 ml-1">
                      <Checkbox 
                        id="terms" 
                        checked={termsAccepted} 
                        onCheckedChange={(checked) => setRegTermsAccepted(checked as boolean)}
                        className="mt-1 border-[#E9ECEF] data-[state=checked]:bg-[#98D17B] data-[state=checked]:border-[#98D17B] focus:ring-4 focus:ring-[#98D17B]/20 transition-all"
                      />
                      <label htmlFor="terms" className="text-[13px] text-[#6C757D] leading-snug cursor-pointer">
                        I accept the{" "}
                        <Dialog>
                          <DialogTrigger asChild>
                            <button type="button" className="text-[#98D17B] font-bold hover:underline focus:outline-none focus:ring-2 focus:ring-[#98D17B]/20 rounded px-1">Terms & Conditions</button>
                          </DialogTrigger>
                          <DialogContent className="max-w-[600px] max-h-[80vh] overflow-y-auto rounded-[24px]">
                            <DialogHeader>
                              <DialogTitle className="text-2xl font-bold text-[#333333] mb-4">Terms & Conditions</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 text-[#6C757D] text-sm leading-relaxed">
                              <p className="font-bold text-[#333333]">Last Updated: May 12, 2026</p>
                              
                              <h3 className="font-bold text-[#333333]">1. Introduction</h3>
                              <p>Welcome to EvoBlast. By accessing our platform, you agree to be bound by these Terms and Conditions. Our platform is designed to help you track and improve your health metrics through data visualization and insights.</p>
                              
                              <h3 className="font-bold text-[#333333]">2. Use of the Service</h3>
                              <p>You agree to use the service only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else's use and enjoyment of the service.</p>
                              
                              <h3 className="font-bold text-[#333333]">3. Privacy and Data Protection</h3>
                              <p>Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your personal health data. By using EvoBlast, you consent to the collection and use of this information as set forth in our Privacy Policy.</p>
                              
                              <h3 className="font-bold text-[#333333]">4. User Account</h3>
                              <p>To use certain features of the service, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
                              
                              <h3 className="font-bold text-[#333333]">5. Medical Disclaimer</h3>
                              <p>EvoBlast is a health tracking platform and does not provide medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.</p>
                              
                              <h3 className="font-bold text-[#333333]">6. Limitation of Liability</h3>
                              <p>EvoBlast shall not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly.</p>
                              
                              <h3 className="font-bold text-[#333333]">7. Changes to Terms</h3>
                              <p>We reserve the right to modify these terms at any time. We will notify you of any changes by posting the new terms on this page.</p>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </label>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-7 bg-[#98D17B] hover:bg-[#86c06a] text-white rounded-2xl font-bold text-base shadow-[0_10px_25px_rgba(152,209,123,0.3)] transition-all active:scale-[0.97] focus:ring-4 focus:ring-[#98D17B]/30 mt-6"
                    >
                      {isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="p-8 text-center text-[12px] text-[#A0B4BE] font-medium">
        © 2026 EvoBlast Health Platform. All rights reserved.
      </div>
    </div>
  );
}
