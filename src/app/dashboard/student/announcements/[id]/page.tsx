"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    AlertCircle,
    ArrowLeft,
    User,
    Calendar,
    Clock,
    Tag,
    Eye,
    FileText,
    Bell,
    Megaphone,
    Building,
    GraduationCap,
    AlertTriangle,
    Share2,
    Bookmark,
    Printer
} from "lucide-react";

interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    authorName: string;
    authorRole?: string;
    authorEmail?: string;
    authorAvatar?: string;
    category: "General" | "Academic" | "Events" | "Emergency" | "Campus";
    priority: "high" | "normal" | "low";
    isRead: boolean;
    tags?: string[];
    attachments?: { name: string; url: string; size: string }[];
    expiresAt?: string;
    publishedDate?: string;
    lastUpdated?: string;
    views?: number;
    department?: string;
}

interface ApiResponse {
    announcement: Announcement | null;
    error?: string;
    message?: string;
}

interface UserData {
    uid: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    isActive: boolean;
    isApproved: boolean;
}

function PriorityBadge({ priority }: { priority: Announcement["priority"] }) {
    switch (priority) {
        case "high":
            return (
                <Badge className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1">
                    <AlertTriangle size={12} />
                    High Priority
                </Badge>
            );
        case "normal":
            return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Normal</Badge>;
        case "low":
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Low</Badge>;
        default:
            return null;
    }
}

function CategoryBadge({ category }: { category: Announcement["category"] }) {
    const icons = {
        General: Megaphone,
        Academic: GraduationCap,
        Events: Calendar,
        Emergency: AlertTriangle,
        Campus: Building
    };

    const colors = {
        General: "bg-indigo-100 text-indigo-800 border-indigo-200",
        Academic: "bg-green-100 text-green-800 border-green-200",
        Events: "bg-amber-100 text-amber-800 border-amber-200",
        Emergency: "bg-red-100 text-red-800 border-red-200",
        Campus: "bg-purple-100 text-purple-800 border-purple-200"
    };

    const Icon = icons[category];

    return (
        <Badge className={`${colors[category]} flex items-center gap-1`}>
            <Icon size={12} />
            {category}
        </Badge>
    );
}

function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatRelativeTime(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInHours < 1) {
        return 'Just now';
    } else if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    } else if (diffInDays < 7) {
        return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
    } else {
        return date.toLocaleDateString();
    }
}

export default function AnnouncementDetailPage() {
    const params = useParams();
    const router = useRouter();
    const announcementId = params?.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState<Announcement | null>(null);
    const [user, setUser] = useState<UserData | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError(null);

                // Get user from localStorage
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as UserData;
                        setUser(parsedUser);

                        if (parsedUser.role !== 'student') {
                            setError("Announcements are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                    }
                }

                console.log('Fetching announcement details from API...');

                // Fetch announcement details
                const response = await fetch(`/api/students/announcements/${announcementId}`, {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Announcement details received successfully');

                    if (data.announcement) {
                        setAnnouncement(data.announcement);
                        setError(null);
                    } else {
                        setError(data.error || 'Announcement not found');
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
                        setError('Access denied. This announcement is not available.');
                    } else if (response.status === 404) {
                        setError('Announcement not found.');
                    } else {
                        setError(`Failed to load announcement: ${errorText}`);
                    }
                }
            } catch (err) {
                console.error('Error fetching announcement details:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load announcement data";
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        }

        if (announcementId) {
            fetchData();
        }
    }, [announcementId]);

    const formatAnnouncementContent = (content: string) => {
        return content.split('\n').map((paragraph, index) => {
            if (paragraph.trim() === '') {
                return <br key={index} />;
            }

            // Check for headings
            if (paragraph.startsWith('# ')) {
                return <h2 key={index} className="text-2xl font-bold text-gray-900 mt-6 mb-3">{paragraph.substring(2)}</h2>;
            } else if (paragraph.startsWith('## ')) {
                return <h3 key={index} className="text-xl font-bold text-gray-900 mt-5 mb-2">{paragraph.substring(3)}</h3>;
            } else if (paragraph.startsWith('### ')) {
                return <h4 key={index} className="text-lg font-bold text-gray-900 mt-4 mb-2">{paragraph.substring(4)}</h4>;
            }

            // Check for bold text with **
            if (paragraph.includes('**')) {
                const parts = paragraph.split('**');
                return (
                    <p key={index} className="text-gray-700 mb-4 leading-relaxed">
                        {parts.map((part, i) =>
                            i % 2 === 1 ? (
                                <strong key={i} className="font-semibold text-gray-900">{part}</strong>
                            ) : (
                                part
                            )
                        )}
                    </p>
                );
            }

            // Check for bullet points
            if (paragraph.trim().startsWith('- ') || paragraph.trim().startsWith('• ')) {
                return (
                    <li key={index} className="text-gray-700 mb-1 ml-4 list-disc">
                        {paragraph.trim().substring(2)}
                    </li>
                );
            }

            // Check for numbered lists
            if (paragraph.match(/^\d+\.\s/)) {
                return (
                    <li key={index} className="text-gray-700 mb-1 ml-4 list-decimal">
                        {paragraph.substring(paragraph.indexOf('. ') + 2)}
                    </li>
                );
            }

            return <p key={index} className="text-gray-700 mb-4 leading-relaxed">{paragraph}</p>;
        });
    };

    const handleDownload = (attachment: { name: string; url: string; size: string }) => {
        console.log('Downloading:', attachment.name);
        alert(`Downloading ${attachment.name}...`);
    };

    const handlePrint = () => {
        window.print();
    };

    // Map UserData to User for DashboardLayout
    const mappedUser = user
        ? {
            id: user.uid,
            fullName: user.fullName,
            role: user.role,
            profileImage: user.profileImage,
            email: user.email,
        }
        : null;

    return (
        <DashboardLayout user={mappedUser} loading={loading}>
            <div className="space-y-8 max-w-5xl mx-auto">
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => router.push('/dashboard/student/announcements')}
                    className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200"
                    aria-label="Go back to announcements list"
                >
                    <ArrowLeft size={18} />
                    Back to Announcements
                </button>

                {/* Error Message */}
                {error && !loading && (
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
                        <Skeleton className="h-10 w-3/4" />
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            <div className="flex items-start gap-4 mb-6">
                                <Skeleton className="w-16 h-16 rounded-full" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-6 w-48" />
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-4 w-24" />
                                </div>
                            </div>
                            <Skeleton className="h-4 w-full mb-3" />
                            <Skeleton className="h-4 w-full mb-3" />
                            <Skeleton className="h-4 w-3/4 mb-3" />
                            <Skeleton className="h-4 w-full mb-3" />
                            <Skeleton className="h-4 w-5/6" />
                        </div>
                    </div>
                ) : announcement ? (
                    <div className="space-y-6">
                        {/* Announcement Header */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                        <PriorityBadge priority={announcement.priority} />
                                        <CategoryBadge category={announcement.category} />
                                        {!announcement.isRead && (
                                            <Badge className="bg-white/20 text-white border-none">New</Badge>
                                        )}
                                    </div>
                                    <h1 className="text-3xl md:text-4xl font-bold mb-3">{announcement.title}</h1>
                                    <p className="text-indigo-100 text-lg opacity-90">
                                        Official announcement from {announcement.authorName}
                                    </p>
                                </div>
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                                    <div className="text-2xl font-bold mb-1">
                                        {formatRelativeTime(announcement.date)}
                                    </div>
                                    <div className="text-indigo-100 text-sm">Published</div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            {/* Announcement Content */}
                            <div className="lg:col-span-3 space-y-8">
                                {/* Announcement Body */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                                    <div className="flex items-start gap-6 mb-8">
                                        {announcement.authorAvatar ? (
                                            <img
                                                src={announcement.authorAvatar}
                                                alt={`${announcement.authorName} avatar`}
                                                className="w-20 h-20 rounded-full object-cover border-4 border-indigo-100"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center border-4 border-indigo-200">
                                                <User className="w-10 h-10 text-indigo-600" />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <h2 className="text-xl font-bold text-gray-900 mb-2">{announcement.authorName}</h2>
                                            {announcement.authorRole && (
                                                <p className="text-gray-600 mb-1">{announcement.authorRole}</p>
                                            )}
                                            {announcement.authorEmail && (
                                                <p className="text-gray-500 text-sm mb-2">{announcement.authorEmail}</p>
                                            )}
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <Calendar className="w-4 h-4" />
                                                <span>{formatDate(announcement.date)}</span>
                                                {announcement.views !== undefined && (
                                                    <>
                                                        <Eye className="w-4 h-4 ml-4" />
                                                        <span>{announcement.views} views</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 pt-8">
                                        <div className="prose max-w-none text-gray-800 leading-relaxed">
                                            {formatAnnouncementContent(announcement.content)}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    {announcement.tags && announcement.tags.length > 0 && (
                                        <div className="mt-8 pt-8 border-t border-gray-200">
                                            <div className="flex items-center gap-2 mb-3">
                                                <Tag className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm font-medium text-gray-700">Tags:</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {announcement.tags.map((tag, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="bg-gray-100 text-gray-700 hover:bg-gray-200"
                                                    >
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </section>
                                {/* Attachments */}
                                {announcement.attachments && announcement.attachments.length > 0 && (
                                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
                                            <FileText className="w-5 h-5 text-blue-600" />
                                            Attachments ({announcement.attachments.length})
                                        </h3>
                                        <div className="space-y-3">
                                            {announcement.attachments.map((attachment, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 cursor-pointer"
                                                    onClick={() => handleDownload(attachment)}
                                                >
                                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                                        <FileText className="w-6 h-6 text-blue-600" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-medium text-gray-900 truncate">{attachment.name}</h4>
                                                        <p className="text-sm text-gray-500">{attachment.size}</p>
                                                    </div>
                                                    <button
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 font-medium text-sm whitespace-nowrap"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDownload(attachment);
                                                        }}
                                                    >
                                                        Download
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* Expiry Notice */}
                                {announcement.expiresAt && new Date(announcement.expiresAt) > new Date() && (
                                    <section className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                        <div className="flex items-start gap-3">
                                            <Clock className="w-5 h-5 text-amber-600 mt-0.5" />
                                            <div>
                                                <p className="font-medium text-amber-800 mb-1">This announcement expires soon</p>
                                                <p className="text-sm text-amber-700">
                                                    Valid until: {formatDate(announcement.expiresAt)}
                                                </p>
                                            </div>
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* Sidebar - Quick Actions & Info */}
                            <div className="space-y-6">
                                {/* Announcement Actions */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Actions</h3>
                                    <div className="space-y-3">
                                        <button
                                            onClick={handlePrint}
                                            className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 text-left"
                                        >
                                            <Printer className="w-4 h-4 text-indigo-600" />
                                            <div>
                                                <div className="font-medium text-gray-900">Print</div>
                                                <div className="text-sm text-gray-600">Print this announcement</div>
                                            </div>
                                        </button>

                                        <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all duration-200 text-left">
                                            <Share2 className="w-4 h-4 text-green-600" />
                                            <div>
                                                <div className="font-medium text-gray-900">Share</div>
                                                <div className="text-sm text-gray-600">Share with others</div>
                                            </div>
                                        </button>

                                        <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all duration-200 text-left">
                                            <Bookmark className="w-4 h-4 text-amber-600" />
                                            <div>
                                                <div className="font-medium text-gray-900">Save</div>
                                                <div className="text-sm text-gray-600">Save for later</div>
                                            </div>
                                        </button>
                                    </div>
                                </section>

                                {/* Announcement Information */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Announcement Info</h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Status:</span>
                                            <Badge className={announcement.isRead ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}>
                                                {announcement.isRead ? "Read" : "Unread"}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Priority:</span>
                                            <PriorityBadge priority={announcement.priority} />
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Category:</span>
                                            <CategoryBadge category={announcement.category} />
                                        </div>
                                        {announcement.department && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Department:</span>
                                                <span className="font-medium text-gray-900">{announcement.department}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Published:</span>
                                            <span className="font-medium text-gray-900">{formatRelativeTime(announcement.date)}</span>
                                        </div>
                                        {announcement.lastUpdated && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Last Updated:</span>
                                                <span className="font-medium text-gray-900">{formatRelativeTime(announcement.lastUpdated)}</span>
                                            </div>
                                        )}
                                        {announcement.views !== undefined && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Views:</span>
                                                <span className="font-medium text-gray-900">{announcement.views}</span>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {/* Related Announcements (Placeholder) */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Related</h3>
                                    <div className="space-y-3">
                                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <p className="font-medium text-gray-900 text-sm mb-1">Campus Maintenance</p>
                                            <p className="text-xs text-gray-600">Library will be closed this weekend...</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <p className="font-medium text-gray-900 text-sm mb-1">Exam Schedule</p>
                                            <p className="text-xs text-gray-600">Final exam dates announced for Spring...</p>
                                        </div>
                                        <button
                                            onClick={() => router.push('/dashboard/student/announcements')}
                                            className="w-full text-center text-indigo-600 hover:text-indigo-700 font-medium text-sm pt-2"
                                        >
                                            View all announcements →
                                        </button>
                                    </div>
                                </section>
                            </div>
                        </div>

                        {/* Footer Navigation */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-8 border-t border-gray-200">
                            <button
                                onClick={() => router.push('/dashboard/student/announcements')}
                                className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200"
                            >
                                <ArrowLeft size={16} />
                                Back to Announcements List
                            </button>
                            <div className="flex items-center gap-4">
                                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium text-sm">
                                    Mark as Read
                                </button>
                                <button
                                    onClick={handlePrint}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium text-sm"
                                >
                                    Print Announcement
                                </button>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </DashboardLayout>
    );
}