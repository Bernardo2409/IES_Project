import { useState, useEffect } from "react";
import { getAuthenticatedUser, userApi, emergencyContactApi, User, authApi } from "../api";
import { Trash2, Plus, UserPlus, ArrowLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

export default function Profile() {
  const { id: profileId } = useParams();
  const navigate = useNavigate();
  const isAdmin = authApi.getRoles().includes("admin");
  
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [contacts, setContacts] = useState<any[]>([]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ first_name: "", last_name: "", relationship: "", email: "" });

  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      console.log("Profile component mounted/updated. profileId from URL:", profileId);
      
      // Reset state on change
      setUser(null);
      setHasLoadError(false);
      
      // If we have a profileId in the URL, we ARE viewing a specific user (Admin view)
      // If NOT, we are viewing our own profile (/dashboard/profile)
      const effectiveId = profileId ? parseInt(profileId, 10) : getAuthenticatedUser()?.id;
      console.log("Determined Effective ID:", effectiveId);
      
      if (effectiveId) {
        setIsLoading(true);
        try {
          const fullProfile = await userApi.getUserById(effectiveId);
          console.log("API Result for getUserById(" + effectiveId + "):", fullProfile);
          
          if (fullProfile) {
            setUser(fullProfile);
            setFormData({
              firstName: fullProfile.firstName,
              lastName: fullProfile.lastName,
              weekly_steps_goal: fullProfile.weekly_steps_goal,
              weekly_calories_goal: fullProfile.weekly_calories_goal,
              weekly_active_minutes_goal: fullProfile.weekly_active_minutes_goal,
            });
            const userContacts = await emergencyContactApi.getContactsByUserId(effectiveId);
            setContacts(userContacts);
            setHasLoadError(false);
          } else {
            console.error("User not found or API returned null for ID:", effectiveId);
            setHasLoadError(true);
          }
        } catch (err) {
          console.error("Exception while loading user profile:", err);
          setHasLoadError(true);
        } finally {
          setIsLoading(false);
        }
      } else {
        console.warn("No ID available to load profile (no URL param and no session user)");
        setIsLoading(false);
      }
    };
    loadUser();
  }, [profileId]);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const payload = {
      ...newContact,
      user_id: user.id
    };

    const added = await emergencyContactApi.addContact(payload);
    if (added) {
      setContacts([...contacts, added]);
      setIsAddingContact(false);
      setNewContact({ first_name: "", last_name: "", relationship: "", email: "" });
      setMessage({ type: "success", text: "Emergency contact added successfully!" });
    } else {
      setMessage({ type: "error", text: "Failed to add emergency contact." });
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;

    const success = await emergencyContactApi.deleteContact(id);
    if (success) {
      setContacts(contacts.filter(c => c.id !== id));
      setMessage({ type: "success", text: "Contact removed." });
    } else {
      setMessage({ type: "error", text: "Failed to remove contact." });
    }
  };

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
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: user.email,
        birthDate: user.birthDate,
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

  if (hasLoadError) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 mt-20">
        <div className="w-16 h-16 rounded-full bg-[#FFEBEE] flex items-center justify-center text-[#C62828]">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-[#1B3A4B] font-medium text-lg">Unable to load profile</p>
        <p className="text-[#627B87] max-w-md text-center">The backend server might be offline or your session is invalid. Please ensure the server is running and try logging in again.</p>
        <button
          onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
          className="mt-4 px-6 py-2 bg-[#1B3A4B] text-white rounded-xl hover:bg-[#132A37] transition-colors font-medium"
        >
          Return to Login
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-[#627B87]">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1B3A4B]">
            {profileId ? `User Profile: ${user.firstName} ${user.lastName}` : "My Profile"}
          </h1>
          <p className="text-[#627B87] mt-2">
            {profileId ? "Administrate user personal information and health goals." : "Manage your personal information and health goals."}
          </p>
        </div>
        {profileId && (
          <button 
            onClick={() => navigate('/admin/users')}
            className="flex items-center gap-2 px-4 py-2 bg-[#F0F5F7] text-[#1B3A4B] rounded-xl hover:bg-[#E0E9ED] transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin
          </button>
        )}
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

      {/* Emergency Contacts Section */}
      <div className="bg-white rounded-3xl p-8 border border-[#E0E9ED] shadow-sm mt-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#1B3A4B]">Emergency Contacts</h2>
            <p className="text-sm text-[#627B87] mt-1">People to notify in case of high stress or heart rate anomalies.</p>
          </div>
          {!isAddingContact && (
            <button
              onClick={() => setIsAddingContact(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#F0F5F7] text-[#1B3A4B] rounded-xl hover:bg-[#E0E9ED] transition-colors font-medium text-sm"
            >
              <UserPlus className="w-4 h-4" />
              Add Contact
            </button>
          )}
        </div>

        {isAddingContact && (
          <form onSubmit={handleAddContact} className="bg-[#F8FAFB] p-6 rounded-2xl mb-8 border border-[#E0E9ED]">
            <h3 className="font-semibold text-[#1B3A4B] mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4" /> New Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#627B87] mb-2">First Name</label>
                <input
                  type="text"
                  required
                  value={newContact.first_name}
                  onChange={(e) => setNewContact({ ...newContact, first_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] focus:ring-2 focus:ring-[#4CAF82] focus:border-[#4CAF82] outline-none transition-all"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#627B87] mb-2">Last Name</label>
                <input
                  type="text"
                  required
                  value={newContact.last_name}
                  onChange={(e) => setNewContact({ ...newContact, last_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] focus:ring-2 focus:ring-[#4CAF82] focus:border-[#4CAF82] outline-none transition-all"
                  placeholder="Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#627B87] mb-2">Relationship</label>
                <input
                  type="text"
                  value={newContact.relationship}
                  onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] focus:ring-2 focus:ring-[#4CAF82] focus:border-[#4CAF82] outline-none transition-all"
                  placeholder="Parent, Sibling, Friend..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#627B87] mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E9ED] focus:ring-2 focus:ring-[#4CAF82] focus:border-[#4CAF82] outline-none transition-all"
                  placeholder="john.doe@example.com"
                />
              </div>
            </div>
            <div className="flex gap-4 justify-end mt-6">
              <button
                type="button"
                onClick={() => setIsAddingContact(false)}
                className="px-6 py-2 rounded-xl font-medium text-[#627B87] hover:bg-[#E0E9ED] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl font-medium text-white bg-[#1B3A4B] hover:bg-[#132A37] transition-colors"
              >
                Save Contact
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.length === 0 && !isAddingContact && (
            <div className="col-span-full py-8 text-center text-[#627B87] bg-[#F8FAFB] rounded-2xl border border-dashed border-[#CFD8DC]">
              No emergency contacts added yet.
            </div>
          )}
          {contacts.map((contact) => (
            <div key={contact.id} className="flex items-center justify-between p-4 rounded-2xl border border-[#E0E9ED] hover:border-[#4CAF82] transition-colors bg-white">
              <div>
                <div className="font-semibold text-[#1B3A4B]">{contact.first_name} {contact.last_name}</div>
                <div className="text-sm text-[#627B87] mt-1">{contact.email}</div>
                {contact.relationship && (
                  <span className="inline-block mt-2 text-xs font-medium bg-[#E8F5E9] text-[#2E7D32] px-2 py-1 rounded-full">
                    {contact.relationship}
                  </span>
                )}
              </div>
              <button
                onClick={() => handleDeleteContact(contact.id)}
                className="p-2 text-[#EF5350] hover:bg-[#FFEBEE] rounded-xl transition-colors"
                title="Remove Contact"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
