// app/dashboard/student/schedule/page.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, BookOpen, Loader2 } from "lucide-react";

interface CourseSchedule {
    id: string;
    sectionId: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    teacherName: string;
    teacherId: string;
    room: string;
    building: string;
    dayOfWeek: number; // 1=Monday, 7=Sunday
    startTime: string; // "HH:mm" format
    endTime: string; // "HH:mm" format
    semester: string;
    academicYear: number;
    type: "lecture" | "lab" | "tutorial" | "seminar";
    credits: number;
    color?: string;
}

interface StudentEnrollment {
    id: string;
    studentId: string;
    sectionId: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    status: "enrolled" | "dropped" | "completed";
    semester: string;
    academicYear: number;
}

interface ScheduleResponse {
    schedule: CourseSchedule[];
    enrollments: StudentEnrollment[];
    currentSemester: string;
    academicYear: number;
}

interface TodaySchedule {
    currentClass: CourseSchedule | null;
    upcomingClasses: CourseSchedule[];
    completedClasses: CourseSchedule[];
}

interface UserData {
    fullName: string;
    role: string;
    profilePicture?: string;
    id: string;
}

// Helper: get day name from day number (1=Monday, 7=Sunday)
function getDayName(dayNumber: number): string {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return days[dayNumber - 1] || "Unknown";
}

// Helper: get day number from day name
function getDayNumber(dayName: string): number {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return days.indexOf(dayName) + 1;
}

// Helper: convert "HH:mm" to minutes since midnight
function timeToMinutes(t: string): number {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
}

function formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// Helper: get current day number (1=Monday, 7=Sunday)
function getTodayDayNumber(): number {
    const day = new Date().getDay(); // 0=Sunday, 1=Monday, etc.
    return day === 0 ? 7 : day; // Convert to 1=Monday, 7=Sunday
}

// Helper: get current time in minutes
function getCurrentTimeMinutes(): number {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
}

// Helper: generate color based on course code
function getCourseColor(courseCode: string): string {
    const colors = [
        "border-l-blue-500 bg-blue-50",
        "border-l-green-500 bg-green-50",
        "border-l-purple-500 bg-purple-50",
        "border-l-amber-500 bg-amber-50",
        "border-l-pink-500 bg-pink-50",
        "border-l-indigo-500 bg-indigo-50",
        "border-l-emerald-500 bg-emerald-50",
        "border-l-rose-500 bg-rose-50",
        "border-l-cyan-500 bg-cyan-50",
        "border-l-violet-500 bg-violet-50",
    ];

    // Simple hash function based on course code
    let hash = 0;
    for (let i = 0; i < courseCode.length; i++) {
        hash = courseCode.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
}

export default function StudentSchedulePage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<UserData | null>(null);
    const [schedule, setSchedule] = useState<CourseSchedule[]>([]);
    const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
    const [currentSemester, setCurrentSemester] = useState<string>("");
    const [academicYear, setAcademicYear] = useState<number>(0);
    const [currentWeek, setCurrentWeek] = useState(0);

    useEffect(() => {
        async function fetchScheduleData() {
            try {
                setLoading(true);
                setError(null);

                // Get user from localStorage for UI display
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser) as UserData;
                    setUser(parsedUser);
                    
                    if (parsedUser.role !== 'student') {
                        setError("Schedule is only available for students");
                        setLoading(false);
                        return;
                    }
                } else {
                    // User should be logged in and redirected by middleware
                    setError("Please log in to view your schedule");
                    setLoading(false);
                    return;
                }

                console.log('Fetching schedule data from API...');
                
                // Simple fetch - cookies are sent automatically with credentials: 'include'
                const response = await fetch('/api/students/schedule', {
                    method: 'GET',
                    credentials: 'include', // This sends cookies automatically
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                console.log('API Response status:', response.status, response.statusText);

                if (response.ok) {
                    const data = await response.json() as ScheduleResponse;
                    console.log('Schedule data received successfully');
                    
                    // Filter only enrolled courses
                    const enrolledCourseIds = data.enrollments
                        .filter(e => e.status === 'enrolled')
                        .map(e => e.courseId);

                    const enrolledSchedule = data.schedule.filter(s => 
                        enrolledCourseIds.includes(s.courseId)
                    );

                    setSchedule(enrolledSchedule);
                    setEnrollments(data.enrollments);
                    setCurrentSemester(data.currentSemester);
                    setAcademicYear(data.academicYear);
                    setError(null);
                    
                    console.log(`Loaded ${enrolledSchedule.length} schedule items for ${enrolledCourseIds.length} enrolled courses`);
                } else {
                    // Try to get error details
                    let errorText = `HTTP ${response.status}: ${response.statusText}`;
                    try {
                        const errorData = await response.json();
                        errorText = errorData.error || JSON.stringify(errorData);
                    } catch {
                        try {
                            errorText = await response.text();
                        } catch {
                            console.error('Failed to read error response body');
                        }
                    }

                    console.error('API Error details:', errorText);

                    if (response.status === 401) {
                        // Authentication failed - token expired or invalid
                        // Clear localStorage and show error
                        localStorage.removeItem("user");
                        throw new Error('Session expired. Please log in again.');
                    } else if (response.status === 403) {
                        throw new Error('Access denied. Schedule is only available for students.');
                    } else if (response.status === 404) {
                        // No schedule data found
                        setSchedule([]);
                        setEnrollments([]);
                        setCurrentSemester("Not Available");
                        setAcademicYear(new Date().getFullYear());
                        setError("No schedule data found for your account.");
                        return;
                    } else if (response.status === 500) {
                        throw new Error(`Server error: ${errorText}`);
                    } else {
                        throw new Error(`Failed to load schedule: ${errorText}`);
                    }
                }
            } catch (err) {
                console.error('Error fetching schedule:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load schedule data";
                setError(errorMessage);
                setSchedule([]);
                setEnrollments([]);
                setCurrentSemester("Not Available");
                setAcademicYear(new Date().getFullYear());
            } finally {
                setLoading(false);
            }
        }

        fetchScheduleData();
    }, []);

    // Get today's schedule
    const getTodaySchedule = (): TodaySchedule => {
        const today = getTodayDayNumber();
        const currentTime = getCurrentTimeMinutes();

        const todayClasses = schedule.filter(c => c.dayOfWeek === today);

        const currentClass = todayClasses.find(c => {
            const start = timeToMinutes(c.startTime);
            const end = timeToMinutes(c.endTime);
            return currentTime >= start && currentTime <= end;
        }) || null;

        const upcomingClasses = todayClasses
            .filter(c => {
                const start = timeToMinutes(c.startTime);
                return start > currentTime;
            })
            .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

        const completedClasses = todayClasses
            .filter(c => {
                const end = timeToMinutes(c.endTime);
                return end < currentTime;
            })
            .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

        return {
            currentClass,
            upcomingClasses,
            completedClasses
        };
    };

    // Calculate statistics
    const totalClasses = schedule.length;
    const totalHours = schedule.reduce((total, course) => {
        const start = timeToMinutes(course.startTime);
        const end = timeToMinutes(course.endTime);
        return total + (end - start) / 60;
    }, 0);

    const uniqueTeachers = new Set(schedule.map(course => course.teacherId)).size;
    const uniqueRooms = new Set(schedule.map(course => `${course.building}-${course.room}`)).size;

    // Get schedule for a specific day
    const getScheduleForDay = (dayName: string) => {
        const dayNumber = getDayNumber(dayName);
        return schedule.filter(c => c.dayOfWeek === dayNumber);
    };

    // Days of the week to display
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    const todaySchedule = getTodaySchedule();

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Weekly Schedule</h1>
                        <p className="text-gray-600 mt-1">
                            Your class timetable for {currentSemester} {academicYear}
                        </p>
                    </div>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 text-sm py-1 px-3">
                        {totalClasses} Classes
                    </Badge>
                </div>

                {/* Error Message */}
                {error && (
                    <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
                        <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
                        <div>
                            <AlertTitle className="text-red-800">Note</AlertTitle>
                            <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {/* Current Class Banner */}
                {todaySchedule.currentClass && (
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Clock className="w-5 h-5 text-green-200" />
                                    <span className="text-green-200 font-medium">Currently in class</span>
                                </div>
                                <h2 className="text-2xl font-bold mb-1">
                                    {todaySchedule.currentClass.courseCode} - {todaySchedule.currentClass.courseName}
                                </h2>
                                <div className="flex items-center gap-4 text-green-100">
                                    <div className="flex items-center gap-1">
                                        <User className="w-4 h-4" />
                                        <span>{todaySchedule.currentClass.teacherName}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <MapPin className="w-4 h-4" />
                                        <span>{todaySchedule.currentClass.building} - Room {todaySchedule.currentClass.room}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        <span>Until {formatTime(todaySchedule.currentClass.endTime)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                                <div className="text-2xl font-bold">{formatTime(todaySchedule.currentClass.endTime)}</div>
                                <div className="text-green-200 text-sm">Ends at</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Schedule Summary */}
                {!loading && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Total Classes</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalClasses}</div>
                            <div className="text-blue-200 text-sm">This Week</div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-purple-200" />
                                <div className="text-purple-200 text-sm font-medium">Class Hours</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalHours.toFixed(1)}</div>
                            <div className="text-purple-200 text-sm">Hours/Week</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <User className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Instructors</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{uniqueTeachers}</div>
                            <div className="text-green-200 text-sm">Teachers</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <MapPin className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Locations</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{uniqueRooms}</div>
                            <div className="text-amber-200 text-sm">Different Rooms</div>
                        </div>
                    </div>
                )}

                {/* Weekly Schedule */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-600" />
                            Weekly Timetable
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentWeek(prev => prev - 1)}
                                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
                                disabled={currentWeek === 0}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-medium text-gray-700 px-3">
                                Week {currentWeek + 1}
                            </span>
                            <button
                                onClick={() => setCurrentWeek(prev => prev + 1)}
                                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="border rounded-xl p-4">
                                    <Skeleton className="h-6 w-24 mb-3" />
                                    <Skeleton className="h-20 w-full rounded-lg" />
                                </div>
                            ))}
                        </div>
                    ) : schedule.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No Schedule Available</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                {error ? "Failed to load schedule data. Please try again later." :
                                    `You are not enrolled in any courses for ${currentSemester} ${academicYear}. 
                  Visit the courses page to enroll.`}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            {days.map((day) => {
                                const isToday = day === getDayName(getTodayDayNumber());
                                const dayCourses = getScheduleForDay(day);

                                return (
                                    <div
                                        key={day}
                                        className={`border rounded-xl p-4 transition-all duration-200 ${isToday
                                            ? "border-blue-500 bg-blue-50 shadow-sm"
                                            : "border-gray-200 bg-gray-50 hover:border-gray-300"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className={`font-bold text-lg ${isToday ? "text-blue-900" : "text-gray-900"
                                                }`}>
                                                {day}
                                            </h3>
                                            {isToday && (
                                                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                                    Today
                                                </Badge>
                                            )}
                                        </div>

                                        {dayCourses.length > 0 ? (
                                            <div className="space-y-3">
                                                {dayCourses.map((course) => {
                                                    const colorClass = getCourseColor(course.courseCode);

                                                    return (
                                                        <div
                                                            key={`${course.id}-${course.startTime}`}
                                                            className={`rounded-lg p-3 border-l-4 shadow-sm hover:shadow-md transition-all duration-200 ${colorClass}`}
                                                        >
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div>
                                                                    <h4 className="font-semibold text-gray-900 text-sm">
                                                                        {course.courseCode}
                                                                    </h4>
                                                                    <p className="text-xs text-gray-600 line-clamp-1">
                                                                        {course.courseName}
                                                                    </p>
                                                                </div>
                                                                <Badge
                                                                    variant="secondary"
                                                                    className={`text-xs ${course.type === 'lab'
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : course.type === 'tutorial'
                                                                            ? 'bg-amber-100 text-amber-800'
                                                                            : course.type === 'seminar'
                                                                                ? 'bg-purple-100 text-purple-800'
                                                                                : 'bg-blue-100 text-blue-800'
                                                                        }`}
                                                                >
                                                                    {course.type}
                                                                </Badge>
                                                            </div>

                                                            <div className="space-y-1 text-xs text-gray-600">
                                                                <div className="flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" />
                                                                    <span>{formatTime(course.startTime)} - {formatTime(course.endTime)}</span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <MapPin className="w-3 h-3" />
                                                                    <span>{course.building} - {course.room}</span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <User className="w-3 h-3" />
                                                                    <span className="truncate">{course.teacherName}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="text-center py-6 text-gray-500">
                                                <BookOpen className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                                <p className="text-sm">No classes</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}