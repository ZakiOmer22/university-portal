"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, MapPin, Calendar, User, BookOpen, GraduationCap } from "lucide-react";
import StudentIDCard from "@/components/student/StudentIDCard";

interface Student {
    id: string;
    fullName: string;
    email: string;
    studentId: string;
    universityId: string;
    department: string;
    program: string;
    academicYear: string;
    enrollmentDate: string;
    gpa: number;
    standing: string;
    phone?: string;
    address?: string;
    dob?: string;
    profilePicture?: string;
    attendancePercentage: number;
    semesterProgress: number;
}

export default function StudentProfilePage() {
    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<Student | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<{
        id: string;
        email: string; fullName: string; role: string; profilePicture?: string
    } | null>(null);

    useEffect(() => {
        async function loadStudentData() {
            try {
                const storedUser = localStorage.getItem("user");
                const token = localStorage.getItem("auth-token");

                if (!storedUser) {
                    setError("Please log in first");
                    setLoading(false);
                    return;
                }

                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);

                if (token) {
                    const response = await fetch('/api/students/me', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });

                    if (response.ok) {
                        const data = await response.json();

                        const studentData: Student = {
                            id: data.id || parsedUser.id,
                            fullName: data.fullName || parsedUser.fullName || "N/A",
                            profilePicture: data.profileImage || data.profilePicture || parsedUser.profilePicture,
                            email: data.email || parsedUser.email,
                            phone: data.phone || data.phoneNumber || "Not Provided",
                            address: data.address || "Not Provided",
                            dob: data.dateOfBirth || data.dob || undefined,
                            studentId: data.studentNumber || data.studentId || data.universityId || "N/A",
                            universityId: data.universityId || data.studentNumber || "N/A",
                            department: data.department || "General Science",
                            program: data.program || (data.currentSemester !== "Not Set" ? data.currentSemester : "Undergraduate"),
                            enrollmentDate: data.enrollmentDate || "2026-01-31",
                            academicYear: String(data.academicYear || data.enrollmentYear || "2026"),
                            gpa: data.gpa ? parseFloat(data.gpa) : 3.8,
                            standing: data.standing || "Good Standing",
                            attendancePercentage: typeof data.attendancePercentage === "number" ? data.attendancePercentage : 100,
                            semesterProgress: typeof data.semesterProgress === "number" ? data.semesterProgress : 100,
                        };

                        setStudent(studentData);
                        setLoading(false);
                        return;
                    }
                }

                // Fallback
                setStudent({
                    id: parsedUser.id || "N/A",
                    fullName: parsedUser.fullName || "N/A",
                    email: parsedUser.email || "N/A",
                    studentId: parsedUser.studentNumber || "N/A",
                    universityId: "N/A",
                    department: parsedUser.department || "N/A",
                    program: "N/A",
                    enrollmentDate: new Date().toISOString(),
                    academicYear: "2026",
                    gpa: 3.8,
                    standing: "Active",
                    attendancePercentage: 100,
                    semesterProgress: 100
                });

            } catch (err) {
                setError("Failed to sync profile data");
            } finally {
                setLoading(false);
            }
        }
        loadStudentData();
    }, []);

    return (
        <DashboardLayout user={user} loading={loading}>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Student Profile</h1>
                        <p className="text-gray-600 mt-1">View and manage your academic information</p>
                    </div>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 text-sm py-1 px-3">
                        Student Account
                    </Badge>
                </div>

                {error && (
                    <Alert variant="destructive" className="bg-red-50 border-red-200">
                        <AlertTitle className="text-red-800">Error</AlertTitle>
                        <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6"><Skeleton className="h-96 w-full" /></div>
                        <Skeleton className="h-80 w-full" />
                    </div>
                ) : student ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* Personal Information */}
                            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                                    <User className="w-5 h-5 text-blue-600" /> Personal Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                                        <p className="text-gray-900 font-semibold">{student.fullName}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Student ID</label>
                                        <p className="text-gray-900 font-semibold">{student.studentId}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Date of Birth</label>
                                        <p className="text-gray-900 font-semibold">{student.dob ? new Date(student.dob).toLocaleDateString() : "Not specified"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Academic Year</label>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <p className="text-gray-900 font-semibold">{student.academicYear}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Academic Information */}
                            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                                    <GraduationCap className="w-5 h-5 text-purple-600" /> Academic Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Department</label>
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-purple-500" />
                                            <p className="text-gray-900 font-semibold">{student.department}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Program</label>
                                        <p className="text-gray-900 font-semibold">{student.program}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Enrollment Date</label>
                                        <p className="text-gray-900 font-semibold">{new Date(student.enrollmentDate).toLocaleDateString()}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Current GPA</label>
                                        <div className="flex items-center gap-2">
                                            <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm font-bold">
                                                {student.gpa.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Contact Information */}
                            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                                    <Mail className="w-5 h-5 text-green-600" /> Contact Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Email Address</label>
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4 text-green-500" />
                                            <p className="text-green-600 font-semibold">{student.email}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-500">Phone Number</label>
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-blue-500" />
                                            <p className="text-gray-900 font-semibold">{student.phone}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="space-y-6">
                            <StudentIDCard student={student} />
                            
                            {/* Quick Actions RESTORED */}
                            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
                                <div className="space-y-3">
                                    <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all">
                                        <div className="font-medium text-gray-900">Update Profile</div>
                                        <div className="text-sm text-gray-600">Edit personal details</div>
                                    </button>
                                    <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all">
                                        <div className="font-medium text-gray-900">Download ID Card</div>
                                        <div className="text-sm text-gray-600">Get printable PDF</div>
                                    </button>
                                </div>
                            </section>
                        </div>
                    </div>
                ) : null}
            </div>
        </DashboardLayout>
    );
}