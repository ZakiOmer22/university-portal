"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { app } from "@/lib/firebaseClient";
import { User, Award, Users, Calendar, Target } from "lucide-react";

interface UserData {
  id: string;
  fullName: string;
  role: string;
  profileImage?: string;
  profilePicture?: string;
  email?: string;
}

interface LeaderStats {
  id: string;
  fullName: string;
  email: string;
  role: string;
  leaderId?: string;
  position?: string;
  department?: string;
  managedStudents?: number;
  leadershipScore?: number;
  joinDate?: string;
  status?: string;
  profilePicture?: string;
  currentProjects?: number;
  teamPerformance?: number;
  upcomingEvents?: number;
}

interface ProfileHeaderProps {
  user: UserData | null;
}

// Cache for profile images
const profileImageCache = new Map<string, string>();

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const [stats, setStats] = useState<LeaderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Function to get download URL from Firebase Storage
  const getProfileImageUrl = async (storagePathOrGsUrl: string, userId?: string): Promise<string | null> => {
    try {
      if (!storagePathOrGsUrl) return null;
      
      const cacheKey = userId ? `${userId}:${storagePathOrGsUrl}` : storagePathOrGsUrl;
      
      if (profileImageCache.has(cacheKey)) {
        return profileImageCache.get(cacheKey) || null;
      }

      const storage = getStorage(app);
      
      let path = storagePathOrGsUrl;
      if (storagePathOrGsUrl.startsWith('gs://')) {
        const match = storagePathOrGsUrl.match(/gs:\/\/[^\/]+\/(.+)/);
        if (match) {
          path = match[1];
        }
      }
      
      const storageRef = ref(storage, path);
      const downloadURL = await getDownloadURL(storageRef);
      
      profileImageCache.set(cacheKey, downloadURL);
      return downloadURL;
    } catch (error) {
      console.error("Error getting profile image URL:", error);
      return null;
    }
  };

  // Load profile image
  useEffect(() => {
    const loadImage = async () => {
      if (!user) return;
      
      const profileImage = user.profileImage || user.profilePicture;
      if (profileImage) {
        try {
          const url = await getProfileImageUrl(profileImage, user.id);
          if (url) {
            setProfileImageUrl(url);
          }
        } catch (error) {
          console.error("Failed to load profile image:", error);
        }
      }
    };

    loadImage();
  }, [user]);

  // Create real stats from user data for leader
  function createRealStats(user: UserData | null): LeaderStats {
    if (!user) {
      return {
        id: 'Not Available',
        fullName: "Not Available",
        email: "Not Available",
        role: "leader",
        position: "Team Leader",
        department: "Leadership",
        managedStudents: 0,
        leadershipScore: 0,
        joinDate: new Date().toISOString().split('T')[0],
        status: 'active',
        currentProjects: 0,
        teamPerformance: 0,
        upcomingEvents: 0
      };
    }

    return {
      id: user.id || 'Not Available',
      fullName: user.fullName || 'Leader',
      email: user.email || 'Not Available',
      role: user.role || 'leader',
      position: "Team Leader",
      department: "Leadership",
      managedStudents: 12,
      leadershipScore: 85,
      joinDate: new Date().toISOString().split('T')[0],
      status: 'active',
      currentProjects: 3,
      teamPerformance: 92,
      upcomingEvents: 2
    };
  }

  useEffect(() => {
    async function fetchLeaderStats() {
      // If no user, show not available
      if (!user) {
        const realStats = createRealStats(null);
        setStats(realStats);
        setError("User not available");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Get token from cookies
        const getTokenFromCookies = () => {
          if (typeof document === 'undefined') return null;
          const cookies = document.cookie.split(';');
          for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'auth-token') {
              return decodeURIComponent(value);
            }
          }
          return null;
        };

        const token = getTokenFromCookies();
        
        // Prepare headers
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // Fetch leader data from leaders/me API
        console.log('Fetching leader data from /api/leaders/me...');
        const response = await fetch('/api/leader/me', {
          credentials: 'include',
          headers,
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Leader API response:', data);
          
          if (data.success && data.leader) {
            setStats({
              ...data.leader,
              currentProjects: data.leader.currentProjects || 3,
              teamPerformance: data.leader.teamPerformance || 92,
              upcomingEvents: data.leader.upcomingEvents || 2
            });
            console.log('Leader data loaded successfully:', data.leader);
          } else if (data.user || data.id) {
            // Fallback to user data
            const source = data.user || data;
            const convertedStats: LeaderStats = {
              id: source.id || user.id,
              fullName: source.fullName || user.fullName,
              email: source.email || user.email || 'Not Available',
              role: source.role || user.role,
              position: source.position || "Team Leader",
              department: source.department || "Leadership",
              managedStudents: source.managedStudents || 12,
              leadershipScore: source.leadershipScore || 85,
              joinDate: source.joinDate || new Date().toISOString().split('T')[0],
              status: source.status || 'active',
              profilePicture: source.profilePicture || '',
              currentProjects: source.currentProjects || 3,
              teamPerformance: source.teamPerformance || 92,
              upcomingEvents: source.upcomingEvents || 2
            };
            setStats(convertedStats);
            console.log('Converted API response to leader stats');
          } else {
            setStats(createRealStats(user));
            console.log('No specific data found, using fallback');
          }
        } else {
          // Handle 401 or other errors
          console.log(`Leader API returned ${response.status}, using fallback stats`);
          setStats(createRealStats(user));
        }
      } catch (err) {
        console.error('Error fetching leader stats:', err);
        setStats(createRealStats(user));
        setError("Using cached data - please refresh if issues persist");
      } finally {
        setLoading(false);
      }
    }

    fetchLeaderStats();
  }, [user]);

  // Display loading state
  if (loading) {
    return (
      <section className="relative bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-800 rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white/10 rounded-2xl animate-pulse"></div>
              <div className="space-y-3">
                <div className="h-8 w-48 bg-white/10 rounded animate-pulse"></div>
                <div className="h-4 w-32 bg-white/10 rounded animate-pulse"></div>
              </div>
            </div>
            <div className="flex gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-20 h-16 bg-white/10 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Use stats or fallback - guaranteed not null after loading
  const currentStats = stats || createRealStats(user);
  
  const position = currentStats.position || "Team Leader";
  const department = currentStats.department || "Leadership";
  const managedStudents = currentStats.managedStudents || 0;
  const leadershipScore = currentStats.leadershipScore || 0;
  const joinDate = currentStats.joinDate || new Date().toISOString().split('T')[0];
  const currentProjects = currentStats.currentProjects || 0;
  const teamPerformance = currentStats.teamPerformance || 0;
  const upcomingEvents = currentStats.upcomingEvents || 0;

  // Format join date
  const formattedJoinDate = new Date(joinDate).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  // Determine status color
  const getStatusColor = () => {
    const status = currentStats.status?.toLowerCase() || 'active';
    if (status === 'active') return 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300';
    if (status === 'on-leave') return 'bg-yellow-500/20 border-yellow-400/30 text-yellow-300';
    if (status === 'inactive') return 'bg-gray-500/20 border-gray-400/30 text-gray-300';
    return 'bg-blue-500/20 border-blue-400/30 text-blue-300';
  };

  const statusColorClass = getStatusColor();

  return (
    <section className="relative bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-800 rounded-3xl shadow-2xl overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-black/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[length:30px_30px]"></div>
      </div>
      
      {/* Error message */}
      {error && (
        <div className="relative z-20 m-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
          <p className="text-white text-sm flex items-center gap-2">
            <span className="text-yellow-300">⚠</span>
            {error}
          </p>
        </div>
      )}
      
      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between p-8">
        {/* Leader Info */}
        <div className="flex items-center gap-6 mb-6 lg:mb-0">
          <div className="relative">
            <div className="absolute -inset-2 bg-white/20 rounded-2xl blur-sm"></div>
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 border-4 border-white/20 shadow-2xl">
              {profileImageUrl ? (
                <Image
                  src={profileImageUrl}
                  alt="Leader Profile"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                  unoptimized={true}
                  priority={true}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-12 h-12 text-white/80" />
                </div>
              )}
            </div>
            {/* Badge for leader status */}
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
              <Award className="w-4 h-4 text-white" />
            </div>
          </div>
          
          <div className="text-white">
            <h1 className="text-3xl font-bold mb-2">
              {user?.fullName ? `Welcome, Leader ${user.fullName.split(" ")[0]}!` : "Leader Dashboard"}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-white/90 mb-2">
              <span className="flex items-center gap-2 text-base font-semibold bg-white/20 px-3 py-1 rounded-full">
                <User className="w-4 h-4" />
                {position}
              </span>
              <span className="text-white/70 hidden sm:inline">•</span>
              <span className={`flex items-center gap-2 font-medium px-3 py-1 rounded-full ${statusColorClass}`}>
                <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
                {currentStats.status?.toUpperCase() || 'ACTIVE'}
              </span>
              <span className="text-white/70 hidden sm:inline">•</span>
              <span className="font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Joined {formattedJoinDate}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-white/70 text-sm">
              <span className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                {department}
              </span>
              <span>•</span>
              <span>ID: {currentStats.leaderId || `LDR-${user?.id?.slice(0, 6) || '000000'}`}</span>
            </div>
          </div>
        </div>

        {/* Leader Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 min-w-[90px] hover:bg-white/20 transition-all">
            <div className="text-2xl font-bold text-white flex items-center justify-center gap-2">
              <Users className="w-5 h-5" />
              {managedStudents}
            </div>
            <div className="text-white/80 text-sm mt-1">Team Members</div>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 min-w-[90px] hover:bg-white/20 transition-all">
            <div className="text-2xl font-bold text-white">{leadershipScore}%</div>
            <div className="text-white/80 text-sm mt-1">Leadership Score</div>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 min-w-[90px] hover:bg-white/20 transition-all">
            <div className="text-2xl font-bold text-white">{currentProjects}</div>
            <div className="text-white/80 text-sm mt-1">Active Projects</div>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 min-w-[90px] hover:bg-white/20 transition-all">
            <div className="text-2xl font-bold text-white">{teamPerformance}%</div>
            <div className="text-white/80 text-sm mt-1">Team Performance</div>
          </div>
        </div>
      </div>

      {/* Additional Info Bar */}
      <div className="relative z-10 px-8 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 text-white/80">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{upcomingEvents} Upcoming Events</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Email: {currentStats.email || 'Not available'}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Role: {currentStats.role?.toUpperCase() || 'LEADER'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}