"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/leader/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, XCircle, Clock, BookOpen, Calendar, Bell, TrendingUp, Users, FileText, BarChart3, MessageSquare, Target, Shield, Download, Filter, RefreshCw, ChevronRight, Star, Trophy, Zap, TrendingDown, Eye, CheckSquare } from "lucide-react";

interface DashboardData {
  analytics: {
    managedStudents: number;
    coursesSupervised: number;
    pendingAssignments: number;
    leadershipScore: number;
    teamAverage?: number;
    performanceTrend?: "up" | "down" | "stable";
  };
  courses: {
    id: string;
    code: string;
    name: string;
    instructor: string;
    currentGrade: number;
    nextAssignmentDue?: string;
    creditHours: number;
    studentCount?: number;
    progress?: number;
  }[];
  assignments: {
    id: string;
    title: string;
    dueDate: string;
    courseId: string;
    status: "pending" | "completed" | "overdue";
    courseName: string;
    priority?: "low" | "medium" | "high";
    assignedStudents?: number;
  }[];
  announcements: {
    id: string;
    title: string;
    date: string;
    message: string;
    type: "info" | "warning" | "urgent";
    read?: boolean;
  }[];
  attendance?: {
    present: number;
    absent: number;
    late: number;
    total: number;
    trend?: number;
  };
  topPerformers?: {
    id: string;
    name: string;
    studentId: string;
    grade: number;
    course: string;
    improvement: number;
  }[];
  recentActivities?: {
    id: string;
    student: string;
    action: string;
    course: string;
    time: string;
    type: "assignment" | "attendance" | "grade" | "message";
  }[];
}

export default function LeaderDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<{ fullName: string; role: string; profilePicture?: string; id: string } | null>(null);
  const [selectedView, setSelectedView] = useState<"overview" | "performance" | "attendance">("overview");
  const [statsPeriod, setStatsPeriod] = useState<"week" | "month" | "semester">("week");

  useEffect(() => {
    async function loadDashboardData() {
      try {
        console.log('[LEADER DASHBOARD PAGE] Starting data fetch...');
        
        // Get user from localStorage
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          console.log('[LEADER DASHBOARD PAGE] No user found in localStorage');
          setError("Please log in to view dashboard");
          setLoading(false);
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        console.log(`[LEADER DASHBOARD PAGE] User found: ${parsedUser.fullName}`);
        setUser(parsedUser);

        // Fetch dashboard data from API (cookies sent automatically)
        console.log('[LEADER DASHBOARD PAGE] Calling API...');
        const response = await fetch('/api/leader/dashboard', {
          credentials: 'include',
        });

        console.log(`[LEADER DASHBOARD PAGE] API Response status: ${response.status}`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('[LEADER DASHBOARD PAGE] API Error:', errorText);
          throw new Error(errorText || `Error ${response.status}`);
        }

        const data = await response.json();
        console.log('[LEADER DASHBOARD PAGE] API Response received');
        console.log('[LEADER DASHBOARD PAGE] Full API response:', JSON.stringify(data, null, 2));
        
        if (data.success && data.dashboard) {
          console.log('[LEADER DASHBOARD PAGE] Dashboard data loaded successfully');
          console.log(`[LEADER DASHBOARD PAGE] Data counts:`);
          console.log(`  - Courses: ${data.dashboard.courses?.length || 0}`);
          console.log(`  - Assignments: ${data.dashboard.assignments?.length || 0}`);
          console.log(`  - Announcements: ${data.dashboard.announcements?.length || 0}`);
          console.log(`  - Top Performers: ${data.dashboard.topPerformers?.length || 0}`);
          console.log(`  - Recent Activities: ${data.dashboard.recentActivities?.length || 0}`);
          
          // Ensure all arrays exist, even if empty
          const processedData = {
            ...data.dashboard,
            topPerformers: data.dashboard.topPerformers || [],
            recentActivities: data.dashboard.recentActivities || [],
            analytics: {
              ...data.dashboard.analytics,
              teamAverage: data.dashboard.analytics?.teamAverage || 0,
              performanceTrend: data.dashboard.analytics?.performanceTrend || "stable"
            }
          };
          
          setDashboardData(processedData);
          setError(null);
        } else {
          throw new Error("Invalid dashboard data format");
        }
      } catch (err) {
        console.error('[LEADER DASHBOARD PAGE] Error loading dashboard:', err);
        setError(err instanceof Error ? err.message : "Failed to load dashboard data");
        setDashboardData(null);
      } finally {
        setLoading(false);
        console.log('[LEADER DASHBOARD PAGE] Loading complete');
      }
    }

    loadDashboardData();
  }, []);

  // Helper functions
  const attendancePercent = dashboardData?.attendance && dashboardData.attendance.total > 0
    ? ((dashboardData.attendance.present / dashboardData.attendance.total) * 100).toFixed(1)
    : "0";

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getGradeBgColor = (grade: number) => {
    if (grade >= 90) return "bg-green-100 text-green-800";
    if (grade >= 80) return "bg-blue-100 text-blue-800";
    if (grade >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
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

  const getPriorityColor = (priority: string) => {
    if (!priority) return "bg-blue-100 text-blue-800 border-blue-200";
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getAnnouncementColor = (type: string) => {
    switch (type) {
      case "urgent":
        return "bg-red-50 border-red-200";
      case "warning":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "assignment":
        return <FileText className="w-4 h-4 text-blue-600" />;
      case "attendance":
        return <Users className="w-4 h-4 text-green-600" />;
      case "grade":
        return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case "message":
        return <MessageSquare className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <DashboardLayout user={user} loading={loading}>
      <div className="space-y-6">
        {error && !loading && (
          <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
            <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
            <div>
              <AlertTitle className="text-red-800">Error Loading Dashboard</AlertTitle>
              <AlertDescription className="text-red-700">{error}</AlertDescription>
              <button 
                onClick={() => window.location.reload()}
                className="mt-2 text-sm underline hover:text-blue-600"
              >
                Refresh Page
              </button>
            </div>
          </Alert>
        )}

        {/* Dashboard Header with Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Leader Dashboard</h1>
            <p className="text-gray-600">Monitor and manage your team&apos;s academic performance</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white border border-gray-200 rounded-lg p-1 flex">
              <button 
                onClick={() => setStatsPeriod("week")}
                className={`px-3 py-1 rounded text-sm ${statsPeriod === "week" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                Week
              </button>
              <button 
                onClick={() => setStatsPeriod("month")}
                className={`px-3 py-1 rounded text-sm ${statsPeriod === "month" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                Month
              </button>
              <button 
                onClick={() => setStatsPeriod("semester")}
                className={`px-3 py-1 rounded text-sm ${statsPeriod === "semester" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                Semester
              </button>
            </div>
            
            <button 
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            
            <button className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-blue-700">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>

        {/* View Tabs */}
        <div className="bg-white border border-gray-200 rounded-xl p-1 flex max-w-md">
          <button 
            onClick={() => setSelectedView("overview")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${selectedView === "overview" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <BarChart3 className="w-4 h-4" />
            Overview
          </button>
          <button 
            onClick={() => setSelectedView("performance")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${selectedView === "performance" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <TrendingUp className="w-4 h-4" />
            Performance
          </button>
          <button 
            onClick={() => setSelectedView("attendance")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${selectedView === "attendance" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <Users className="w-4 h-4" />
            Attendance
          </button>
        </div>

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
        ) : dashboardData ? (
          <>
            {/* Enhanced Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <Users className="w-6 h-6 text-indigo-200" />
                    <Badge className="bg-white/20 backdrop-blur-sm">
                      {dashboardData.analytics.performanceTrend === "up" ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : dashboardData.analytics.performanceTrend === "down" ? (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      ) : null}
                      Team
                    </Badge>
                  </div>
                  <div className="text-3xl font-bold mb-1">{dashboardData.analytics.managedStudents}</div>
                  <div className="text-indigo-200 text-sm">Managed Students</div>
                </div>
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <BookOpen className="w-6 h-6 text-blue-200" />
                    <Badge className="bg-white/20 backdrop-blur-sm">
                      <Star className="w-3 h-3 mr-1" />
                      Avg: {(dashboardData.analytics.teamAverage || 0).toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="text-3xl font-bold mb-1">{dashboardData.analytics.coursesSupervised}</div>
                  <div className="text-blue-200 text-sm">Supervised Courses</div>
                </div>
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <Target className="w-6 h-6 text-green-200" />
                    <Badge className={`bg-white/20 backdrop-blur-sm ${
                      dashboardData.analytics.leadershipScore >= 80 ? "text-green-100" :
                      dashboardData.analytics.leadershipScore >= 60 ? "text-yellow-100" : "text-red-100"
                    }`}>
                      {dashboardData.analytics.leadershipScore >= 80 ? "Excellent" :
                       dashboardData.analytics.leadershipScore >= 60 ? "Good" : "Needs Work"}
                    </Badge>
                  </div>
                  <div className="text-3xl font-bold mb-1">{dashboardData.analytics.leadershipScore}%</div>
                  <div className="text-green-200 text-sm">Leadership Score</div>
                </div>
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
              </div>

              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <Shield className="w-6 h-6 text-amber-200" />
                    <Badge className="bg-white/20 backdrop-blur-sm">
                      <Zap className="w-3 h-3 mr-1" />
                      {dashboardData.assignments?.filter(a => a.priority === "high").length || 0} High
                    </Badge>
                  </div>
                  <div className="text-3xl font-bold mb-1">{dashboardData.analytics.pendingAssignments}</div>
                  <div className="text-amber-200 text-sm">Pending Reviews</div>
                </div>
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Courses & Assignments */}
              <div className="lg:col-span-2 space-y-8">
                {/* Enhanced Courses List */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600" />
                        Supervised Courses
                      </h2>
                      <p className="text-gray-600 text-sm mt-1">Monitor course performance and student progress</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                        {dashboardData.courses?.length || 0} Courses
                      </Badge>
                      <button className="text-gray-500 hover:text-gray-700">
                        <Filter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {(!dashboardData.courses || dashboardData.courses.length === 0) ? (
                    <div className="text-center py-8 text-gray-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No supervised courses found.</p>
                      <p className="text-sm mt-1">Add courses to your supervision to see them here.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {dashboardData.courses.map((course) => (
                        <div
                          key={course.id}
                          className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-all duration-200 hover:shadow-sm group"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-sm font-medium">
                                  {course.code}
                                </div>
                                <h3 className="font-semibold text-gray-900">{course.name}</h3>
                                <Badge className={`ml-2 ${getGradeBgColor(course.currentGrade || 0)}`}>
                                  {(course.currentGrade || 0).toFixed(1)}%
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">Instructor: {course.instructor}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4 text-gray-400" />
                                  <span>{course.studentCount || 0} students</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <BarChart3 className="w-4 h-4 text-gray-400" />
                                  <span>Progress: {course.progress || 0}%</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span>{course.creditHours} Credits</span>
                                </div>
                              </div>
                            </div>
                            {course.nextAssignmentDue && (
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                                  <Clock className="w-4 h-4" />
                                  Next Review:
                                </div>
                                <div className="text-sm font-medium text-gray-900">
                                  {new Date(course.nextAssignmentDue).toLocaleDateString()}
                                </div>
                                <button className="mt-2 text-xs text-blue-600 hover:text-blue-800">
                                  View Details <ChevronRight className="inline w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Enhanced Assignments with Priority */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-amber-600" />
                        Pending Reviews
                      </h2>
                      <p className="text-gray-600 text-sm mt-1">Review and provide feedback on student submissions</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                        {dashboardData.analytics.pendingAssignments} Pending
                      </Badge>
                      <button className="text-gray-500 hover:text-gray-700">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {(!dashboardData.assignments || dashboardData.assignments.length === 0) ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No pending reviews found.</p>
                      <p className="text-sm mt-1">Assignments will appear here when they need your review.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardData.assignments.map((a) => (
                        <div
                          key={a.id}
                          className={`border rounded-xl p-4 transition-all duration-200 hover:shadow-sm ${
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
                                  Course: {a.courseName} • Due: {new Date(a.dueDate).toLocaleDateString()} • 
                                  <span className="ml-2">{a.assignedStudents || 0} submissions</span>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getPriorityColor(a.priority || "low")}>
                                {(a.priority || "low").charAt(0).toUpperCase() + (a.priority || "low").slice(1)}
                              </Badge>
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
                              <button className="text-blue-600 hover:text-blue-800 ml-2">
                                <CheckSquare className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column - Multiple Sections */}
              <div className="space-y-8">
                {/* Attendance Summary */}
                {dashboardData.attendance && (
                  <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                      <Users className="w-5 h-5 text-green-600" />
                      Team Attendance
                      {dashboardData.attendance.trend !== 0 && dashboardData.attendance.trend !== undefined && (
                        <Badge className={`ml-2 ${dashboardData.attendance.trend > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {dashboardData.attendance.trend > 0 ? "+" : ""}{dashboardData.attendance.trend}%
                        </Badge>
                      )}
                    </h2>
                    
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white text-center">
                        <div className="text-3xl font-bold mb-2">{attendancePercent}%</div>
                        <div className="text-green-100 text-sm">Overall Attendance Rate</div>
                        {dashboardData.attendance.trend !== 0 && dashboardData.attendance.trend !== undefined && (
                          <div className="text-xs mt-2">
                            {dashboardData.attendance.trend > 0 ? "↑ Improved by " : "↓ Decreased by "}
                            {Math.abs(dashboardData.attendance.trend)}% from last week
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center hover:bg-green-100 transition-colors">
                          <CheckCircle2 className="mx-auto mb-2 text-green-600 w-5 h-5" />
                          <div className="text-lg font-bold text-green-900">{dashboardData.attendance.present}</div>
                          <div className="text-xs text-green-700">Present</div>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center hover:bg-red-100 transition-colors">
                          <XCircle className="mx-auto mb-2 text-red-600 w-5 h-5" />
                          <div className="text-lg font-bold text-red-900">{dashboardData.attendance.absent}</div>
                          <div className="text-xs text-red-700">Absent</div>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center hover:bg-yellow-100 transition-colors">
                          <Clock className="mx-auto mb-2 text-yellow-600 w-5 h-5" />
                          <div className="text-lg font-bold text-yellow-900">{dashboardData.attendance.late}</div>
                          <div className="text-xs text-yellow-700">Late</div>
                        </div>
                      </div>
                      
                      <div className="text-center text-sm text-gray-600 pt-2 border-t border-gray-200">
                        Total Sessions: {dashboardData.attendance.total}
                      </div>
                    </div>
                  </section>
                )}

                {/* Top Performers */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-600" />
                      Top Performers
                    </h2>
                    <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                      This Week
                    </Badge>
                  </div>
                  
                  {(!dashboardData.topPerformers || dashboardData.topPerformers.length === 0) ? (
                    <div className="text-center py-4 text-gray-500">
                      <Trophy className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No performance data available</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardData.topPerformers.map((student, index) => (
                        <div
                          key={student.id}
                          className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{student.name}</p>
                            <p className="text-xs text-gray-600 truncate">{student.course}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getGradeBgColor(student.grade)}>
                              {student.grade.toFixed(1)}%
                            </Badge>
                            {student.improvement > 0 && (
                              <span className="text-xs text-green-600 font-medium">
                                +{student.improvement}%
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Recent Activities */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                    <Bell className="w-5 h-5 text-blue-600" />
                    Recent Activities
                  </h2>
                  
                  {(!dashboardData.recentActivities || dashboardData.recentActivities.length === 0) ? (
                    <div className="text-center py-4 text-gray-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No recent activities</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {dashboardData.recentActivities.slice(0, 5).map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-1">
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900">
                              <span className="font-medium">{activity.student}</span> {activity.action}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-gray-500">{activity.course}</span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">{activity.time}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {dashboardData.recentActivities.length > 5 && (
                        <button className="w-full text-center text-sm text-blue-600 hover:text-blue-800 pt-2 border-t border-gray-200">
                          View all {dashboardData.recentActivities.length} activities
                        </button>
                      )}
                    </div>
                  )}
                </section>

                {/* Quick Actions */}
                <section className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                    <Zap className="w-5 h-5 text-indigo-600" />
                    Quick Actions
                  </h2>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:border-indigo-300 hover:shadow-sm transition-all">
                      <MessageSquare className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
                      <span className="text-sm font-medium text-gray-900">Send Announcement</span>
                    </button>
                    
                    <button className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:border-indigo-300 hover:shadow-sm transition-all">
                      <FileText className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
                      <span className="text-sm font-medium text-gray-900">Create Report</span>
                    </button>
                    
                    <button className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:border-indigo-300 hover:shadow-sm transition-all">
                      <Users className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
                      <span className="text-sm font-medium text-gray-900">Schedule Meeting</span>
                    </button>
                    
                    <button className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:border-indigo-300 hover:shadow-sm transition-all">
                      <TrendingUp className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
                      <span className="text-sm font-medium text-gray-900">View Analytics</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </>
        ) : !loading && !dashboardData && !error ? (
          <div className="text-center py-12">
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 max-w-md mx-auto">
              <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Dashboard Data</h3>
              <p className="text-gray-600 mb-4">Unable to load dashboard information.</p>
              <button 
                onClick={() => window.location.reload()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}