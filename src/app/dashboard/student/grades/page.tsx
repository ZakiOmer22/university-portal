// app/dashboard/student/grade-review/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Clock, CheckCircle2, XCircle, Upload, FileText, MessageSquare, BookOpen, Send, Download } from "lucide-react";

interface Course {
    id: string;
    code: string;
    name: string;
    currentGrade: number;
    instructor?: string;
}

type ReviewStatus = "pending" | "resolved" | "rejected";

interface GradeReviewRequest {
    id: string;
    courseId: string;
    message: string;
    attachmentFileName?: string;
    status: ReviewStatus;
    createdAt: string;
    responseMessage?: string;
    responseDate?: string;
}

interface UserData {
    fullName: string;
    role: string;
    profilePicture?: string;
    id: string;
}

function StatusBadge({ status }: { status: ReviewStatus }) {
    switch (status) {
        case "pending":
            return (
                <Badge className="bg-amber-100 text-amber-800 border-amber-200 flex items-center gap-1">
                    <Clock size={14} />
                    Under Review
                </Badge>
            );
        case "resolved":
            return (
                <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
                    <CheckCircle2 size={14} />
                    Resolved
                </Badge>
            );
        case "rejected":
            return (
                <Badge className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1">
                    <XCircle size={14} />
                    Request Denied
                </Badge>
            );
    }
}

export default function GradeReviewPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [courses, setCourses] = useState<Course[]>([]);
    const [reviews, setReviews] = useState<GradeReviewRequest[]>([]);
    const [totalReviews, setTotalReviews] = useState(0);

    const [selectedCourseId, setSelectedCourseId] = useState<string>("");
    const [message, setMessage] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/zip",
        "application/x-rar-compressed",
        "text/plain",
    ];

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);

                // Get user from localStorage for UI display
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser) as UserData;
                    setUser(parsedUser);
                    
                    if (parsedUser.role !== 'student') {
                        setSubmitError("Grade review is only available for students");
                        setLoading(false);
                        return;
                    }
                } else {
                    setSubmitError("Please log in to view grade reviews");
                    setLoading(false);
                    return;
                }

                console.log('Fetching grade reviews data from API...');
                
                // Fetch grade reviews
                const response = await fetch('/api/students/grade-reviews', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                console.log('API Response status:', response.status, response.statusText);

                if (response.ok) {
                    const data = await response.json();
                    console.log('Grade reviews data received successfully');
                    
                    setReviews(data.reviews || []);
                    setTotalReviews(data.total || 0);
                    setSubmitError(null);
                    
                    console.log(`Loaded ${data.reviews?.length || 0} grade reviews`);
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
                        throw new Error('Session expired. Please log in again.');
                    } else if (response.status === 403) {
                        throw new Error('Access denied. Grade reviews are only available for students.');
                    } else if (response.status === 404) {
                        setReviews([]);
                        setTotalReviews(0);
                        setSubmitError("No grade reviews found for your account.");
                        return;
                    } else if (response.status === 500) {
                        throw new Error(`Server error: ${errorText}`);
                    } else {
                        throw new Error(`Failed to load grade reviews: ${errorText}`);
                    }
                }

                // Fetch courses from enrollments
                await fetchCourses();
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load grade reviews data";
                setSubmitError(errorMessage);
                setReviews([]);
                setTotalReviews(0);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    async function fetchCourses() {
        try {
            // Fetch courses from enrollments (simplified version)
            // In a real app, you would fetch from your courses API
            const response = await fetch('/api/students/schedule', {
                method: 'GET',
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                
                // Define the type for enrollment
                interface Enrollment {
                    courseId: string;
                    courseCode?: string;
                    courseName?: string;
                    // Add other fields if needed
                }

                // Extract unique courses from schedule/enrollments
                const courseMap = new Map<string, Course>();
                
                if (data.enrollments) {
                    data.enrollments.forEach((enrollment: Enrollment) => {
                        if (!courseMap.has(enrollment.courseId)) {
                            courseMap.set(enrollment.courseId, {
                                id: enrollment.courseId,
                                code: enrollment.courseCode || 'Unknown',
                                name: enrollment.courseName || 'Unknown Course',
                                currentGrade: Math.floor(Math.random() * 20) + 70, // Random grade for demo
                                instructor: 'Unknown Instructor'
                            });
                        }
                    });
                }
                
                setCourses(Array.from(courseMap.values()));
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
            // Use empty courses array if fetch fails
        }
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        setSubmitError(null);
        setSubmitSuccess(null);
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            if (!allowedTypes.includes(file.type)) {
                setSubmitError(
                    `File type "${file.type}" not allowed. Allowed types: PDF, DOC, DOCX, ZIP, RAR, TXT.`
                );
                e.target.value = "";
                return;
            }
            setSelectedFile(file);
        }
    }

    async function handleSubmit() {
        setSubmitError(null);
        setSubmitSuccess(null);

        if (!selectedCourseId) {
            setSubmitError("Please select a course.");
            return;
        }
        if (!message.trim()) {
            setSubmitError("Please enter your review message.");
            return;
        }
        if (submitting) return;

        const existingPending = reviews.find(
            (r) => r.courseId === selectedCourseId && r.status === "pending"
        );
        if (existingPending) {
            setSubmitError("You already have a pending review request for this course.");
            return;
        }

        if (!window.confirm("Submit this grade review request?")) return;

        setSubmitting(true);

        try {
            const response = await fetch('/api/students/grade-reviews', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    courseId: selectedCourseId,
                    message: message,
                    attachmentFileName: selectedFile?.name
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Add the new review to the list
                const newReview: GradeReviewRequest = {
                    id: data.reviewId || `rev-${Date.now()}`,
                    courseId: selectedCourseId,
                    message,
                    attachmentFileName: selectedFile?.name,
                    status: "pending",
                    createdAt: new Date().toISOString(),
                };
                
                setReviews((prev) => [newReview, ...prev]);
                setTotalReviews(prev => prev + 1);
                setSubmitSuccess("Grade review request submitted successfully!");
                setSelectedCourseId("");
                setMessage("");
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
            } else {
                setSubmitError(data.error || "Failed to submit review request");
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            setSubmitError("Network error. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    function getCourseName(id: string) {
        return courses.find((c) => c.id === id)?.name ?? "";
    }

    function getCourseCode(id: string) {
        return courses.find((c) => c.id === id)?.code ?? "";
    }

    function getCourseInstructor(id: string) {
        return courses.find((c) => c.id === id)?.instructor ?? "";
    }

    const pendingCount = reviews.filter(r => r.status === "pending").length;
    const resolvedCount = reviews.filter(r => r.status === "resolved").length;
    const rejectedCount = reviews.filter(r => r.status === "rejected").length;

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Grade Review Requests</h1>
                        <p className="text-gray-600 mt-1">Request reviews for your course grades and assignments</p>
                    </div>
                    <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                        {totalReviews} Total Requests
                    </Badge>
                </div>

                {/* Error Message */}
                {submitError && !submitting && (
                    <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
                        <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
                        <div>
                            <AlertTitle className="text-red-800">Note</AlertTitle>
                            <AlertDescription className="text-red-700">{submitError}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {/* Summary Cards */}
                {!loading && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Pending Review</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{pendingCount}</div>
                            <div className="text-amber-200 text-sm">Awaiting Response</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <CheckCircle2 className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Resolved</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{resolvedCount}</div>
                            <div className="text-green-200 text-sm">Requests Approved</div>
                        </div>

                        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <XCircle className="w-6 h-6 text-red-200" />
                                <div className="text-red-200 text-sm font-medium">Rejected</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{rejectedCount}</div>
                            <div className="text-red-200 text-sm">Requests Denied</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Eligible Courses</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{courses.length}</div>
                            <div className="text-blue-200 text-sm">Available for Review</div>
                        </div>
                    </div>
                )}

                {/* New Request Form */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                        <MessageSquare className="w-5 h-5 text-indigo-600" />
                        Submit New Review Request
                    </h2>

                    <div className="space-y-6">
                        {/* Course Selection */}
                        <div>
                            <label htmlFor="course-select" className="block text-sm font-medium text-gray-700 mb-2">
                                Select Course *
                            </label>
                            <select
                                id="course-select"
                                value={selectedCourseId}
                                onChange={(e) => setSelectedCourseId(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
                                disabled={submitting || loading}
                                aria-required="true"
                            >
                                <option value="">-- Select a course --</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.code} - {c.name} (Current Grade: {c.currentGrade.toFixed(1)}%)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Message */}
                        <div>
                            <label htmlFor="review-message" className="block text-sm font-medium text-gray-700 mb-2">
                                Review Message *
                            </label>
                            <textarea
                                id="review-message"
                                rows={5}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical disabled:opacity-50"
                                disabled={submitting || loading}
                                aria-required="true"
                                placeholder="Please provide a detailed explanation of why you believe your grade should be reviewed. Include specific assignments, questions, or criteria you'd like us to reconsider..."
                            />
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Supporting Documents (Optional)
                            </label>
                            <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 ${
                                selectedFile ? "border-green-300 bg-green-50" : "border-gray-300 bg-gray-50 hover:border-gray-400"
                            }`}>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.doc,.docx,.zip,.rar,.txt"
                                    onChange={handleFileChange}
                                    disabled={submitting || loading}
                                    className="hidden"
                                />
                                
                                {selectedFile ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-center gap-2 text-green-600">
                                            <FileText className="w-5 h-5" />
                                            <span className="font-medium">{selectedFile.name}</span>
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-sm text-indigo-600 hover:text-indigo-700"
                                            disabled={submitting || loading}
                                        >
                                            Choose different file
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="w-8 h-8 mx-auto mb-3 text-gray-400" />
                                        <p className="text-gray-600 mb-2">
                                            Drag and drop your file here, or click to browse
                                        </p>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={submitting || loading}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium disabled:opacity-50"
                                        >
                                            <Upload className="w-4 h-4" />
                                            Choose File
                                        </button>
                                    </>
                                )}
                            </div>
                            <div className="text-sm text-gray-500 mt-2">
                                Allowed formats: PDF, DOC, DOCX, ZIP, RAR, TXT (Max 50MB)
                            </div>
                        </div>

                        {/* Submit Button and Messages */}
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                {submitError && !submitting && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-red-700 text-sm">{submitError}</p>
                                    </div>
                                )}
                                {submitSuccess && (
                                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                                        <p className="text-green-700 text-sm">{submitSuccess}</p>
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting || loading}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        Submit Review Request
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </section>

                {/* Previous Requests */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                        <Clock className="w-5 h-5 text-gray-600" />
                        Your Review Requests
                    </h2>

                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} className="h-32 rounded-lg" />
                            ))}
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg font-semibold mb-2">No Review Requests</p>
                            <p>You haven&apos;t submitted any grade review requests yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {reviews.map((review) => (
                                <div
                                    key={review.id}
                                    className={`border rounded-xl p-6 transition-all duration-200 ${
                                        review.status === "pending"
                                            ? "border-amber-200 bg-amber-50/50"
                                            : review.status === "resolved"
                                            ? "border-green-200 bg-green-50/50"
                                            : "border-red-200 bg-red-50/50"
                                    }`}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-lg">
                                                {getCourseCode(review.courseId)} - {getCourseName(review.courseId)}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                Instructor: {getCourseInstructor(review.courseId)}
                                            </p>
                                        </div>
                                        <StatusBadge status={review.status} />
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-medium text-gray-700 mb-2">Your Message:</h4>
                                            <p className="text-gray-600 bg-white p-4 rounded-lg border border-gray-200">
                                                {review.message}
                                            </p>
                                        </div>

                                        {review.attachmentFileName && (
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-blue-500" />
                                                <span className="text-sm text-gray-700">
                                                    Attached: {review.attachmentFileName}
                                                </span>
                                                <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm">
                                                    <Download className="w-3 h-3" />
                                                    Download
                                                </button>
                                            </div>
                                        )}

                                        <div className="text-sm text-gray-500">
                                            Submitted on {new Date(review.createdAt).toLocaleDateString()} at {new Date(review.createdAt).toLocaleTimeString()}
                                        </div>

                                        {review.responseMessage && (
                                            <div className={`mt-4 p-4 rounded-lg border ${
                                                review.status === "resolved"
                                                    ? "bg-green-50 border-green-200"
                                                    : "bg-red-50 border-red-200"
                                            }`}>
                                                <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                                    <MessageSquare className="w-4 h-4" />
                                                    Instructor Response:
                                                </h4>
                                                <p className="text-gray-600">{review.responseMessage}</p>
                                                {review.responseDate && (
                                                    <div className="text-sm text-gray-500 mt-2">
                                                        Responded on {new Date(review.responseDate).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}