"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/leader/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Filter,
  Download,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Users,
  BookOpen,
  Calendar,
  TrendingUp,
  MoreHorizontal,
  BarChart3,
  Activity,
  UserCheck,
  CalendarDays,
  FileText,
  MessageSquare
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface Student {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  status: "present" | "absent" | "late" | "excused";
  lastActive: string;
  grade: number;
  attendance: number;
  participation: number;
  courses: string[];
  supervisorId?: string;
}

interface ClassActivity {
  id: string;
  studentId: string;
  studentName: string;
  type: "login" | "assignment" | "quiz" | "participation" | "absence";
  description: string;
  timestamp: string;
  course: string;
}

interface AttendanceSummary {
  date: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
}

interface ClassMonitorData {
  analytics: {
    managedStudents: number;
    coursesSupervised: number;
    pendingAssignments: number;
    leadershipScore: number;
  };
  students: Student[];
  activities: ClassActivity[];
  attendance: AttendanceSummary[];
  recentAnnouncements: Array<{
    id: string;
    title: string;
    date: string;
    message: string;
    type: "info" | "warning" | "urgent";
  }>;
}

interface DashboardUser {
  id: string;
  fullName: string;
  role: string;
  profilePicture?: string;
}

const statusColors = {
  present: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", icon: "text-green-600" },
  absent: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: "text-red-600" },
  late: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", icon: "text-yellow-600" },
  excused: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", icon: "text-blue-600" },
};

const activityColors = {
  login: { bg: "bg-blue-50", icon: "text-blue-600" },
  assignment: { bg: "bg-green-50", icon: "text-green-600" },
  quiz: { bg: "bg-purple-50", icon: "text-purple-600" },
  participation: { bg: "bg-orange-50", icon: "text-orange-600" },
  absence: { bg: "bg-red-50", icon: "text-red-600" },
};

export default function ClassMonitorPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ClassMonitorData | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("week");
  const [user, setUser] = useState<DashboardUser | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({
          id: parsedUser.uid || parsedUser.id || 'leader-001',
          fullName: parsedUser.fullName || 'Leader',
          role: parsedUser.role || 'leader',
          profilePicture: parsedUser.profilePicture
        });
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        setUser({
          id: 'leader-001',
          fullName: 'Leader',
          role: 'leader'
        });
      }
    }

    fetchClassMonitorData();
  }, []);

  const fetchClassMonitorData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/leader/class-monitor", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch class monitor data");
      }

      const result = await response.json();
      if (result.success) {
        setData(result.data);
      } else {
        toast.error("Failed to load class monitor data");
      }
    } catch (error) {
      console.error("Error fetching class monitor data:", error);
      toast.error("Failed to load class monitor data");
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = data?.students.filter(student => {
    const matchesSearch = student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || student.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusIcon = (status: Student["status"]) => {
    switch (status) {
      case "present": return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "absent": return <XCircle className="h-4 w-4 text-red-600" />;
      case "late": return <Clock className="h-4 w-4 text-yellow-600" />;
      case "excused": return <AlertTriangle className="h-4 w-4 text-blue-600" />;
      default: return <User className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: Student["status"]) => {
    const colors = statusColors[status];
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text} ${colors.border} border`}>
        {getStatusIcon(status)}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getActivityIcon = (type: ClassActivity["type"]) => {
    switch (type) {
      case "login": return <TrendingUp className="h-4 w-4" />;
      case "assignment": return <BookOpen className="h-4 w-4" />;
      case "quiz": return <CheckCircle2 className="h-4 w-4" />;
      case "participation": return <Users className="h-4 w-4" />;
      case "absence": return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / 60000);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const overallStats = {
    totalStudents: data?.students?.length || 0,
    present: data?.students?.filter(s => s.status === "present").length || 0,
    absent: data?.students?.filter(s => s.status === "absent").length || 0,
    late: data?.students?.filter(s => s.status === "late").length || 0,
    excused: data?.students?.filter(s => s.status === "excused").length || 0,
    averageGrade: (data?.students?.reduce((acc, s) => acc + s.grade, 0) || 0) / (data?.students?.length || 1),
    averageAttendance: (data?.students?.reduce((acc, s) => acc + s.attendance, 0) || 0) / (data?.students?.length || 1),
  };

  const exportReport = () => {
    toast.success("Report exported successfully");
    // Implement actual export logic here
  };

  const sendAnnouncement = () => {
    toast.info("Send announcement feature coming soon");
    // Implement announcement sending logic
  };

  if (loading) {
    return (
      <DashboardLayout user={user} loading={true}>
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-xl border p-6">
                <div className="flex justify-between items-start mb-4">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>

          {/* Content Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-[500px] bg-card rounded-xl border p-6">
              <div className="space-y-4">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              </div>
            </div>
            <div className="h-[500px] bg-card rounded-xl border p-6">
              <div className="space-y-4">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} loading={false}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Class Monitor</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time monitoring of student activity and attendance</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={exportReport}
              >
                <Download className="h-4 w-4" />
                Export Report
              </Button>
              <Button
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                onClick={sendAnnouncement}
              >
                <Send className="h-4 w-4" />
                Send Announcement
              </Button>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setTimeRange("today")}>Today</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTimeRange("week")}>This Week</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTimeRange("month")}>This Month</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Total Students
              </CardTitle>
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900 dark:text-blue-200">{overallStats.totalStudents}</div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(overallStats.present / overallStats.totalStudents) * 100 || 0}%` }}
                  ></div>
                </div>
                <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                  {((overallStats.present / overallStats.totalStudents) * 100 || 0).toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Active in class</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 border-green-200 dark:border-green-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
                Present Today
              </CardTitle>
              <UserCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900 dark:text-green-200">{overallStats.present}</div>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Absent: {overallStats.absent}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Late: {overallStats.late}</span>
                </div>
              </div>
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                {((overallStats.present / overallStats.totalStudents) * 100 || 0).toFixed(1)}% attendance rate
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20 border-purple-200 dark:border-purple-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
                Average Grade
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-900 dark:text-purple-200">
                {overallStats.averageGrade.toFixed(1)}%
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-purple-200 dark:bg-purple-800 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${overallStats.averageGrade}%` }}
                  ></div>
                </div>
                <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                  {overallStats.averageGrade >= 90 ? 'Excellent' : overallStats.averageGrade >= 80 ? 'Good' : 'Needs Improvement'}
                </span>
              </div>
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">Class performance</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20 border-orange-200 dark:border-orange-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
                Attendance Rate
              </CardTitle>
              <Activity className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-900 dark:text-orange-200">
                {overallStats.averageAttendance.toFixed(1)}%
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-orange-200 dark:bg-orange-800 rounded-full h-2">
                  <div
                    className="bg-orange-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${overallStats.averageAttendance}%` }}
                  ></div>
                </div>
                <span className="text-xs text-orange-700 dark:text-orange-300 font-medium">
                  {overallStats.averageAttendance >= 95 ? 'High' : overallStats.averageAttendance >= 85 ? 'Good' : 'Low'}
                </span>
              </div>
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Overall attendance</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Students List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-xl">Student Roster</CardTitle>
                  <CardDescription>Current class status and student information</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search students..."
                      className="pl-10 w-full sm:w-48"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="flex items-center gap-2">
                        <Filter className="h-4 w-4" />
                        Status
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          All Students
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter("present")}>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          Present
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter("absent")}>
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-600" />
                          Absent
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter("late")}>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          Late
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter("excused")}>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-blue-600" />
                          Excused
                        </div>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className={`group p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${statusColors[student.status].border
                      } ${statusColors[student.status].bg} hover:scale-[1.01]`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${statusColors[student.status].bg
                            } ${statusColors[student.status].border} border-2`}>
                            <User className={`h-6 w-6 ${statusColors[student.status].icon}`} />
                          </div>
                          <div className="absolute -bottom-1 -right-1">
                            {getStatusIcon(student.status)}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              {student.fullName}
                            </p>
                            {getStatusBadge(student.status)}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{student.studentId}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            <Clock className="inline h-3 w-3 mr-1" />
                            Last active: {formatTimeAgo(student.lastActive)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {student.grade}%
                            </div>
                            <Badge variant="outline" className="text-xs">
                              Grade
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {student.attendance}% attendance
                            </div>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer">
                              <User className="h-4 w-4 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer">
                              <MessageSquare className="h-4 w-4 mr-2" />
                              Send Message
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer">
                              <FileText className="h-4 w-4 mr-2" />
                              Update Status
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-600">
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              Flag Concern
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <span className="text-gray-600 dark:text-gray-400">
                            {student.courses.length} courses
                          </span>
                          <span className="text-gray-600 dark:text-gray-400">
                            Participation: {student.participation}%
                          </span>
                        </div>
                        <span className="text-gray-500 dark:text-gray-500 text-xs">
                          {student.email}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredStudents.length === 0 && (
                  <div className="text-center py-12">
                    <User className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500 dark:text-gray-400">No students found matching your criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("");
                        setStatusFilter("all");
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity & Announcements */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Live feed of student interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[300px] overflow-y-auto">
                  {data?.activities.map((activity) => {
                    const colors = activityColors[activity.type];
                    return (
                      <div
                        key={activity.id}
                        className={`p-3 rounded-lg border transition-all duration-200 hover:shadow-sm ${colors.bg} hover:scale-[1.01]`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${colors.bg}`}>
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                {activity.studentName}
                              </p>
                              <Badge
                                variant="outline"
                                className="text-xs font-normal"
                              >
                                {activity.course}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {activity.description}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTimeAgo(activity.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {(!data?.activities || data.activities.length === 0) && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <Clock className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                      <p>No recent activity to display.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Announcements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Recent Announcements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data?.recentAnnouncements.map((announcement) => (
                    <div
                      key={announcement.id}
                      className={`p-3 rounded-lg border ${announcement.type === 'urgent'
                        ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                        : announcement.type === 'warning'
                          ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800'
                          : 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
                        }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {announcement.title}
                        </p>
                        <Badge
                          variant={announcement.type === 'urgent' ? 'destructive' :
                            announcement.type === 'warning' ? 'secondary' : 'default'}
                          className="text-xs"
                        >
                          {announcement.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {announcement.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        {formatDate(announcement.date)}
                      </p>
                    </div>
                  ))}
                  {(!data?.recentAnnouncements || data.recentAnnouncements.length === 0) && (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <p className="text-sm">No announcements</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Attendance Trends */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Attendance Trends</CardTitle>
                <CardDescription>Last 5 class sessions attendance overview</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info("View detailed attendance report")}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Report
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {data?.attendance.map((day) => {
                const presentPercentage = (day.present / day.total) * 100;
                const barWidth = presentPercentage;
                const barColor = presentPercentage >= 90
                  ? 'bg-green-500'
                  : presentPercentage >= 70
                    ? 'bg-yellow-500'
                    : 'bg-red-500';

                return (
                  <div
                    key={day.date}
                    className="group p-4 rounded-xl border hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-all duration-200 hover:shadow-sm"
                  >
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                      {formatDate(day.date)}
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-green-600 dark:text-green-400">Present</span>
                        <span className="text-sm font-medium">{day.present}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-red-600 dark:text-red-400">Absent</span>
                        <span className="text-sm font-medium">{day.absent}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-yellow-600 dark:text-yellow-400">Late</span>
                        <span className="text-sm font-medium">{day.late}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-blue-600 dark:text-blue-400">Excused</span>
                        <span className="text-sm font-medium">{day.excused}</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Attendance Rate</p>
                        <p className={`text-sm font-semibold ${presentPercentage >= 90
                          ? 'text-green-600 dark:text-green-400'
                          : presentPercentage >= 70
                            ? 'text-yellow-600 dark:text-yellow-400'
                            : 'text-red-600 dark:text-red-400'
                          }`}>
                          {presentPercentage.toFixed(0)}%
                        </p>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${barWidth}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(!data?.attendance || data.attendance.length === 0) && (
                <div className="md:col-span-5 text-center py-12">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500 dark:text-gray-400">No attendance data available.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alerts Section */}
        {(overallStats.absent > 2 || overallStats.averageGrade < 70) && (
          <Alert className={`${overallStats.averageGrade < 70
            ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
            : 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800'
            }`}>
            <AlertTriangle className={`h-5 w-5 ${overallStats.averageGrade < 70
              ? 'text-red-600 dark:text-red-400'
              : 'text-yellow-600 dark:text-yellow-400'
              }`} />
            <AlertDescription className={`${overallStats.averageGrade < 70
              ? 'text-red-800 dark:text-red-300'
              : 'text-yellow-800 dark:text-yellow-300'
              }`}>
              <strong>Attention Needed:</strong>{" "}
              {overallStats.averageGrade < 70
                ? `Class average grade (${overallStats.averageGrade.toFixed(1)}%) is below 70%. Consider additional support.`
                : `${overallStats.absent} student${overallStats.absent > 1 ? 's have' : ' has'} been absent today. Consider reaching out to provide support.`
              }
            </AlertDescription>
            <Button
              variant="outline"
              size="sm"
              className={`ml-auto ${overallStats.averageGrade < 70
                ? 'text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30'
                : 'text-yellow-600 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                }`}
            >
              Take Action
            </Button>
          </Alert>
        )}
      </div>
    </DashboardLayout>
  );
}