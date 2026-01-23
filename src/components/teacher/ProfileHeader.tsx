"use client";

import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { 
  FaBell, 
  FaCog, 
  FaSignOutAlt, 
  FaUser, 
  FaChevronDown, 
  FaGraduationCap, 
  FaUsers, 
  FaChartLine, 
  FaBookOpen 
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface User {
  id?: string;
  fullName: string;
  role: string;
  email?: string;
  profilePicture?: string;
  coursesTaught?: number;
  totalStudents?: number;
  satisfactionRate?: number;
  teachingHours?: number;
  maxTeachingHours?: number;
}

interface ProfileHeaderProps {
  user?: User | null;
  showStats?: boolean;
}

export default function ProfileHeader({ user, showStats = true }: ProfileHeaderProps) {
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hasNotifications, setHasNotifications] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Fetch current user from localStorage or session
  useEffect(() => {
    const loadUserData = () => {
      try {
        const userData = localStorage.getItem("user");
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setCurrentUser(parsedUser);
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    loadUserData();

    // Listen for storage changes (in case user logs out from another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "user") {
        if (e.newValue) {
          setCurrentUser(JSON.parse(e.newValue));
        } else {
          setCurrentUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Use prop user if provided, otherwise use currentUser from storage
  const displayUser = user || currentUser;

  const defaultUser: User = {
    fullName: "Professor",
    role: "teacher",
    email: "",
    coursesTaught: 6,
    totalStudents: 142,
    satisfactionRate: 92,
    teachingHours: 18,
    maxTeachingHours: 25
  };

  const userToDisplay = displayUser || defaultUser;
  const teachingProgress = userToDisplay.teachingHours && userToDisplay.maxTeachingHours 
    ? (userToDisplay.teachingHours / userToDisplay.maxTeachingHours) * 100 
    : 72;

  const notifications = [
    { id: 1, text: "New assignment submitted", time: "5 min ago", unread: true },
    { id: 2, text: "Meeting in 15 minutes", time: "1 hour ago", unread: true },
    { id: 3, text: "Grade review requested", time: "2 hours ago", unread: false },
  ];

  const handleSignOut = async () => {
    setLoading(true);
    try {
      // Clear localStorage
      localStorage.removeItem("user");
      localStorage.removeItem("rememberMe");
      localStorage.removeItem("savedEmail");
      
      // Clear sessionStorage if used
      sessionStorage.clear();
      
      // Optional: Call logout API if you have one
      // await fetch("/api/auth/logout", { method: "POST" });
      
      toast.success("Successfully signed out!", { 
        duration: 3000,
        position: "top-center"
      });
      
      // Redirect to login page
      setTimeout(() => {
        router.push("/auth/login");
      }, 1000);
      
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to sign out. Please try again.", {
        duration: 4000,
        position: "top-center"
      });
    } finally {
      setLoading(false);
      setIsProfileOpen(false);
    }
  };

  const handleNotificationClick = () => {
    setHasNotifications(false);
    toast.info("Marked all notifications as read", {
      duration: 2000,
      position: "top-center"
    });
  };

  const handleMyProfile = () => {
    setIsProfileOpen(false);
    router.push("/dashboard/profile");
  };

  const handleSettings = () => {
    setIsProfileOpen(false);
    router.push("/dashboard/settings");
  };

  // Generate initials from full name
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Get first name for greeting
  const getFirstName = (name: string) => {
    return name.split(" ")[0];
  };

  return (
    <section className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 rounded-3xl shadow-2xl overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-black/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:20px_20px]"></div>
      </div>
      
      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between p-6 lg:p-8">
        {/* User Info */}
        <div className="flex items-center gap-4 lg:gap-6 mb-4 lg:mb-0">
          <div className="relative">
            <div className="absolute -inset-2 bg-white/20 rounded-2xl blur-sm"></div>
            <div className="relative w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-white/20 overflow-hidden">
              {userToDisplay.profilePicture ? (
                <Image
                  src={userToDisplay.profilePicture}
                  alt="Teacher Profile"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-white text-2xl lg:text-3xl font-bold">
                  {getInitials(userToDisplay.fullName)}
                </div>
              )}
            </div>
            {/* Online Status */}
            <div className="absolute -bottom-2 -right-2 w-6 h-6 lg:w-7 lg:h-7 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-3 lg:border-4 border-white shadow-lg flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </div>
          
          <div className="text-white">
            <h1 className="text-xl lg:text-3xl font-bold mb-1 lg:mb-2">
              Welcome back, {getFirstName(userToDisplay.fullName)}! 
            </h1>
            <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-4 text-white/90">
              <span className="capitalize text-sm lg:text-lg font-semibold bg-white/20 px-3 py-1 rounded-full w-fit">
                {userToDisplay.role || "Teacher"}
              </span>
              <span className="hidden lg:inline text-white/70">•</span>
              <span className="flex items-center gap-2 font-medium text-sm lg:text-base">
                <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></div>
                Online • Ready to teach
              </span>
            </div>
          </div>
        </div>

        {/* Teacher Stats & Profile Dropdown */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
          {/* Stats - Only show if showStats is true */}
          {showStats && (
            <div className="flex gap-3">
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 lg:p-4 text-center border border-white/20 min-w-[80px]">
                <div className="text-xl lg:text-2xl font-bold text-white flex items-center justify-center gap-2">
                  <FaBookOpen className="text-white/80" />
                  {userToDisplay.coursesTaught || 6}
                </div>
                <div className="text-white/80 text-xs lg:text-sm">Courses</div>
              </div>
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 lg:p-4 text-center border border-white/20 min-w-[80px]">
                <div className="text-xl lg:text-2xl font-bold text-white flex items-center justify-center gap-2">
                  <FaUsers className="text-white/80" />
                  {userToDisplay.totalStudents || 142}
                </div>
                <div className="text-white/80 text-xs lg:text-sm">Students</div>
              </div>
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 lg:p-4 text-center border border-white/20 min-w-[80px]">
                <div className="text-xl lg:text-2xl font-bold text-white flex items-center justify-center gap-2">
                  <FaChartLine className="text-white/80" />
                  {userToDisplay.satisfactionRate || 92}%
                </div>
                <div className="text-white/80 text-xs lg:text-sm">Satisfaction</div>
              </div>
            </div>
          )}

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-2xl transition-all duration-200 border border-white/30 group"
              disabled={loading}
            >
              {/* Notifications Bell */}
              <div className="relative">
                <button 
                  onClick={handleNotificationClick}
                  className="relative"
                  disabled={loading}
                >
                  <FaBell className="text-white group-hover:text-emerald-200 transition-colors duration-200" />
                  {hasNotifications && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-ping"></div>
                  )}
                </button>
              </div>
              
              <FaChevronDown className={`text-white/80 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/60 py-2 animate-in fade-in duration-200 z-50">
                {/* Profile Summary */}
                <div className="px-4 py-3 border-b border-gray-200/60">
                  <div className="font-semibold text-gray-900">{userToDisplay.fullName}</div>
                  <div className="text-sm text-gray-500">
                    {userToDisplay.email || 
                      `${userToDisplay.fullName.toLowerCase().replace(/\s+/g, '.')}@university.edu`}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                      Verified Professor
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      Faculty
                    </span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button 
                    onClick={handleMyProfile}
                    className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-200"
                    disabled={loading}
                  >
                    <FaUser className="text-gray-400" />
                    My Profile
                  </button>
                  <button 
                    onClick={handleSettings}
                    className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-200"
                    disabled={loading}
                  >
                    <FaCog className="text-gray-400" />
                    Settings
                  </button>
                </div>

                {/* Notifications Preview */}
                <div className="px-4 py-2 border-t border-gray-200/60">
                  <div className="text-xs font-semibold text-gray-500 mb-2">RECENT NOTIFICATIONS</div>
                  <div className="space-y-2">
                    {notifications.slice(0, 2).map(notification => (
                      <div key={notification.id} className={`text-xs p-2 rounded-lg ${notification.unread ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}>
                        <div className="font-medium text-gray-900">{notification.text}</div>
                        <div className="text-gray-500">{notification.time}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Logout */}
                <div className="pt-2 border-t border-gray-200/60">
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={loading}
                  >
                    <FaSignOutAlt />
                    {loading ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar - Teaching Hours */}
      <div className="relative z-10 px-6 lg:px-8 pb-6">
        <div className="flex items-center justify-between text-white/80 text-sm mb-2">
          <span className="flex items-center gap-2">
            <FaGraduationCap />
            Teaching Hours This Week
          </span>
          <span>
            {userToDisplay.teachingHours || 18}/{userToDisplay.maxTeachingHours || 25} hours
          </span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-2 rounded-full shadow-lg shadow-emerald-500/25 transition-all duration-500"
            style={{ width: `${teachingProgress}%` }}
          ></div>
        </div>
      </div>
    </section>
  );
}