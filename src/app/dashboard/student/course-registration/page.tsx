"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, BookOpen, Users, Clock, Calendar, Search, Filter, Plus, X, ChevronDown } from "lucide-react";

interface Course {
    id: string;
    code: string;
    name: string;
    instructor: string;
    instructorAvatar?: string;
    creditHours: number;
    schedule: string;
    semester: string;
    availableSlots: number;
    description?: string;
    prerequisites?: string[];
    department: string;
}

interface ApiCourse {
    id?: string;
    courseId?: string;
    code?: string;
    courseCode?: string;
    title?: string;
    name?: string;
    instructor?: string;
    instructorAvatar?: string;
    creditHours?: number;
    credits?: number;
    schedule?: string;
    semester?: string;
    availableSlots?: number;
    capacity?: number;
    description?: string;
    prerequisites?: string[];
    department?: string;
}

interface Enrollment {
    enrollmentId: string;
    courseId: string;
    sectionId: string;
    status: string;
    semester?: string;
}

interface RegisterRequest {
    studentId: string;
    sectionId: string;
    semester: string;
}

interface UnregisterRequest {
    studentId: string;
    enrollmentId: string;
}

const getCurrentSemester = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    if (month >= 1 && month <= 5) return `Spring ${year}`;
    if (month >= 6 && month <= 8) return `Summer ${year}`;
    return `Fall ${year}`;
};

const getAvailableSemesters = () => {
    const current = getCurrentSemester();
    const year = new Date().getFullYear();
    const semesters = [current];

    if (current.includes("Spring")) {
        semesters.push(`Summer ${year}`, `Fall ${year}`);
    } else if (current.includes("Summer")) {
        semesters.push(`Fall ${year}`, `Spring ${year + 1}`);
    } else if (current.includes("Fall")) {
        semesters.push(`Spring ${year + 1}`, `Summer ${year + 1}`);
    }

    return [...new Set(semesters)];
};

export default function CourseRegistrationPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<{ fullName: string; role: string; profilePicture?: string; id: string } | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("all");
    const [selectedSemester, setSelectedSemester] = useState(getCurrentSemester());

    const [registeredCourseIds, setRegisteredCourseIds] = useState<string[]>([]);
    const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

    const availableSemesters = getAvailableSemesters();

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser) as { fullName: string; role: string; profilePicture?: string; id: string };
                setUser(parsed);
            } catch {
                setError("Invalid user data in localStorage");
            }
        } else {
            setError("Please log in to access course registration");
        }
    }, []);

    useEffect(() => {
        if (!user?.id || user.role !== "student") return;
        loadSemesterData(selectedSemester);
    }, [user?.id, selectedSemester]);

    async function loadSemesterData(semester: string) {
        setLoading(true);
        setError(null);

        try {
            console.log(`[Frontend] Loading courses for semester: ${semester}`);

            const coursesUrl = `/api/students/courses/available?semester=${encodeURIComponent(semester)}`;
            const coursesRes = await fetch(coursesUrl, { credentials: "include" });

            console.log(`[Frontend] Courses API status: ${coursesRes.status}`);

            if (!coursesRes.ok) {
                let msg = `Courses API failed (${coursesRes.status})`;
                try {
                    const err = await coursesRes.json() as { error?: string };
                    msg += err.error ? ` - ${err.error}` : '';
                } catch { }
                throw new Error(msg);
            }

            const rawCourses = await coursesRes.json() as ApiCourse[];
            console.log(`[Frontend] Received ${rawCourses.length} courses`);

            const formattedCourses: Course[] = rawCourses.map((course) => ({
                id: course.id || course.courseId || `temp-${Math.random().toString(36).slice(2, 10)}`,
                code: course.code || course.courseCode || "N/A",
                name: course.title || course.name || "Unnamed Course",
                instructor: course.instructor || "Not Assigned",
                instructorAvatar:
                    course.instructorAvatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(course.instructor || "Instructor")}&background=4F46E5&color=fff`,
                creditHours: course.creditHours || course.credits || 3,
                schedule: course.schedule || "TBA",
                semester: course.semester || semester,
                availableSlots: course.availableSlots ?? course.capacity ?? 0,
                description: course.description || "No description available",
                prerequisites: course.prerequisites || [],
                department: course.department || "General",
            }));

            setAvailableCourses(formattedCourses);

            if (user?.id) {
                console.log(`[Frontend] Starting enrollments fetch in background for user: ${user.id}`);

                fetch(`/api/students/${user.id}/enrollments`, {
                    credentials: "include",
                })
                    .then(async (enrollRes) => {
                        if (enrollRes.ok) {
                            const data = await enrollRes.json() as Enrollment[];
                            setEnrollments(data);

                            const thisSemEnroll = data.filter((e) => !e.semester || e.semester === semester);
                            const ids = thisSemEnroll
                                .filter((e) => e.status === "enrolled" || e.status === "active")
                                .map((e) => e.sectionId);

                            setRegisteredCourseIds(ids);
                            console.log(`[Frontend] Enrollments loaded successfully: ${ids.length} registered`);
                        } else {
                            console.warn('[Frontend] Enrollments failed:', enrollRes.status);
                            setEnrollments([]);
                            setRegisteredCourseIds([]);
                        }
                    })
                    .catch((err: unknown) => {
                        console.error('[Frontend] Enrollments background error:', err);
                        setEnrollments([]);
                        setRegisteredCourseIds([]);
                    });
            }

        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Failed to load courses";
            console.error("[Frontend] Load error:", message);
            setError(message);
            setAvailableCourses([]);
            setRegisteredCourseIds([]);
        } finally {
            setLoading(false);
        }
    }

    async function registerCourse(sectionId: string) {
        if (!user?.id) {
            setError("Please log in to register");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/students/enrollments/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    studentId: user.id,
                    sectionId,
                    semester: selectedSemester,
                } satisfies RegisterRequest),
            });

            if (!res.ok) {
                const errBody = (await res.json()) as { error?: string };
                throw new Error(errBody.error || "Registration failed");
            }

            setRegisteredCourseIds((prev) => [...prev, sectionId]);
            setEnrollments((prev) => [
                ...prev,
                { enrollmentId: "", courseId: sectionId, sectionId, status: "enrolled", semester: selectedSemester },
            ]);
            setAvailableCourses((prev) =>
                prev.map((c) =>
                    c.id === sectionId ? { ...c, availableSlots: Math.max(0, c.availableSlots - 1) } : c
                )
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Could not register");
        } finally {
            setLoading(false);
        }
    }

    async function unregisterCourse(sectionId: string) {
        if (!user?.id) {
            setError("Please log in to unregister");
            return;
        }

        setLoading(true);
        try {
            const enrollment = enrollments.find(
                (e) => e.sectionId === sectionId && (!e.semester || e.semester === selectedSemester)
            );

            if (!enrollment?.enrollmentId) {
                throw new Error("Enrollment not found – refresh the page");
            }

            const res = await fetch("/api/enrollments/unregister", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    studentId: user.id,
                    enrollmentId: enrollment.enrollmentId,
                } satisfies UnregisterRequest),
            });

            if (!res.ok) {
                const errBody = (await res.json()) as { error?: string };
                throw new Error(errBody.error || "Unregistration failed");
            }

            setRegisteredCourseIds((prev) => prev.filter((id) => id !== sectionId));
            setEnrollments((prev) =>
                prev.filter((e) => !(e.sectionId === sectionId && (!e.semester || e.semester === selectedSemester)))
            );
            setAvailableCourses((prev) =>
                prev.map((c) => (c.id === sectionId ? { ...c, availableSlots: c.availableSlots + 1 } : c))
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Could not unregister");
        } finally {
            setLoading(false);
        }
    }

    // ... (rest of the filteredCourses, totalCredits, and JSX remain exactly as you had them)
    const filteredCourses = availableCourses.filter((course) => {
        const matchesSearch =
            course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.instructor.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDept = selectedDepartment === "all" || course.department === selectedDepartment;
        const matchesSem = course.semester === selectedSemester;

        return matchesSearch && matchesDept && matchesSem;
    });

    const departments = ["all", ...new Set(
        availableCourses
            .filter((c) => c.semester === selectedSemester)
            .map((c) => c.department)
    )];

    const totalCredits = registeredCourseIds.reduce((sum, id) => {
        const course = availableCourses.find((c) => c.id === id && c.semester === selectedSemester);
        return sum + (course?.creditHours || 0);
    }, 0);

    const handleSemesterChange = (semester: string) => {
        setSelectedSemester(semester);
        setSearchTerm("");
        setSelectedDepartment("all");
    };

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Course Registration</h1>
                        <p className="text-gray-600 mt-1">Browse and register for available courses</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {registeredCourseIds.length} Registered
                        </Badge>

                        <div className="relative">
                            <select
                                className="appearance-none bg-white border border-gray-300 rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
                                value={selectedSemester}
                                onChange={(e) => handleSemesterChange(e.target.value)}
                                disabled={loading}
                            >
                                {availableSemesters.map((semester) => (
                                    <option key={semester} value={semester}>
                                        {semester}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {error && (
                    <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
                        <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
                        <div>
                            <AlertTitle className="text-red-800">Error</AlertTitle>
                            <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {!loading && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Registered Courses</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{registeredCourseIds.length}</div>
                            <div className="text-indigo-200 text-sm">{selectedSemester}</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Total Credits</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalCredits}</div>
                            <div className="text-blue-200 text-sm">Enrolled Hours</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Users className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Available Courses</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{availableCourses.filter(c => c.semester === selectedSemester).length}</div>
                            <div className="text-green-200 text-sm">Open for Registration</div>
                        </div>
                    </div>
                )}

                {!loading && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search courses by name, code, or instructor..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <select
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    value={selectedDepartment}
                                    onChange={(e) => setSelectedDepartment(e.target.value)}
                                >
                                    {departments.map((dept) => (
                                        <option key={dept} value={dept}>
                                            {dept === "all" ? "All Departments" : dept}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-3 flex-1">
                                        <Skeleton className="h-6 w-48" />
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-4 w-64" />
                                    </div>
                                    <Skeleton className="h-10 w-24 rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredCourses.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Courses Found</h3>
                        <p className="text-gray-600 max-w-md mx-auto">
                            {searchTerm || selectedDepartment !== "all"
                                ? "No courses match your search criteria. Try adjusting your filters."
                                : availableCourses.length === 0
                                    ? `No courses are currently available for ${selectedSemester} semester.`
                                    : "No courses match your current filters."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredCourses.map((course) => {
                            const isRegistered = registeredCourseIds.includes(course.id);
                            const isFull = course.availableSlots === 0;

                            return (
                                <div
                                    key={course.id}
                                    className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 ${isRegistered ? "border-green-200 bg-green-50/50" : ""
                                        }`}
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-3 h-8 rounded-full"></div>
                                                        <div>
                                                            <h3 className="text-xl font-bold text-gray-900">
                                                                {course.code} - {course.name}
                                                            </h3>
                                                            <div className="flex items-center gap-4 mt-1">
                                                                <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                                                    {course.department}
                                                                </Badge>
                                                                <span className="text-sm text-gray-500">{course.creditHours} Credits</span>
                                                                <Badge variant="outline" className="text-xs">
                                                                    {course.semester}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <p className="text-gray-600 mt-2">{course.description}</p>

                                                    <div className="flex items-center gap-6 text-sm text-gray-600 mt-3">
                                                        <div className="flex items-center gap-2">
                                                            <img
                                                                src={course.instructorAvatar}
                                                                alt={course.instructor}
                                                                className="w-6 h-6 rounded-full"
                                                            />
                                                            <span>{course.instructor}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="w-4 h-4" />
                                                            <span>{course.schedule}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Users className="w-4 h-4" />
                                                            <span>{course.availableSlots} slots available</span>
                                                        </div>
                                                    </div>

                                                    {course.prerequisites && course.prerequisites.length > 0 && (
                                                        <div className="mt-3">
                                                            <span className="text-sm font-medium text-gray-700">Prerequisites: </span>
                                                            <div className="flex flex-wrap gap-1 mt-1">
                                                                {course.prerequisites.map((prereq, index) => (
                                                                    <Badge
                                                                        key={index}
                                                                        variant="secondary"
                                                                        className="bg-amber-100 text-amber-800 border-amber-200 text-xs"
                                                                    >
                                                                        {prereq}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 items-start lg:items-end justify-between lg:justify-start">
                                            {isRegistered ? (
                                                <div className="flex flex-col gap-3">
                                                    <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1 text-sm py-1 px-3">
                                                        <CheckCircle2 size={14} />
                                                        Registered
                                                    </Badge>
                                                    <button
                                                        onClick={() => unregisterCourse(course.id)}
                                                        className="flex items-center gap-2 px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 text-sm"
                                                        disabled={loading}
                                                    >
                                                        <X size={14} />
                                                        Unregister
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => registerCourse(course.id)}
                                                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${isFull
                                                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                                                        }`}
                                                    disabled={loading || isFull}
                                                    aria-label={`Register for ${course.name}`}
                                                >
                                                    <Plus size={16} />
                                                    {isFull ? "Course Full" : "Register"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}