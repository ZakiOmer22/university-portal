// app/dashboard/student/transcript/page.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Printer, Download, Flag, Award, BookOpen, Calendar, User, Shield, ChevronLeft, ChevronRight, FileText, GraduationCap, CreditCard, BarChart3, AlertCircle } from "lucide-react";

interface CourseRecord {
    id: string;
    code: string;
    name: string;
    creditHours: number;
    grade: string;
    gradePoint: number;
    semester: number;
    academicYear: string;
    sectionId?: string;
    instructor?: string;
    remarks?: string;
}

interface SemesterRecord {
    semester: number;
    academicYear: string;
    courses: CourseRecord[];
    semesterGPA: number;
    totalCredits: number;
    earnedCredits: number;
    attemptedCredits: number;
}

interface TranscriptData {
    studentId: string;
    studentName: string;
    studentIdNumber: string;
    program: string;
    department: string;
    admissionYear: string;
    expectedGraduation: string;
    semesters: SemesterRecord[];
    cumulativeGPA: number;
    totalCreditsEarned: number;
    totalCreditsAttempted: number;
    academicStanding: string;
    issueDate: string;
    transcriptId: string;
    isOfficial: boolean;
    isSample?: boolean;
}

interface ApiResponse {
    transcript: TranscriptData;
    isSample?: boolean;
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
    admissionYear?: string;
}

function GradeBadge({ grade }: { grade: string }) {
    const getGradeColor = (grade: string): string => {
        const gradeMap: Record<string, string> = {
            "A": "bg-green-100 text-green-800 border-green-200",
            "A-": "bg-green-100 text-green-800 border-green-200",
            "B+": "bg-blue-100 text-blue-800 border-blue-200",
            "B": "bg-blue-100 text-blue-800 border-blue-200",
            "B-": "bg-blue-100 text-blue-800 border-blue-200",
            "C+": "bg-yellow-100 text-yellow-800 border-yellow-200",
            "C": "bg-yellow-100 text-yellow-800 border-yellow-200",
            "C-": "bg-yellow-100 text-yellow-800 border-yellow-200",
            "D+": "bg-orange-100 text-orange-800 border-orange-200",
            "D": "bg-orange-100 text-orange-800 border-orange-200",
            "D-": "bg-orange-100 text-orange-800 border-orange-200",
            "F": "bg-red-100 text-red-800 border-red-200",
            "W": "bg-gray-100 text-gray-800 border-gray-200",
            "I": "bg-purple-100 text-purple-800 border-purple-200",
            "P": "bg-teal-100 text-teal-800 border-teal-200",
            "NP": "bg-red-100 text-red-800 border-red-200"
        };
        return gradeMap[grade] || "bg-gray-100 text-gray-800 border-gray-200";
    };

    return (
        <Badge className={`${getGradeColor(grade)} font-mono font-bold`}>
            {grade}
        </Badge>
    );
}

function getGPAStatus(gpa: number): { text: string; color: string; bg: string } {
    if (gpa >= 3.7) return { text: "First Class Honors", color: "text-green-600", bg: "bg-green-50" };
    if (gpa >= 3.3) return { text: "Second Class Upper", color: "text-blue-600", bg: "bg-blue-50" };
    if (gpa >= 3.0) return { text: "Second Class Lower", color: "text-yellow-600", bg: "bg-yellow-50" };
    if (gpa >= 2.0) return { text: "Pass", color: "text-orange-600", bg: "bg-orange-50" };
    return { text: "Conditional", color: "text-red-600", bg: "bg-red-50" };
}

export default function TranscriptLetterPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [transcript, setTranscript] = useState<TranscriptData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0); // For paginating semesters
    const [showAllSemesters, setShowAllSemesters] = useState(false);
    const [downloadLoading, setDownloadLoading] = useState(false);
    const [isSampleData, setIsSampleData] = useState(false);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError(null);
                setIsSampleData(false);

                // Get user from localStorage for UI display
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as UserData;
                        setUser(parsedUser);
                        
                        if (parsedUser.role !== 'student') {
                            setError("Transcript is only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching transcript data from API...');
                
                // Fetch transcript
                const response = await fetch('/api/students/transcript', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Transcript data received successfully');
                    
                    if (data.transcript) {
                        setTranscript(data.transcript);
                        setIsSampleData(data.isSample || false);
                        setError(null);
                        console.log('Loaded transcript data for student:', data.transcript.studentName);
                    } else {
                        setError('No transcript data available');
                        setTranscript(null);
                    }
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
                        setError('Access denied. Transcript is only available for students.');
                    } else if (response.status === 404) {
                        // Generate sample data for demonstration
                        console.log('No transcript found, generating sample data for demonstration');
                        generateSampleTranscript();
                        setIsSampleData(true);
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load transcript: ${errorText}`);
                    }
                    
                    setTranscript(null);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                // Generate sample data on any error
                console.log('Error fetching transcript, generating sample data');
                generateSampleTranscript();
                setIsSampleData(true);
            } finally {
                setLoading(false);
            }
        }

        function generateSampleTranscript() {
            const sampleTranscript: TranscriptData = {
                studentId: 'demo-user-id',
                studentName: user?.fullName || 'Demo Student',
                studentIdNumber: user?.studentId || '2024-00123',
                program: user?.program || 'Bachelor of Computer Science',
                department: user?.department || 'Computer Science',
                admissionYear: user?.admissionYear || '2023',
                expectedGraduation: '2027',
                semesters: [
                    {
                        semester: 1,
                        academicYear: '2023-2024',
                        courses: [
                            { id: '1', code: 'CS101', name: 'Introduction to Programming', creditHours: 3, grade: 'A', gradePoint: 4.0, semester: 1, academicYear: '2023-2024', instructor: 'Dr. Smith' },
                            { id: '2', code: 'MATH101', name: 'Calculus I', creditHours: 4, grade: 'B+', gradePoint: 3.3, semester: 1, academicYear: '2023-2024', instructor: 'Prof. Johnson' },
                            { id: '3', code: 'ENG101', name: 'English Composition', creditHours: 3, grade: 'A-', gradePoint: 3.7, semester: 1, academicYear: '2023-2024', instructor: 'Dr. Williams' },
                        ],
                        semesterGPA: 3.67,
                        totalCredits: 10,
                        earnedCredits: 10,
                        attemptedCredits: 10
                    },
                    {
                        semester: 2,
                        academicYear: '2023-2024',
                        courses: [
                            { id: '4', code: 'CS102', name: 'Data Structures', creditHours: 3, grade: 'A', gradePoint: 4.0, semester: 2, academicYear: '2023-2024', instructor: 'Dr. Brown' },
                            { id: '5', code: 'MATH102', name: 'Calculus II', creditHours: 4, grade: 'B', gradePoint: 3.0, semester: 2, academicYear: '2023-2024', instructor: 'Prof. Davis' },
                            { id: '6', code: 'PHYS101', name: 'Physics I', creditHours: 4, grade: 'B+', gradePoint: 3.3, semester: 2, academicYear: '2023-2024', instructor: 'Dr. Miller' },
                        ],
                        semesterGPA: 3.43,
                        totalCredits: 11,
                        earnedCredits: 11,
                        attemptedCredits: 11
                    }
                ],
                cumulativeGPA: 3.55,
                totalCreditsEarned: 21,
                totalCreditsAttempted: 21,
                academicStanding: 'Good Standing',
                issueDate: new Date().toISOString(),
                transcriptId: `TR-${Date.now().toString().slice(-8)}`,
                isOfficial: false,
                isSample: true
            };
            
            setTranscript(sampleTranscript);
            setError(null);
        }

        fetchData();
    }, [user?.fullName, user?.studentId, user?.program, user?.department, user?.admissionYear]);

    // Calculate statistics
    const totalSemesters = transcript?.semesters.length || 0;
    const displayedSemesters = showAllSemesters 
        ? transcript?.semesters || []
        : transcript?.semesters.slice(currentPage, currentPage + 2) || [];

    const totalPages = Math.ceil((totalSemesters || 0) / 2);

    async function downloadPDF() {
        setDownloadLoading(true);
        try {
            const response = await fetch('/api/students/transcript', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.downloadUrl && data.downloadUrl !== '#') {
                    window.open(data.downloadUrl, '_blank');
                } else {
                    // Fallback to print if no download URL
                    window.print();
                }
            } else {
                // Fallback to print on error
                window.print();
            }
        } catch (err) {
            console.error('Error downloading PDF:', err);
            // Fallback to print
            window.print();
        } finally {
            setDownloadLoading(false);
        }
    }

    function printPDF() {
        window.print();
    }

    if (loading) {
        return (
            <DashboardLayout loading={true} user={user}>
                <div className="max-w-6xl mx-auto space-y-6">
                    <Skeleton className="h-12 w-64" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-96 w-full" />
                </div>
            </DashboardLayout>
        );
    }

    const gpaStatus = transcript ? getGPAStatus(transcript.cumulativeGPA) : getGPAStatus(0);

    return (
        <DashboardLayout loading={false} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 print:hidden">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Academic Transcript</h1>
                        <p className="text-gray-600 mt-2">Official record of your academic performance</p>
                    </div>
                    {!loading && transcript && (
                        <div className="flex gap-3">
                            <button
                                onClick={printPDF}
                                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <Printer size={20} />
                                Print Transcript
                            </button>
                            <button
                                onClick={downloadPDF}
                                disabled={downloadLoading}
                                className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 font-medium transition-all duration-200 disabled:opacity-50"
                            >
                                {downloadLoading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                                        Downloading...
                                    </>
                                ) : (
                                    <>
                                        <Download size={20} />
                                        Download PDF
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 print:hidden">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* Sample Data Warning */}
                {isSampleData && transcript && !error && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 print:hidden">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div>
                                <p className="text-yellow-800 font-medium">Sample Transcript Data</p>
                                <p className="text-yellow-700 text-sm mt-1">
                                    This is a sample transcript for demonstration purposes. Your actual transcript will be available once you complete courses and grades are posted.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Summary Cards */}
                {!loading && transcript && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 print:hidden">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Award className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Cumulative GPA</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{transcript.cumulativeGPA.toFixed(2)}</div>
                            <div className="text-indigo-200 text-sm">Overall Performance</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <GraduationCap className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Credits Earned</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{transcript.totalCreditsEarned}</div>
                            <div className="text-green-200 text-sm">Completed Courses</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Semesters</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalSemesters}</div>
                            <div className="text-blue-200 text-sm">Academic Terms</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BarChart3 className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Completion Rate</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {transcript.totalCreditsAttempted > 0 
                                    ? Math.round((transcript.totalCreditsEarned / transcript.totalCreditsAttempted) * 100)
                                    : 0}%
                            </div>
                            <div className="text-amber-200 text-sm">Credits Successfully Completed</div>
                        </div>

                        <div className={`${gpaStatus.bg} rounded-2xl p-6 border ${gpaStatus.color.replace('text-', 'border-')} shadow-lg`}>
                            <div className="flex items-center justify-between mb-3">
                                <Award className={`w-6 h-6 ${gpaStatus.color}`} />
                                <div className={`text-sm font-medium ${gpaStatus.color}`}>Academic Standing</div>
                            </div>
                            <div className={`text-3xl font-bold mb-1 ${gpaStatus.color}`}>{gpaStatus.text}</div>
                            <div className={`text-sm ${gpaStatus.color}`}>Current Status</div>
                        </div>
                    </div>
                )}

                {/* Transcript Document */}
                {!loading && transcript && (
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden print:shadow-none print:rounded-none print:border-0">
                        {/* University Header */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white print:bg-indigo-600 print:p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 relative bg-white rounded-xl p-2 print:w-16 print:h-16">
                                        <div className="w-full h-full bg-white flex items-center justify-center">
                                            <FileText className="w-12 h-12 text-indigo-600" />
                                        </div>
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold print:text-2xl">University of Hargeisa</h1>
                                        <p className="text-indigo-200 text-lg print:text-sm">Quality Education for National Development</p>
                                    </div>
                                </div>
                                <div className="text-right print:text-sm">
                                    <p className="text-indigo-200">Academic Transcript</p>
                                    <p className="font-semibold">Document No: {transcript.transcriptId}</p>
                                    {isSampleData && (
                                        <p className="text-indigo-200 text-sm italic">(Sample Data)</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Student Information */}
                        <div className="p-8 print:p-6 border-b border-gray-200">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <User className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Student Name</div>
                                            <div className="font-semibold text-gray-900 text-lg">{transcript.studentName}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Shield className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Student ID</div>
                                            <div className="font-semibold text-gray-900">{transcript.studentIdNumber}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <BookOpen className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Program</div>
                                            <div className="font-semibold text-gray-900">{transcript.program}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Date of Issue</div>
                                            <div className="font-semibold text-gray-900">
                                                {new Date(transcript.issueDate).toLocaleDateString('en-US', { 
                                                    year: 'numeric', 
                                                    month: 'long', 
                                                    day: 'numeric' 
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Award className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Admission Year</div>
                                            <div className="font-semibold text-gray-900">{transcript.admissionYear}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <GraduationCap className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <div className="text-sm text-gray-500">Department</div>
                                            <div className="font-semibold text-gray-900">{transcript.department}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Academic Summary */}
                        <div className="p-8 print:p-6 bg-gray-50 border-b border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-indigo-600">{transcript.cumulativeGPA.toFixed(2)}</div>
                                    <div className="text-sm text-gray-600">Cumulative GPA</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-green-600">{transcript.totalCreditsEarned}</div>
                                    <div className="text-sm text-gray-600">Total Credits Earned</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600">{transcript.totalCreditsAttempted}</div>
                                    <div className="text-sm text-gray-600">Total Credits Attempted</div>
                                </div>
                                <div className="text-center">
                                    <div className={`text-lg font-bold ${gpaStatus.color}`}>{gpaStatus.text}</div>
                                    <div className="text-sm text-gray-600">Academic Standing</div>
                                </div>
                            </div>
                        </div>

                        {/* Semester Transcripts */}
                        <div className="p-8 print:p-6">
                            {displayedSemesters.map((semesterRecord) => (
                                <div key={`${semesterRecord.semester}-${semesterRecord.academicYear}`} className="mb-12 last:mb-0 print:mb-8">
                                    <div className="flex items-center justify-between mb-6 print:mb-4">
                                        <h2 className="text-2xl font-bold text-gray-900 print:text-xl">
                                            Semester {semesterRecord.semester} - {semesterRecord.academicYear}
                                        </h2>
                                        <div className="flex items-center gap-4 text-sm text-gray-600">
                                            <span>GPA: <strong className="text-gray-900">{semesterRecord.semesterGPA.toFixed(2)}</strong></span>
                                            <span>Credits Earned: <strong className="text-gray-900">{semesterRecord.earnedCredits}</strong></span>
                                            <span>Credits Attempted: <strong className="text-gray-900">{semesterRecord.attemptedCredits}</strong></span>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse border border-gray-300 text-sm print:text-xs">
                                            <thead>
                                                <tr className="bg-indigo-50 print:bg-gray-100">
                                                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Course Code</th>
                                                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Course Name</th>
                                                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">Credits</th>
                                                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">Grade</th>
                                                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">Grade Points</th>
                                                    {semesterRecord.courses.some(c => c.instructor) && (
                                                        <th className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">Instructor</th>
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {semesterRecord.courses.map((course) => (
                                                    <tr key={course.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                                        <td className="border border-gray-300 px-4 py-3 font-mono">{course.code}</td>
                                                        <td className="border border-gray-300 px-4 py-3">{course.name}</td>
                                                        <td className="border border-gray-300 px-4 py-3 text-center">{course.creditHours}</td>
                                                        <td className="border border-gray-300 px-4 py-3 text-center">
                                                            <GradeBadge grade={course.grade} />
                                                        </td>
                                                        <td className="border border-gray-300 px-4 py-3 text-center font-mono">
                                                            {course.gradePoint.toFixed(2)}
                                                        </td>
                                                        {semesterRecord.courses.some(c => c.instructor) && (
                                                            <td className="border border-gray-300 px-4 py-3 text-center text-sm">
                                                                {course.instructor || '-'}
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}

                            {/* Pagination for semesters */}
                            {!showAllSemesters && totalPages > 1 && (
                                <div className="flex items-center justify-between mt-8 print:hidden">
                                    <div className="text-sm text-gray-600">
                                        Showing semesters {currentPage + 1}-{Math.min(currentPage + 2, totalSemesters)} of {totalSemesters}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            disabled={currentPage === 0}
                                            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                            className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === 0
                                                ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                }`}
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>
                                        
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 3) {
                                                    pageNum = i;
                                                } else if (currentPage === 0) {
                                                    pageNum = i;
                                                } else if (currentPage === totalPages - 1) {
                                                    pageNum = totalPages - 3 + i;
                                                } else {
                                                    pageNum = currentPage - 1 + i;
                                                }

                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => setCurrentPage(pageNum)}
                                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === pageNum
                                                            ? "bg-indigo-600 text-white border border-indigo-600"
                                                            : "text-gray-600 border border-gray-300 hover:bg-gray-100"
                                                            }`}
                                                    >
                                                        {pageNum + 1}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            disabled={currentPage >= totalPages - 1}
                                            onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                                            className={`p-2 rounded-lg border transition-all duration-200 ${currentPage >= totalPages - 1
                                                ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                }`}
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Show All Semesters Button */}
                            {!showAllSemesters && totalSemesters > 2 && (
                                <div className="text-center mt-8 print:hidden">
                                    <button
                                        onClick={() => setShowAllSemesters(true)}
                                        className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
                                    >
                                        Show All {totalSemesters} Semesters
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 p-8 print:p-6 border-t border-gray-200">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                <div className="text-sm text-gray-600">
                                    <p>This is an {transcript.isOfficial ? "official" : "unofficial"} document issued by the University of Hargeisa.</p>
                                    {isSampleData && (
                                        <p className="italic">This document contains sample data for demonstration purposes.</p>
                                    )}
                                    <p>Any alteration invalidates this transcript.</p>
                                </div>
                                <div className="text-right text-sm text-gray-600">
                                    <p>Registrar&apos;s Office</p>
                                    <p>University of Hargeisa</p>
                                    <p>Hargeisa, Somaliland</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Transcript Message */}
                {!loading && !transcript && !error && !isSampleData && (
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
                        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Transcript Available</h3>
                        <p className="text-gray-600 mb-6">
                            Your academic transcript is not available yet. This could be because you haven&apos;t completed any courses or your grades are still being processed.
                        </p>
                    </div>
                )}

                {/* Support Section */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 print:hidden">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Need Help with Your Transcript?</h3>
                            <p className="text-gray-600">Report any discrepancies or issues with your academic record.</p>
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
            </div>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 0.5in;
                    }
                    
                    body {
                        background: white !important;
                        font-size: 12pt;
                        line-height: 1.4;
                    }
                    
                    .print\\:hidden {
                        display: none !important;
                    }
                    
                    .print\\:max-w-none {
                        max-width: none !important;
                    }
                    
                    .print\\:mx-0 {
                        margin-left: 0 !important;
                        margin-right: 0 !important;
                    }
                    
                    .print\\:p-6 {
                        padding: 1.5rem !important;
                    }
                    
                    .print\\:mb-8 {
                        margin-bottom: 2rem !important;
                    }
                    
                    .print\\:text-2xl {
                        font-size: 1.5rem !important;
                    }
                    
                    .print\\:text-xl {
                        font-size: 1.25rem !important;
                    }
                    
                    .print\\:text-sm {
                        font-size: 0.875rem !important;
                    }
                    
                    .print\\:text-xs {
                        font-size: 0.75rem !important;
                    }
                    
                    .print\\:bg-gray-100 {
                        background-color: #f3f4f6 !important;
                    }
                    
                    .print\\:bg-indigo-600 {
                        background-color: #4f46e5 !important;
                    }
                    
                    .print\\:shadow-none {
                        box-shadow: none !important;
                    }
                    
                    .print\\:rounded-none {
                        border-radius: 0 !important;
                    }
                    
                    .print\\:border-0 {
                        border: 0 !important;
                    }
                    
                    .print\\:hover\\:bg-transparent:hover {
                        background-color: transparent !important;
                    }
                    
                    /* Hide all other elements */
                    body > *:not(#__next) {
                        display: none !important;
                    }
                }
            `}</style>
        </DashboardLayout>
    );
}