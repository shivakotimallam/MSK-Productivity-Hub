import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { User, Mail, Phone, Calendar, Lock, Save, Loader2, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { userService } from "../services/user.service";
import toast from "react-hot-toast";

const profileSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  mobile: z.string().max(12, "Mobile number must be at most 12 digits").regex(/^\d*$/, "Mobile number must contain only digits").optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const resetStreakSchema = z.object({
  password: z.string().min(6, "Password is required"),
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;
type ResetStreakFormData = z.infer<typeof resetStreakSchema>;

export default function Profile() {
  const { user, setUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isResetStreakLoading, setIsResetStreakLoading] = useState(false);
  const [isPasswordSectionOpen, setIsPasswordSectionOpen] = useState(false);
  const [isResetStreakSectionOpen, setIsResetStreakSectionOpen] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const {
    register: registerResetStreak,
    handleSubmit: handleResetStreakSubmit,
    formState: { errors: resetStreakErrors },
    reset: resetResetStreak,
  } = useForm<ResetStreakFormData>({
    resolver: zodResolver(resetStreakSchema),
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        mobile: user.mobile || "",
      });
    }
  }, [user, reset]);

  const onProfileUpdate = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const updatedUser = await userService.updateProfile(data);
      setUser(updatedUser);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordChange = async (data: PasswordFormData) => {
    setIsPasswordLoading(true);
    try {
      await userService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Password changed successfully!");
      resetPassword();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const onResetStreak = async (data: ResetStreakFormData) => {
    setIsResetStreakLoading(true);
    try {
      await userService.resetStreak({ password: data.password });
      toast.success("Streak reset successfully!");
      resetResetStreak();
      // Refresh user data to update streak
      const updatedUser = await userService.getProfile();
      setUser(updatedUser);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to reset streak");
    } finally {
      setIsResetStreakLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Generate tree avatar based on user name
  const getAvatarUrl = (name: string) => {
    const seed = name.replace(/\s+/g, '').toLowerCase();
    return `https://api.dicebear.com/7.x/lorelei/svg?seed=${seed}&backgroundColor=b6e3f4`;
  };

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <h1 className="text-4xl font-bold">Profile</h1>

        {!user ? (
          <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
            <p className="text-gray-500">Please log in to view your profile</p>
          </div>
        ) : (
          <>
            {/* Profile Information Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl shadow-lg p-8"
            >
              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                  <img
                    src={getAvatarUrl(user.name || "User")}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{user.name}</h2>
                  <p className="text-gray-500">{user.email}</p>
                  {user.mobile && (
                    <p className="text-gray-500 flex items-center gap-2 mt-1">
                      <Phone size={16} />
                      {user.mobile}
                    </p>
                  )}
                </div>
              </div>

          <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <User size={18} />
                Name
              </label>
              <input
                type="text"
                {...registerProfile("name")}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              {profileErrors.name && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.name.message}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Mail size={18} />
                Email
              </label>
              <input
                type="email"
                {...registerProfile("email")}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              {profileErrors.email && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.email.message}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Phone size={18} />
                Mobile Number
              </label>
              <input
                type="tel"
                {...registerProfile("mobile")}
                placeholder="Enter mobile number (optional)"
                maxLength={12}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              {profileErrors.mobile && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.mobile.message}</p>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Changes
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Password Change Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
        >
          <button
            onClick={() => setIsPasswordSectionOpen(!isPasswordSectionOpen)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition"
          >
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Lock size={20} />
              Change Password
            </h3>
            {isPasswordSectionOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {isPasswordSectionOpen && (
            <div className="px-4 pb-4">
              <form onSubmit={handlePasswordSubmit(onPasswordChange)} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword("currentPassword")}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword("newPassword")}
                    placeholder="Enter new password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword("confirmPassword")}
                    placeholder="Confirm new password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isPasswordLoading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                >
                  {isPasswordLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Changing...
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      Change Password
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          )}
        </motion.div>

        {/* Reset Streak Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
        >
          <button
            onClick={() => setIsResetStreakSectionOpen(!isResetStreakSectionOpen)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition"
          >
            <h3 className="text-lg font-bold flex items-center gap-2">
              <RotateCcw size={20} />
              Reset Streak
            </h3>
            {isResetStreakSectionOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {isResetStreakSectionOpen && (
            <div className="px-4 pb-4">
              <form onSubmit={handleResetStreakSubmit(onResetStreak)} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Enter your password to confirm streak reset
                  </label>
                  <input
                    type="password"
                    {...registerResetStreak("password")}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                  />
                  {resetStreakErrors.password && (
                    <p className="text-red-500 text-xs mt-1">{resetStreakErrors.password.message}</p>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isResetStreakLoading}
                  className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                >
                  {isResetStreakLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <RotateCcw size={16} />
                      Reset Streak
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          )}
        </motion.div>

        {/* Account Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl shadow-lg p-4"
        >
          <h3 className="text-lg font-bold mb-4">Account Information</h3>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <Calendar size={16} />
              <span>Member since: {user?.createdAt ? formatDate(user.createdAt) : "N/A"}</span>
            </div>
          </div>
        </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
}
