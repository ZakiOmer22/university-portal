"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, XCircle, Clock, BookOpen, Calendar, Bell, TrendingUp, Users, FileText } from "lucide-react";

interface Student {
  id: string;
  fullName: string;
  profilePicture?: string;
}

interface Course {
  id: string;
  code: string;
  name: string;
  instructor: string;
  currentGrade: number;
  nextAssignmentDue?: string;
  creditHours: number;
}

interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  total: number;
}

interface Assignment {
  id: string;
  title: string;
  dueDate: string;
  courseId: string;
  status: "pending" | "completed" | "overdue";
}

interface Announcement {
  id: string;
  title: string;
  date: string;
  message: string;
}

interface DashboardData {
  student: Student;
  courses: Course[];
  attendance: AttendanceSummary;
  assignments: Assignment[];
  announcements: Announcement[];
  gpa?: string;
  totalCredits?: number;
}

export default function StudentDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<{ fullName: string; role: string; profilePicture?: string; id: string } | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        // Get user from localStorage
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          setError("Please log in to view dashboard");
          setLoading(false);
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        // Get auth token
        const authToken = localStorage.getItem("auth-token");
        
        // Fetch dashboard data from API
        const response = await fetch('/api/students/dashboard', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
          },
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setDashboardData(data);
          setError(null);
        } else {
          // If API fails, create minimal data from user info
          const fallbackData: DashboardData = {
            student: {
              id: parsedUser.id,
              fullName: parsedUser.fullName || "N/A",
              profilePicture: parsedUser.profilePicture || parsedUser.profileImage,
            },
            courses: [],
            attendance: {
              present: 0,
              absent: 0,
              late: 0,
              total: 0,
            },
            assignments: [],
            announcements: [],
            gpa: "0.00",
            totalCredits: 0,
          };
          setDashboardData(fallbackData);
          
          if (response.status === 401) {
            setError("Please log in again");
          } else if (response.status === 404) {
            setError("Dashboard data not found - using basic information");
          } else {
            const errorText = await response.text();
            setError(errorText || "Failed to load dashboard data");
          }
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
        setError("Failed to connect to server");
        
        // Minimal fallback
        if (user) {
          const minimalData: DashboardData = {
            student: {
              id: user.id,
              fullName: user.fullName || "N/A",
              profilePicture: user.profilePicture,
            },
            courses: [],
            attendance: {
              present: 0,
              absent: 0,
              late: 0,
              total: 0,
            },
            assignments: [],
            announcements: [],
            gpa: "0.00",
            totalCredits: 0,
          };
          setDashboardData(minimalData);
        }
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  // Helper functions
  const attendancePercent = dashboardData?.attendance
    ? dashboardData.attendance.total > 0 
      ? ((dashboardData.attendance.present / dashboardData.attendance.total) * 100).toFixed(1)
      : "0"
    : "0";

  // Safely calculate GPA
  const calculateGPA = () => {
    if (dashboardData?.gpa) return dashboardData.gpa;
    
    if (dashboardData?.courses && dashboardData.courses.length > 0) {
      // Filter out courses with invalid grades
      const validCourses = dashboardData.courses.filter(course => 
        typeof course.currentGrade === 'number' && !isNaN(course.currentGrade)
      );
      
      if (validCourses.length === 0) return "N/A";
      
      const average = validCourses.reduce((acc, c) => acc + c.currentGrade, 0) / validCourses.length;
      return average.toFixed(1);
    }
    return "N/A";
  };

  const gpa = calculateGPA();

  const totalCredits = dashboardData?.totalCredits || 
    (dashboardData?.courses ? dashboardData.courses.reduce((acc, c) => acc + (c.creditHours || 0), 0) : 0);

  const pendingAssignments = dashboardData?.assignments 
    ? dashboardData.assignments.filter((a) => a.status === "pending").length
    : 0;

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "overdue":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  // Safely format grade display
  const formatGrade = (grade: number | undefined | null): string => {
    if (grade === undefined || grade === null || isNaN(grade)) {
      return "N/A";
    }
    return grade.toFixed(1);
  };

  // Safely filter courses with valid grades for display
  const displayCourses = dashboardData?.courses?.map(course => ({
    ...course,
    displayGrade: formatGrade(course.currentGrade)
  })) || [];

  return (
    <DashboardLayout user={user} loading={loading}>
      <div className="space-y-8">
        {error && (
          <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
            <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
            <div>
              <AlertTitle className="text-red-800">Note</AlertTitle>
              <AlertDescription className="text-red-700">{error}</AlertDescription>
            </div>
          </Alert>
        )}

        {loading ? (
          <>
            <Skeleton className="h-10 w-64 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <Skeleton className="h-6 w-24 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          </>
        ) : dashboardData && (
          <>
            {/* Enhanced Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <TrendingUp className="w-6 h-6 text-indigo-200" />
                  <div className="text-indigo-200 text-sm font-medium">GPA</div>
                </div>
                <div className="text-3xl font-bold mb-1">{gpa}%</div>
                <div className="text-indigo-200 text-sm">Current Average</div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <BookOpen className="w-6 h-6 text-blue-200" />
                  <div className="text-blue-200 text-sm font-medium">Credits</div>
                </div>
                <div className="text-3xl font-bold mb-1">{totalCredits}</div>
                <div className="text-blue-200 text-sm">Total Enrolled</div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <Users className="w-6 h-6 text-green-200" />
                  <div className="text-green-200 text-sm font-medium">Attendance</div>
                </div>
                <div className="text-3xl font-bold mb-1">{attendancePercent}%</div>
                <div className="text-green-200 text-sm">Present Rate</div>
              </div>

              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <FileText className="w-6 h-6 text-amber-200" />
                  <div className="text-amber-200 text-sm font-medium">Assignments</div>
                </div>
                <div className="text-3xl font-bold mb-1">{pendingAssignments}</div>
                <div className="text-amber-200 text-sm">Upcoming</div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Courses & Assignments */}
              <div className="lg:col-span-2 space-y-8">
                {/* Enhanced Courses List */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-indigo-600" />
                      Your Courses
                    </h2>
                    <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                      {dashboardData.courses.length} Enrolled
                    </Badge>
                  </div>
                  
                  {dashboardData.courses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No enrolled courses found.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {displayCourses.map((course) => (
                        <div
                          key={course.id}
                          className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-all duration-200 hover:shadow-sm"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-sm font-medium">
                                  {course.code}
                                </div>
                                <h3 className="font-semibold text-gray-900">{course.name}</h3>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">Instructor: {course.instructor}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <span className={`font-semibold ${getGradeColor(course.currentGrade || 0)}`}>
                                  Grade: {course.displayGrade}%
                                </span>
                                <span className="text-gray-500">•</span>
                                <span className="text-gray-600">{course.creditHours} Credits</span>
                              </div>
                            </div>
                            {course.nextAssignmentDue && (
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                                  <Calendar className="w-4 h-4" />
                                  Due:
                                </div>
                                <div className="text-sm font-medium text-gray-900">
                                  {new Date(course.nextAssignmentDue).toLocaleDateString()}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Enhanced Assignments */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-amber-600" />
                      Upcoming Assignments
                    </h2>
                    <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                      {dashboardData.assignments.filter(a => a.status === "pending").length} Pending
                    </Badge>
                  </div>
                  
                  {dashboardData.assignments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No assignments found.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardData.assignments.map((a) => (
                        <div
                          key={a.id}
                          className={`border rounded-xl p-4 transition-all duration-200 ${
                            a.status === "overdue"
                              ? "border-red-200 bg-red-50 hover:border-red-300"
                              : a.status === "completed"
                                ? "border-green-200 bg-green-50 hover:border-green-300"
                                : "border-amber-200 bg-amber-50 hover:border-amber-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(a.status)}
                              <div>
                                <p className="font-semibold text-gray-900">{a.title}</p>
                                <p className="text-sm text-gray-600">
                                  Due: {new Date(a.dueDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Badge
                              className={
                                a.status === "completed"
                                  ? "bg-green-100 text-green-800 border-green-200"
                                  : a.status === "overdue"
                                    ? "bg-red-100 text-red-800 border-red-200"
                                    : "bg-amber-100 text-amber-800 border-amber-200"
                              }
                            >
                              {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column - Attendance & Announcements */}
              <div className="space-y-8">
                {/* Enhanced Attendance Summary */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                    <Users className="w-5 h-5 text-green-600" />
                    Attendance Summary
                  </h2>
                  
                  {dashboardData.attendance ? (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white text-center">
                        <div className="text-2xl font-bold mb-1">{attendancePercent}%</div>
                        <div className="text-green-100 text-sm">Overall Attendance Rate</div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                          <CheckCircle2 className="mx-auto mb-2 text-green-600 w-5 h-5" />
                          <div className="text-lg font-bold text-green-900">{dashboardData.attendance.present}</div>
                          <div className="text-xs text-green-700">Present</div>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                          <XCircle className="mx-auto mb-2 text-red-600 w-5 h-5" />
                          <div className="text-lg font-bold text-red-900">{dashboardData.attendance.absent}</div>
                          <div className="text-xs text-red-700">Absent</div>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                          <Clock className="mx-auto mb-2 text-yellow-600 w-5 h-5" />
                          <div className="text-lg font-bold text-yellow-900">{dashboardData.attendance.late}</div>
                          <div className="text-xs text-yellow-700">Late</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No attendance data available.</p>
                    </div>
                  )}
                </section>

                {/* Enhanced Announcements */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Bell className="w-5 h-5 text-indigo-600" />
                      Announcements
                    </h2>
                    <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                      {dashboardData.announcements.length} New
                    </Badge>
                  </div>
                  
                  {dashboardData.announcements.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No announcements found.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {dashboardData.announcements.map((n) => (
                        <div
                          key={n.id}
                          className="border border-indigo-100 rounded-xl p-4 bg-indigo-50/50 hover:bg-indigo-50 transition-all duration-200"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-gray-900">{n.title}</h3>
                            <div className="text-xs text-indigo-600 bg-white px-2 py-1 rounded-full border border-indigo-200">
                              {new Date(n.date).toLocaleDateString()}
                            </div>
                          </div>
                          <p className="text-gray-700 text-sm leading-relaxed">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}