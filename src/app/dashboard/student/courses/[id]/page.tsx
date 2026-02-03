"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Clock, CheckCircle2, XCircle, BookOpen, Upload, User, Calendar, FileText, Download, BarChart3, Users, Award } from "lucide-react";

interface Assignment {
    id: string;
    title: string;
    dueDate: string;
    status: "pending" | "completed" | "overdue";
    description?: string;
    points?: number;
    submitted?: boolean;
}

interface CourseDetail {
    id: string;
    code: string;
    name: string;
    instructor: string;
    instructorAvatarUrl?: string;
    instructorEmail?: string;
    creditHours: number;
    currentGrade: number;
    semester: string;
    description?: string;
    assignments: Assignment[];
    resources?: {
        id: string;
        title: string;
        type: "book" | "pdf" | "video" | "link";
        url?: string;
    }[];
}

function StatusBadge({ status }: { status: Assignment["status"] }) {
    switch (status) {
        case "pending":
            return (
                <Badge className="bg-amber-100 text-amber-800 border-amber-200 flex items-center gap-1">
                    <Clock size={14} />
                    Pending
                </Badge>
            );
        case "completed":
            return (
                <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
                    <CheckCircle2 size={14} />
                    Completed
                </Badge>
            );
        case "overdue":
            return (
                <Badge className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1">
                    <XCircle size={14} />
                    Overdue
                </Badge>
            );
    }
}

function ResourceIcon({ type }: { type: string }) {
    switch (type) {
        case "book": return <BookOpen className="w-4 h-4 text-blue-500" />;
        case "pdf": return <FileText className="w-4 h-4 text-red-500" />;
        case "video": return <Download className="w-4 h-4 text-purple-500" />;
        case "link": return <Users className="w-4 h-4 text-green-500" />;
        default: return <FileText className="w-4 h-4 text-gray-500" />;
    }
}

export default function CourseDetailPage() {
    const params = useParams();
    const courseId = params?.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [course, setCourse] = useState<CourseDetail | null>(null);
    const [user, setUser] = useState<{ fullName: string; role: string; profilePicture?: string; id: string } | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    useEffect(() => {
        const fetchCourseDetails = async () => {
            if (!courseId) return;
            
            try {
                setLoading(true);
                // Real API call to your route.ts
                const response = await fetch(`/api/students/courses/course-details/${courseId}`);
                
                if (!response.ok) {
                    throw new Error(response.status === 404 ? "Course details not found." : "Failed to load course.");
                }

                const data = await response.json();
                setCourse(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : "An unexpected error occurred.");
            } finally {
                setLoading(false);
            }
        };

        fetchCourseDetails();
    }, [courseId]);

    const getGradeColor = (grade: number) => {
        if (grade >= 90) return "text-green-600";
        if (grade >= 80) return "text-blue-600";
        if (grade >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    const pendingAssignments = course?.assignments.filter(a => a.status === "pending") || [];
    const completedAssignments = course?.assignments.filter(a => a.status === "completed") || [];

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8">
                {error && (
                    <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
                        <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
                        <div>
                            <AlertTitle className="text-red-800">Error</AlertTitle>
                            <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {loading ? (
                    <div className="space-y-6">
                        <Skeleton className="h-10 w-64 mb-4" />
                        <Skeleton className="h-40 rounded-2xl mb-6" />
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <Skeleton className="h-8 w-48" />
                                <Skeleton className="h-32 rounded-xl" />
                            </div>
                            <div className="space-y-6">
                                <Skeleton className="h-40 rounded-xl" />
                            </div>
                        </div>
                    </div>
                ) : course ? (
                    <>
                        {/* Course Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                <div className="flex-1">
                                    <Badge className="bg-white/20 text-white border-none mb-4">
                                        {course.semester}
                                    </Badge>
                                    <h1 className="text-3xl font-bold mb-2">
                                        {course.code} - {course.name}
                                    </h1>
                                    <p className="text-blue-100 text-lg opacity-90">
                                        {course.description}
                                    </p>
                                </div>
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-48">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold mb-1">{course.currentGrade}%</div>
                                        <div className="text-blue-100 text-sm">Current Grade</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-8">
                                {/* Instructor Section */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                                        <User className="w-5 h-5 text-blue-600" />
                                        Instructor
                                    </h2>
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-200 overflow-hidden">
                                            {course.instructorAvatarUrl ? (
                                                <img src={course.instructorAvatarUrl} alt={course.instructor} className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-8 h-8 text-blue-600" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 text-lg">{course.instructor}</h3>
                                            <p className="text-gray-600 text-sm">{course.instructorEmail}</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Assignments Section */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                            <Calendar className="w-5 h-5 text-amber-600" />
                                            Upcoming Assignments
                                        </h2>
                                    </div>
                                    {pendingAssignments.length === 0 ? (
                                        <p className="text-gray-500 italic text-center py-4">No pending assignments found.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {pendingAssignments.map((assignment) => (
                                                <div key={assignment.id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                                                        <StatusBadge status={assignment.status} />
                                                    </div>
                                                    <p className="text-sm text-gray-500 mb-4">Due: {assignment.dueDate}</p>
                                                    <button className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                                        <Upload size={16} /> Submit
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </div>

                            {/* Sidebar Info */}
                            <div className="space-y-8">
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                                        <BarChart3 className="w-5 h-5 text-purple-600" />
                                        Course Stats
                                    </h2>
                                    <div className="space-y-4">
                                        <div className="flex justify-between border-b pb-2">
                                            <span className="text-gray-500">Credits</span>
                                            <span className="font-medium">{course.creditHours}</span>
                                        </div>
                                        <div className="flex justify-between border-b pb-2">
                                            <span className="text-gray-500">Grade</span>
                                            <span className={`font-bold ${getGradeColor(course.currentGrade)}`}>{course.currentGrade}%</span>
                                        </div>
                                    </div>
                                </section>

                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                                        <BookOpen className="w-5 h-5 text-blue-600" />
                                        Resources
                                    </h2>
                                    <div className="space-y-3">
                                        {course.resources?.map((res) => (
                                            <a key={res.id} href={res.url} target="_blank" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-blue-50 transition-colors">
                                                <ResourceIcon type={res.type} />
                                                <span className="text-sm font-medium">{res.title}</span>
                                            </a>
                                        )) || <p className="text-gray-400 text-sm">No resources listed.</p>}
                                    </div>
                                </section>
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </DashboardLayout>
    );
}