"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { app } from "@/lib/firebaseClient";
import { 
  Calendar, 
  BookOpen, 
  Award, 
  Clock, 
  Building, 
  Mail, 
  BadgeCheck, 
  TrendingUp,
  Shield,
  ChevronRight
} from "lucide-react";

interface User {
  id: string;
  fullName: string;
  role: string;
  profileImage?: string;
  profilePicture?: string;
  email?: string;
  studentNumber?: string;
}

interface StudentStats {
  enrolledCourses: number;
  gpa: string;
  gpaLetter: string;
  attendancePercentage: number;
  semesterProgress: number;
  department: string;
  enrollmentYear: number;
  universityId: string;
  id: string;
  studentNumber: string;
  fullName: string;
  email: string;
  role: string;
  currentSemester?: string;
  totalCredits?: number;
  program?: string;
  advisor?: string;
  standing?: string;
}

interface ProfileHeaderProps {
  user: User | null;
}

// Cache for profile images
const profileImageCache = new Map<string, string>();

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const [stats, setStats] = useState<StudentStats | null>(null);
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

  // Create real stats from user data
  function createRealStats(user: User | null): StudentStats {
    if (!user) {
      return {
        id: 'Not Available',
        fullName: "Not Available",
        email: "Not Available",
        role: "Not Available",
        studentNumber: "Not Available",
        enrolledCourses: 0,
        gpa: 'Not Available',
        gpaLetter: 'N/A',
        attendancePercentage: 0,
        semesterProgress: 0,
        department: 'Not Available',
        enrollmentYear: new Date().getFullYear(),
        universityId: 'Not Available',
        currentSemester: 'Not Available',
        standing: 'Not Available'
      };
    }

    return {
      studentNumber: user.studentNumber || "Not Available",
      id: user.id || 'Not Available',
      fullName: user.fullName || 'Not Available',
      email: user.email || 'Not Available',
      role: user.role || 'Not Available',
      enrolledCourses: 0,
      gpa: 'Not Available',
      gpaLetter: 'N/A',
      attendancePercentage: 0,
      semesterProgress: 0,
      department: 'Not Available',
      enrollmentYear: new Date().getFullYear(),
      universityId: 'Not Available',
      currentSemester: 'Not Available',
      standing: 'Good Standing'
    };
  }

 useEffect(() => {
    async function fetchStudentStats() {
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

        // Fetch real student data
        const response = await fetch('/api/students/me', {
          credentials: 'include',
          headers,
        });

        if (response.ok) {
          const data = await response.json();
          
          // Check if response has the fixed structure (data.success && data.student)
          if (data.success && data.student) {
            setStats(data.student);
            console.log('Student data loaded successfully:', data.student);
          } 
          // Check if it returns the old raw user format
          else if (data.user || data.id) {
            const source = data.user || data;
            const convertedStats: StudentStats = {
              id: source.id || user.id,
              fullName: source.fullName || user.fullName,
              email: source.email || user.email || 'Not Available',
              role: source.role || user.role,
              studentNumber: source.studentNumber || user.studentNumber || "Not Available",
              enrolledCourses: source.studentData?.enrolledCourses || 0,
              gpa: source.studentData?.gpa || 'Not Available',
              gpaLetter: source.studentData?.gpaLetter || 'N/A',
              attendancePercentage: source.studentData?.attendancePercentage || 0,
              semesterProgress: source.studentData?.semesterProgress || 0,
              department: source.studentData?.department || 'Computer Science',
              enrollmentYear: source.studentData?.enrollmentYear || new Date().getFullYear(),
              universityId: source.id?.slice(0, 8).toUpperCase() || 'Not Available',
              currentSemester: source.studentData?.currentSemester || 'Fall 2024',
              standing: source.studentData?.standing || 'Good Standing'
            };
            setStats(convertedStats);
            console.log('Converted API response to student stats');
          } else {
            setStats(createRealStats(user));
            console.log('No specific data found, using fallback');
          }
        } else {
          // Handle 401 or other errors
          setStats(createRealStats(user));
          console.log(`API returned ${response.status}, using fallback stats`);
        }
      } catch (err) {
        console.error('Error fetching student stats:', err);
        setStats(createRealStats(user));
        setError("Using cached data - please refresh if issues persist");
      } finally {
        setLoading(false);
      }
    }

    fetchStudentStats();
  }, [user]);

  // Display loading state
  if (loading) {
    return (
      <section className="relative bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-800 rounded-3xl shadow-2xl overflow-hidden">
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
              {[1, 2, 3].map((i) => (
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
  
  const enrolledCourses = currentStats.enrolledCourses ?? 0;
  const gpaLetter = currentStats.gpaLetter ?? 'N/A';
  const attendancePercentage = currentStats.attendancePercentage ?? 0;
  const semesterProgress = currentStats.semesterProgress ?? 0;
  const department = currentStats.department ?? 'Not Available';
  const universityId = currentStats.universityId ?? 'Not Available';
  const studentNumber = currentStats.studentNumber ?? 'Not Available';
  const enrollmentYear = currentStats.enrollmentYear ?? new Date().getFullYear();
  const currentSemester = currentStats.currentSemester || 'Not Available';
  const standing = currentStats.standing || 'Good Standing';
  const email = currentStats.email || 'Not Available';

  // Determine status color
  const getStatusColor = () => {
    const standingLower = standing.toLowerCase();
    if (standingLower.includes('good')) return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30';
    if (standingLower.includes('warning')) return 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30';
    if (standingLower.includes('probation')) return 'bg-red-500/20 text-red-200 border-red-400/30';
    if (standingLower.includes('excellent')) return 'bg-green-500/20 text-green-200 border-green-400/30';
    if (standingLower.includes('honor')) return 'bg-purple-500/20 text-purple-200 border-purple-400/30';
    return 'bg-blue-500/20 text-blue-200 border-blue-400/30';
  };

  const statusColorClass = getStatusColor();

  return (
    <section className="relative bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-800 rounded-3xl shadow-2xl overflow-hidden group">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-blue-700/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:40px_40px] animate-[pulse_2s_ease-in-out_infinite]"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
      </div>
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
      
      {/* Error message */}
      {error && (
        <div className="relative z-20 m-6 p-4 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-xl backdrop-blur-sm">
          <p className="text-white text-sm flex items-center gap-2">
            <span className="text-yellow-300">⚠</span>
            {error}
          </p>
        </div>
      )}
      
      <div className="relative z-10">
        {/* Header with Profile */}
        <div className="p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            {/* User Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 flex-1">
              <div className="relative">
                {/* Profile Image with Glow Effect */}
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30 rounded-3xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity duration-500"></div>
                <div className="relative w-28 h-28 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 border-4 border-white/30 shadow-2xl group-hover:scale-105 transition-transform duration-300">
                  {profileImageUrl ? (
                    <Image
                      src={profileImageUrl}
                      alt="Student Profile"
                      width={112}
                      height={112}
                      className="w-full h-full object-cover"
                      unoptimized={true}
                      priority={true}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-4xl font-bold">
                        {user?.fullName?.charAt(0) || 'N/A'}
                      </span>
                    </div>
                  )}
                </div>
                {/* Verification Badge */}
                <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full border-4 border-white shadow-xl flex items-center justify-center">
                  <BadgeCheck className="w-5 h-5 text-white" />
                </div>
              </div>
              
              <div className="text-white flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold tracking-tight">
                    {user?.fullName || "Student Profile"}
                  </h1>
                  <div className="hidden sm:flex items-center gap-2">
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${statusColorClass}`}>
                      {standing}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg">
                    <Building className="w-4 h-4 text-white/70" />
                    <span className="font-medium">{department}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg">
                    <Mail className="w-4 h-4 text-white/70" />
                    <span className="font-medium">{email}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg">
                    <Calendar className="w-4 h-4 text-white/70" />
                    <span className="font-medium">Joined {enrollmentYear}</span>
                  </div>
                </div>
                
                {/* Quick Stats Row */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-white/80">Active Student</span>
                  </div>
                  <div className="text-white/60">•</div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-white/80">ID: {studentNumber}</span>
                  </div>
                  <div className="text-white/60">•</div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-white/80 capitalize">{user?.role || "Student"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="hidden lg:block">
              <button className="group/btn flex items-center gap-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 text-white px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-white/10">
                <span>View Full Profile</span>
                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="px-8 pb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/15 hover:border-white/25 transition-all group/stat hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500/20 to-blue-600/20 flex items-center justify-center border border-blue-500/30">
                  <BookOpen className="w-6 h-6 text-blue-300" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{enrolledCourses}</div>
                  <div className="text-white/70 text-sm">Enrolled Courses</div>
                </div>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full" style={{ width: `${Math.min(enrolledCourses * 20, 100)}%` }}></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/15 hover:border-white/25 transition-all group/stat hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-emerald-500/20 to-green-600/20 flex items-center justify-center border border-emerald-500/30">
                  <Award className="w-6 h-6 text-emerald-300" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{gpaLetter}</div>
                  <div className="text-white/70 text-sm">Current GPA</div>
                </div>
              </div>
              <div className="text-xs text-white/60">
                {parseFloat(currentStats.gpa) > 0 ? `(${currentStats.gpa})` : 'Not Calculated'}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/15 hover:border-white/25 transition-all group/stat hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-600/20 flex items-center justify-center border border-amber-500/30">
                  <Clock className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{attendancePercentage}%</div>
                  <div className="text-white/70 text-sm">Attendance Rate</div>
                </div>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${attendancePercentage >= 85 ? 'bg-gradient-to-r from-emerald-400 to-green-500' : attendancePercentage >= 70 ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-pink-500'}`} style={{ width: `${attendancePercentage}%` }}></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/15 hover:border-white/25 transition-all group/stat hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-600/20 flex items-center justify-center border border-purple-500/30">
                  <TrendingUp className="w-6 h-6 text-purple-300" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{semesterProgress}%</div>
                  <div className="text-white/70 text-sm">Semester Progress</div>
                </div>
              </div>
              <div className="text-xs text-white/60">{currentSemester}</div>
            </div>
          </div>

          {/* Enhanced Progress Section */}
          <div className="bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 flex items-center justify-center border border-indigo-500/30">
                  <div className="w-3 h-3 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Academic Progress</h3>
                  <p className="text-sm text-white/70">Track your semester completion</p>
                </div>
              </div>
              <div className="text-white font-bold">{semesterProgress}% Complete</div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-white/80">
                <span>Current Progress</span>
                <span>{semesterProgress}%</span>
              </div>
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full shadow-lg shadow-purple-500/25 transition-all duration-1000 ease-out"
                  style={{ width: `${semesterProgress}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Week 1</span>
                <span>Mid Terms</span>
                <span>Finals</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Action Button */}
        <div className="lg:hidden px-8 pb-8">
          <button className="w-full group/btn flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 text-white px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-white/10">
            <span>View Full Profile</span>
            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}