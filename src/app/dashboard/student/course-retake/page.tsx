"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, BookOpen, CheckCircle, Clock, User, Calendar, TrendingDown, RotateCw } from "lucide-react";

interface RetakeCourse {
    id: string;
    code: string;
    name: string;
    creditHours: number;
    originalGrade: number;
    canRetake: boolean;
    isRegistered: boolean;
    retakeTeacher: string;
    retakeSchedule: string;
    semester: string;
    courseId: string;
    sectionId: string;
    enrollmentId: string;
}

interface Course {
    id: string;
    code: string;
    name: string;
    instructor: string;
    currentGrade: number;
    creditHours: number;
    semester?: string;
    enrollmentType?: string;
    isRetake?: boolean;
}

export default function CourseRetakePage() {
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [retakeCourses, setRetakeCourses] = useState<RetakeCourse[]>([]);
    const [activeRetakes, setActiveRetakes] = useState<Course[]>([]);
    const [user, setUser] = useState<{ fullName: string; role: string; profilePicture?: string; id: string } | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const storedUser = localStorage.getItem("user");
                if (storedUser) setUser(JSON.parse(storedUser));

                // Load available retake courses
                const retakeResponse = await fetch("/api/students/courses/retake", {
                    method: "GET",
                    cache: "no-store",
                });

                if (!retakeResponse.ok) {
                    throw new Error("Failed to load retake courses");
                }

                const retakeData = await retakeResponse.json();
                setRetakeCourses(retakeData);

                // Load current courses to see active retakes
                const coursesResponse = await fetch("/api/students/courses", {
                    method: "GET",
                    cache: "no-store",
                });

                if (coursesResponse.ok) {
                    const coursesData = await coursesResponse.json() as Course[];
                    const retakes = coursesData.filter(c => c.isRetake || c.enrollmentType === 'retake');
                    setActiveRetakes(retakes);
                }

            } catch (err: unknown) {
                const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleRegisterRetake = async (course: RetakeCourse) => {
        if (!course.canRetake || course.isRegistered) return;

        setRegistering(course.id);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch("/api/students/courses/retake", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    courseId: course.courseId,
                    sectionId: course.sectionId,
                    semester: course.semester
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Registration failed");
            }

            setSuccess(data.message || "Successfully registered for retake!");
            
            // Refresh the data
            const retakeResponse = await fetch("/api/students/courses/retake", {
                method: "GET",
                cache: "no-store",
            });
            if (retakeResponse.ok) {
                const retakeData = await retakeResponse.json();
                setRetakeCourses(retakeData);
            }

            // Also refresh current courses
            const coursesResponse = await fetch("/api/students/courses", {
                method: "GET",
                cache: "no-store",
            });
            if (coursesResponse.ok) {
                const coursesData = await coursesResponse.json() as Course[];
                const retakes = coursesData.filter(c => c.isRetake || c.enrollmentType === 'retake');
                setActiveRetakes(retakes);
            }

        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : "Registration failed";
            setError(errorMessage);
        } finally {
            setRegistering(null);
        }
    };

    const getGradeColor = (grade: number) => {
        if (grade >= 70) return "text-green-600";
        if (grade >= 60) return "text-amber-600";
        return "text-red-600";
    };

    return (
        <DashboardLayout user={user} loading={loading}>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Course Retakes</h1>
                        <p className="text-gray-600 mt-1">Register for course retakes to improve your grades</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200">
                            <RotateCw className="w-4 h-4 mr-1" />
                            {activeRetakes.length} Active Retake{activeRetakes.length !== 1 ? 's' : ''}
                        </Badge>
                        <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                            {retakeCourses.filter(c => c.canRetake).length} Available
                        </Badge>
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

                {success && (
                    <Alert className="flex items-start gap-2 border-green-200 bg-green-50">
                        <CheckCircle className="h-5 w-5 mt-0.5 text-green-600" />
                        <div>
                            <AlertTitle className="text-green-800">Success</AlertTitle>
                            <AlertDescription className="text-green-700">{success}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {/* Active Retakes Section */}
                {activeRetakes.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            Active Retakes
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeRetakes.map((course) => (
                                <Card key={course.id} className="border-green-200 bg-green-50">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-lg text-green-900">
                                                {course.code} - {course.name}
                                            </CardTitle>
                                            <Badge className="bg-green-100 text-green-800 border-green-200">
                                                Active
                                            </Badge>
                                        </div>
                                        <CardDescription className="text-green-700">
                                            Currently enrolled in retake
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-green-800">Credit Hours:</span>
                                            <span className="font-medium">{course.creditHours}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-green-800">Instructor:</span>
                                            <span className="font-medium">{course.instructor}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-green-800">Semester:</span>
                                            <span className="font-medium">{course.semester || 'Current'}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Available Retakes Section */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-amber-600" />
                        Available for Retake
                        <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">
                            {retakeCourses.filter(c => c.canRetake).length}
                        </Badge>
                    </h2>

                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <Card key={i} className="border-gray-200">
                                    <CardHeader>
                                        <div className="space-y-2">
                                            <Skeleton className="h-6 w-48" />
                                            <Skeleton className="h-4 w-32" />
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </CardContent>
                                    <CardFooter>
                                        <Skeleton className="h-10 w-32" />
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : retakeCourses.length === 0 ? (
                        <Card className="border-gray-200">
                            <CardContent className="pt-6 text-center">
                                <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Retakes Available</h3>
                                <p className="text-gray-600">
                                    You don&apos;t have any courses eligible for retake at this time.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {retakeCourses.map((course) => (
                                <Card 
                                    key={course.id} 
                                    className={`border ${course.isRegistered ? 'border-green-200 bg-green-50' : course.canRetake ? 'border-amber-200' : 'border-gray-200'}`}
                                >
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="text-lg text-gray-900">
                                                    {course.code} - {course.name}
                                                </CardTitle>
                                                <CardDescription className="flex items-center gap-2 mt-1">
                                                    <span>{course.creditHours} Credits</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {course.semester}
                                                    </span>
                                                </CardDescription>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                {course.isRegistered ? (
                                                    <Badge className="bg-green-100 text-green-800 border-green-200">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        Registered
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                                        Available
                                                    </Badge>
                                                )}
                                                <div className={`text-sm font-bold ${getGradeColor(course.originalGrade)}`}>
                                                    {course.originalGrade}% Previous Grade
                                                </div>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Instructor:</span>
                                            <span className="font-medium">{course.retakeTeacher}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Schedule:</span>
                                            <span className="font-medium">{course.retakeSchedule}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Status:</span>
                                            <span className={`font-medium ${course.originalGrade < 50 ? 'text-red-600' : 'text-amber-600'}`}>
                                                {course.originalGrade < 50 ? 'Failed' : 'Need Improvement'}
                                            </span>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        {course.isRegistered ? (
                                            <Button 
                                                disabled 
                                                className="w-full bg-green-100 text-green-800 hover:bg-green-100 border-green-200"
                                            >
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                Already Registered
                                            </Button>
                                        ) : (
                                            <Button
                                                onClick={() => handleRegisterRetake(course)}
                                                disabled={!course.canRetake || registering === course.id}
                                                className="w-full bg-amber-600 hover:bg-amber-700"
                                            >
                                                {registering === course.id ? (
                                                    <>
                                                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                                                        Registering...
                                                    </>
                                                ) : (
                                                    <>
                                                        <RotateCw className="w-4 h-4 mr-2" />
                                                        Register for Retake
                                                    </>
                                                )}
                                            </Button>
                                        )}
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Information Section */}
                <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                        <CardTitle className="text-blue-900 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5" />
                            Retake Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-blue-800">
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></div>
                            <p>Courses with grades below 70% are eligible for retake.</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></div>
                            <p>You can only register for one retake per course at a time.</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></div>
                            <p>Retake grades will replace your original grade in your transcript.</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></div>
                            <p>Contact your academic advisor if you have questions about retake policies.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}