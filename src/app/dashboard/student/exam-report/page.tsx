// app/dashboard/student/exam-report/page.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Printer, Download, Flag, BookOpen, Calendar, Award, ChevronDown, BarChart3, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";

interface CourseScores {
    id: string;
    code: string;
    name: string;
    creditHours: number;
    midterm: number;
    final: number;
    assignment: number;
    total: number;
    gradePoint: number;
    semester: number;
    academicYear: string;
    instructor?: string;
    remarks?: string;
}

interface SemesterExamReport {
    semester: number;
    academicYear: string;
    courses: CourseScores[];
    semesterGPA: number;
    totalCredits: number;
    earnedCredits: number;
    attemptedCredits: number;
    passRate: number;
}

interface ApiResponse {
    examReports: SemesterExamReport[];
    currentSemester: SemesterExamReport | null;
    total: number;
    error?: string;
}

interface UserData {
    id: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    activated: boolean;
    studentId?: string;
    department?: string;
    program?: string;
}

const ITEMS_PER_PAGE = 1; // Since we show one semester at a time

function GradeBadge({ score }: { score: number }) {
    const getGradeColor = (score: number) => {
        if (score >= 90) return "bg-green-100 text-green-800 border-green-200";
        if (score >= 80) return "bg-blue-100 text-blue-800 border-blue-200";
        if (score >= 70) return "bg-yellow-100 text-yellow-800 border-yellow-200";
        if (score >= 60) return "bg-orange-100 text-orange-800 border-orange-200";
        return "bg-red-100 text-red-800 border-red-200";
    };

    return (
        <Badge className={`${getGradeColor(score)} font-mono font-bold`}>
            {score}
        </Badge>
    );
}

function getGPAStatus(gpa: number) {
    if (gpa >= 3.7) return { text: "Excellent", color: "text-green-600", bg: "bg-green-50", icon: <Award className="w-4 h-4" /> };
    if (gpa >= 3.3) return { text: "Very Good", color: "text-blue-600", bg: "bg-blue-50", icon: <Award className="w-4 h-4" /> };
    if (gpa >= 3.0) return { text: "Good", color: "text-yellow-600", bg: "bg-yellow-50", icon: <Award className="w-4 h-4" /> };
    if (gpa >= 2.0) return { text: "Satisfactory", color: "text-orange-600", bg: "bg-orange-50", icon: <AlertCircle className="w-4 h-4" /> };
    return { text: "Needs Improvement", color: "text-red-600", bg: "bg-red-50", icon: <AlertCircle className="w-4 h-4" /> };
}

export default function ExamReportPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [examReports, setExamReports] = useState<SemesterExamReport[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentSemester, setCurrentSemester] = useState<SemesterExamReport | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError(null);

                // Get user from localStorage for UI display
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as UserData;
                        setUser(parsedUser);
                        
                        if (parsedUser.role !== 'student') {
                            setError("Exam reports are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching exam report data from API...');
                
                // Fetch exam reports
                const response = await fetch('/api/students/exam-reports', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Exam report data received successfully');
                    
                    setExamReports(data.examReports || []);
                    setCurrentSemester(data.currentSemester);
                    setError(null);
                    
                    console.log(`Loaded ${data.examReports?.length || 0} semester reports`);
                } else {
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
                        localStorage.removeItem("user");
                        setError('Session expired. Please log in again.');
                    } else if (response.status === 403) {
                        setError('Access denied. Exam reports are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no exam reports found - return empty reports
                        setExamReports([]);
                        setCurrentSemester(null);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load exam reports: ${errorText}`);
                    }
                    
                    // Set empty reports on any error
                    setExamReports([]);
                    setCurrentSemester(null);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load exam report data";
                setError(errorMessage);
                setExamReports([]);
                setCurrentSemester(null);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Get current report based on pagination
    const totalPages = examReports.length;
    const currentReport = examReports[currentPage - 1] || currentSemester || null;

    // Calculate summary stats
    const totalSemesters = examReports.length;
    const averageGPA = examReports.length > 0 
        ? examReports.reduce((sum, report) => sum + report.semesterGPA, 0) / examReports.length 
        : 0;
    const totalCreditsEarned = examReports.reduce((sum, report) => sum + report.earnedCredits, 0);
    const totalCreditsAttempted = examReports.reduce((sum, report) => sum + report.attemptedCredits, 0);
    const overallPassRate = examReports.length > 0
        ? (examReports.reduce((sum, report) => sum + report.passRate, 0) / examReports.length) * 100
        : 0;

    const gpaStatus = currentReport ? getGPAStatus(currentReport.semesterGPA) : null;

    function printReport() {
        window.print();
    }

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Exam Performance Report</h1>
                        <p className="text-gray-600 mt-1">Detailed analysis of your academic performance by semester</p>
                    </div>
                    {!loading && examReports.length > 0 && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {totalSemesters} Semesters
                        </Badge>
                    )}
                </div>

                {/* Error Message */}
                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* Summary Cards */}
                {!loading && examReports.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Semesters</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalSemesters}</div>
                            <div className="text-indigo-200 text-sm">Completed</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Award className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Average GPA</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{averageGPA.toFixed(2)}</div>
                            <div className="text-green-200 text-sm">Cumulative</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BarChart3 className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Credits Earned</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalCreditsEarned}</div>
                            <div className="text-blue-200 text-sm">/{totalCreditsAttempted} Attempted</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Calendar className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Current Semester</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {currentReport?.semester || currentSemester?.semester || 'N/A'}
                            </div>
                            <div className="text-amber-200 text-sm">{currentReport?.academicYear || ''}</div>
                        </div>

                        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <AlertCircle className="w-6 h-6 text-red-200" />
                                <div className="text-red-200 text-sm font-medium">Pass Rate</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{overallPassRate.toFixed(1)}%</div>
                            <div className="text-red-200 text-sm">Overall Success</div>
                        </div>
                    </div>
                )}

                {/* Semester Selector / Pagination */}
                {!loading && examReports.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-gray-400" />
                                <label className="font-semibold text-gray-700">Select Semester:</label>
                            </div>
                            <div className="flex items-center gap-4 flex-1">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === 1
                                        ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                        : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                        }`}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>

                                <select
                                    className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                                    value={currentPage}
                                    onChange={(e) => setCurrentPage(Number(e.target.value))}
                                >
                                    {examReports.map((report, index) => (
                                        <option key={report.semester} value={index + 1}>
                                            Semester {report.semester} - {report.academicYear}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === totalPages
                                        ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                        : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                        }`}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="text-sm text-gray-600">
                                {currentPage} of {totalPages}
                            </div>
                        </div>
                    </div>
                )}

                {/* Exam Report Document */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-6">
                            <Skeleton className="h-12 w-64" />
                            <Skeleton className="h-32 w-full" />
                            <Skeleton className="h-96 w-full" />
                        </div>
                    ) : examReports.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Exam Reports</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No exam reports found. This could be because no exams have been graded yet or your results are being processed.
                            </p>
                        </div>
                    ) : !currentReport ? (
                        <div className="text-center py-12">
                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Report Available</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                Unable to load the selected exam report. Please try selecting a different semester.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Header Actions */}
                            <div className="border-b border-gray-200 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 print:hidden">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        Semester {currentReport.semester} - {currentReport.academicYear}
                                    </h2>
                                    <div className="flex items-center gap-4 mt-2">
                                        <Badge className={`${gpaStatus?.bg} ${gpaStatus?.color} border-0 flex items-center gap-1`}>
                                            {gpaStatus?.icon}
                                            {gpaStatus?.text}
                                        </Badge>
                                        <span className="text-sm text-gray-600">
                                            GPA: <span className="font-bold">{currentReport.semesterGPA.toFixed(2)}</span>
                                        </span>
                                        <span className="text-sm text-gray-600">
                                            Credits: <span className="font-bold">{currentReport.earnedCredits}/{currentReport.attemptedCredits}</span>
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={printReport}
                                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                                    >
                                        <Printer size={20} />
                                        Print Report
                                    </button>
                                    <button className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 font-medium transition-all duration-200">
                                        <Download size={20} />
                                        Download PDF
                                    </button>
                                </div>
                            </div>

                            {/* Report Content */}
                            <div className="p-8">
                                {/* Student Info & Summary */}
                                <div className="mb-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <Award className="w-5 h-5 text-indigo-600" />
                                                <div>
                                                    <div className="text-sm text-gray-500">Student Name</div>
                                                    <div className="font-semibold text-gray-900 text-lg">{user?.fullName || "Student"}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <BookOpen className="w-5 h-5 text-indigo-600" />
                                                <div>
                                                    <div className="text-sm text-gray-500">Student ID</div>
                                                    <div className="font-semibold text-gray-900">{user?.studentId || 'N/A'}</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <Calendar className="w-5 h-5 text-indigo-600" />
                                                <div>
                                                    <div className="text-sm text-gray-500">Program</div>
                                                    <div className="font-semibold text-gray-900">{user?.program || 'N/A'}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <BarChart3 className="w-5 h-5 text-indigo-600" />
                                                <div>
                                                    <div className="text-sm text-gray-500">Department</div>
                                                    <div className="font-semibold text-gray-900">{user?.department || 'N/A'}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Performance Summary */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
                                        <div className="text-center bg-white rounded-lg p-4 border border-gray-200">
                                            <div className="text-3xl font-bold text-indigo-600">{currentReport.semesterGPA.toFixed(2)}</div>
                                            <div className="text-sm text-gray-600">Semester GPA</div>
                                        </div>
                                        <div className="text-center bg-white rounded-lg p-4 border border-gray-200">
                                            <div className="text-3xl font-bold text-green-600">{currentReport.earnedCredits}</div>
                                            <div className="text-sm text-gray-600">Credits Earned</div>
                                        </div>
                                        <div className="text-center bg-white rounded-lg p-4 border border-gray-200">
                                            <div className="text-3xl font-bold text-blue-600">{currentReport.passRate.toFixed(1)}%</div>
                                            <div className="text-sm text-gray-600">Pass Rate</div>
                                        </div>
                                        <div className="text-center bg-white rounded-lg p-4 border border-gray-200">
                                            <div className="text-lg font-bold text-amber-600">
                                                {currentReport.courses.length} Courses
                                            </div>
                                            <div className="text-sm text-gray-600">Completed</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Exam Results Table */}
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                                        <BookOpen className="w-6 h-6 text-indigo-600" />
                                        Course Results
                                    </h3>

                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse">
                                            <thead>
                                                <tr className="bg-gray-50">
                                                    <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Course Code</th>
                                                    <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Course Name</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Credits</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Midterm</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Final</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Assignment</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Total Score</th>
                                                    <th className="px-4 py-3 text-center font-semibold text-gray-900 border-b">Grade Points</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentReport.courses.map((course) => (
                                                    <tr key={course.id} className="hover:bg-gray-50 border-b">
                                                        <td className="px-4 py-3 font-mono font-semibold">{course.code}</td>
                                                        <td className="px-4 py-3">{course.name}</td>
                                                        <td className="px-4 py-3 text-center">{course.creditHours}</td>
                                                        <td className="px-4 py-3 text-center">
                                                            <GradeBadge score={course.midterm} />
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <GradeBadge score={course.final} />
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <GradeBadge score={course.assignment} />
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 font-bold">
                                                                {course.total}
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 text-center font-mono font-semibold">
                                                            {course.gradePoint.toFixed(2)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-8 pt-6 border-t border-gray-200">
                                    <div className="text-sm text-gray-600">
                                        <p>This examination report is generated by the University Portal System.</p>
                                        <p>For any discrepancies, please contact the examination office within 7 days.</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Support Section */}
                {!loading && examReports.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 print:hidden">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Questions About Your Results?</h3>
                                <p className="text-gray-600">Report any discrepancies or request clarification for your exam scores.</p>
                            </div>
                            <Link
                                href="/dashboard/student/support"
                                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                            >
                                <Flag size={20} />
                                Report Issue
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4 landscape;
                        margin: 0.5in;
                    }
                    
                    body {
                        background: white !important;
                        font-size: 10pt;
                        line-height: 1.3;
                    }
                    
                    .print\\:hidden {
                        display: none !important;
                    }
                }
            `}</style>
        </DashboardLayout>
    );
}