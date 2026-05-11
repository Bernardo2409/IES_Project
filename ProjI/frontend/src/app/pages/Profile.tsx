import { useState, useEffect } from "react";
import { getAuthenticatedUser, userApi, User } from "../api";

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = getAuthenticatedUser();
      if (currentUser) {
        const fullProfile = await userApi.getUserById(currentUser.id);
        if (fullProfile) {
          setUser(fullProfile);
          setFormData({
            firstName: fullProfile.firstName,
            lastName: fullProfile.lastName,
            weekly_steps_goal: fullProfile.weekly_steps_goal,
            weekly_calories_goal: fullProfile.weekly_calories_goal,
            weekly_active_minutes_goal: fullProfile.weekly_active_minutes_goal,
          });
        }
      }
    };
    loadUser();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const payload = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: user.email,
        birth_date: user.birthDate,
        weekly_steps_goal: formData.weekly_steps_goal,
        weekly_calories_goal: formData.weekly_calories_goal,
        weekly_active_minutes_goal: formData.weekly_active_minutes_goal,
      };

      const updated = await userApi.updateUser(user.id, payload);
      if (updated) {
        setUser({ ...user, ...formData });
        setIsEditing(false);
        setMessage({ type: "success", text: "Profile updated successfully!" });
        
        // Update local storage so the navbar reflects changes immediately
        const currentUserData = getAuthenticatedUser();
        if (currentUserData) {
          localStorage.setItem("current_user", JSON.stringify({ ...currentUserData, ...formData }));
          window.dispatchEvent(new Event("userChanged"));
        }
      } else {
        setMessage({ type: "error", text: "Failed to update profile." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred while updating." });
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-[#627B87]">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1B3A4B]">My Profile</h1>
        <p className="text-[#627B87] mt-2">Manage your personal information and health goals.</p>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl mb-6 font-medium ${message.type === 'success' ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-3xl p-8 border border-[#E0E9ED] shadow-sm">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-[#E0E9ED]">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#1B3A4B] to-[#4CAF82] flex items-center justify-center text-3xl text-white font-bold shadow-lg">
            {`${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`.toUpperCase() || "?"}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1B3A4B]">{user.firstName} {user.lastName}</h2>
            <p className="text-[#627B87]">{user.email}</p>
            <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-sm font-semibold">
              Active Member
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Personal Details */}
            <div>
              <h3 className="text-lg font-bold text-[#1B3A4B] mb-4 flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                Personal Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName || ""}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] focus:outline-none focus:border-[#4CAF82] disabled:bg-[#F8FAFB] disabled:text-[#627B87] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName || ""}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] focus:outline-none focus:border-[#4CAF82] disabled:bg-[#F8FAFB] disabled:text-[#627B87] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] bg-[#F8FAFB] text-[#627B87] cursor-not-allowed"
                    title="Email cannot be changed"
                  />
                </div>
              </div>
            </div>

            {/* Health Goals */}
            <div>
              <h3 className="text-lg font-bold text-[#1B3A4B] mb-4 flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                Weekly Health Goals
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">Steps Goal</label>
                  <input
                    type="number"
                    name="weekly_steps_goal"
                    value={formData.weekly_steps_goal || ""}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] focus:outline-none focus:border-[#4CAF82] disabled:bg-[#F8FAFB] disabled:text-[#627B87] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">Calories Goal</label>
                  <input
                    type="number"
                    name="weekly_calories_goal"
                    value={formData.weekly_calories_goal || ""}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] focus:outline-none focus:border-[#4CAF82] disabled:bg-[#F8FAFB] disabled:text-[#627B87] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#627B87] mb-1">Active Minutes Goal</label>
                  <input
                    type="number"
                    name="weekly_active_minutes_goal"
                    value={formData.weekly_active_minutes_goal || ""}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] text-[#1B3A4B] focus:outline-none focus:border-[#4CAF82] disabled:bg-[#F8FAFB] disabled:text-[#627B87] transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E0E9ED] flex justify-end gap-4">
            {!isEditing ? (
              <button
                type="button"
                onClick={(e) => { e.preventDefault(); setIsEditing(true); }}
                className="px-6 py-3 rounded-xl bg-[#1B3A4B] text-white font-semibold hover:bg-[#2a5268] transition-colors shadow-sm"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      firstName: user.firstName,
                      lastName: user.lastName,
                      weekly_steps_goal: user.weekly_steps_goal,
                      weekly_calories_goal: user.weekly_calories_goal,
                      weekly_active_minutes_goal: user.weekly_active_minutes_goal,
                    });
                  }}
                  className="px-6 py-3 rounded-xl border border-[#E0E9ED] text-[#627B87] font-semibold hover:bg-[#F8FAFB] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-3 rounded-xl bg-[#4CAF82] text-white font-semibold hover:bg-[#3d8c68] transition-colors shadow-sm disabled:opacity-50"
                >
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
