// app/dashboard/student/announcements/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Calendar, Filter, ChevronLeft, ChevronRight, Eye, Megaphone, BookOpen, Users, Clock, AlertCircle } from "lucide-react";

interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    authorId: string;
    authorName: string;
    authorRole?: string;
    category: "General" | "Academic" | "Events" | "Emergency" | "Campus";
    priority: "high" | "normal" | "low";
    isRead: boolean;
    tags?: string[];
    attachments?: string[];
    expiresAt?: string;
}

interface ApiResponse {
    announcements: Announcement[];
    total: number;
    unreadCount: number;
    error?: string;
}

interface UserData {
    id: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    activated: boolean;
}

const ITEMS_PER_PAGE = 6;

function CategoryBadge({ category }: { category: Announcement["category"] }) {
    const getCategoryConfig = (cat: Announcement["category"]) => {
        switch (cat) {
            case "General":
                return { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", icon: <Bell className="w-3 h-3" /> };
            case "Academic":
                return { bg: "bg-green-100", text: "text-green-800", border: "border-green-200", icon: <BookOpen className="w-3 h-3" /> };
            case "Events":
                return { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-200", icon: <Users className="w-3 h-3" /> };
            case "Emergency":
                return { bg: "bg-red-100", text: "text-red-800", border: "border-red-200", icon: <AlertCircle className="w-3 h-3" /> };
            case "Campus":
                return { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-200", icon: <Megaphone className="w-3 h-3" /> };
            default:
                return { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-200", icon: <Bell className="w-3 h-3" /> };
        }
    };

    const config = getCategoryConfig(category);
    return (
        <Badge className={`${config.bg} ${config.text} ${config.border} flex items-center gap-1`}>
            {config.icon}
            {category}
        </Badge>
    );
}

function PriorityBadge({ priority }: { priority: Announcement["priority"] }) {
    switch (priority) {
        case "high":
            return <Badge className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1">
                <AlertCircle size={12} />
                High Priority
            </Badge>;
        case "normal":
            return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Normal</Badge>;
        case "low":
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Low Priority</Badge>;
        default:
            return null;
    }
}

export default function AnnouncementsPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<"All" | Announcement["category"]>("All");
    const [filterPriority, setFilterPriority] = useState<"All" | Announcement["priority"]>("All");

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
                            setError("Announcements are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching announcements data from API...');
                
                // Fetch announcements
                const response = await fetch('/api/students/announcements', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Announcements data received successfully');
                    
                    setAnnouncements(data.announcements || []);
                    setError(null);
                    
                    console.log(`Loaded ${data.announcements?.length || 0} announcements`);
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
                        setError('Access denied. Announcements are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no announcements found - return empty announcements
                        setAnnouncements([]);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load announcements: ${errorText}`);
                    }
                    
                    // Set empty announcements on any error
                    setAnnouncements([]);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load announcements data";
                setError(errorMessage);
                setAnnouncements([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    const categories = ["All", "General", "Academic", "Events", "Emergency", "Campus"] as const;
    const priorities = ["All", "high", "normal", "low"] as const;

    // Filter announcements
    const filtered = announcements.filter((ann) => {
        const categoryMatch = selectedCategory === "All" || ann.category === selectedCategory;
        const priorityMatch = filterPriority === "All" || ann.priority === filterPriority;
        return categoryMatch && priorityMatch;
    });

    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Summary stats
    const totalAnnouncements = filtered.length;
    const unreadCount = filtered.filter(a => !a.isRead).length;
    const highPriorityCount = filtered.filter(a => a.priority === "high").length;
    const academicCount = filtered.filter(a => a.category === "Academic").length;
    const eventsCount = filtered.filter(a => a.category === "Events").length;

    // Calculate latest announcement date
    const latestDate = announcements.length > 0 
        ? new Date(Math.max(...announcements.map(a => new Date(a.date).getTime())))
        : null;

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
                        <p className="text-gray-600 mt-1">Stay updated with the latest university news and events</p>
                    </div>
                    {!loading && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {announcements.length} Total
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
                {!loading && announcements.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Bell className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Announcements</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalAnnouncements}</div>
                            <div className="text-indigo-200 text-sm">University Updates</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Eye className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Unread</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{unreadCount}</div>
                            <div className="text-green-200 text-sm">Require Attention</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Academic</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{academicCount}</div>
                            <div className="text-blue-200 text-sm">Academic Notices</div>
                        </div>

                        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <AlertCircle className="w-6 h-6 text-red-200" />
                                <div className="text-red-200 text-sm font-medium">High Priority</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{highPriorityCount}</div>
                            <div className="text-red-200 text-sm">Urgent Updates</div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-purple-200" />
                                <div className="text-purple-200 text-sm font-medium">Latest Update</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {latestDate ? latestDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                            </div>
                            <div className="text-purple-200 text-sm">{latestDate ? latestDate.getFullYear() : ''}</div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                {!loading && announcements.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <label className="font-medium text-gray-700">Filter by:</label>
                            </div>
                            <select
                                value={selectedCategory}
                                onChange={e => {
                                    setSelectedCategory(e.target.value as "All" | Announcement["category"]);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filterPriority}
                                onChange={e => {
                                    setFilterPriority(e.target.value as "All" | Announcement["priority"]);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {priorities.map((priority) => (
                                    <option key={priority} value={priority}>
                                        {priority === "All" ? "All Priorities" : 
                                         priority === "high" ? "High Priority" :
                                         priority === "normal" ? "Normal Priority" : "Low Priority"}
                                    </option>
                                ))}
                            </select>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                {filtered.length} announcements
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Announcements List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-6 space-y-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="flex items-start justify-between py-6 border-b border-gray-100 last:border-b-0">
                                    <div className="space-y-3 flex-1">
                                        <Skeleton className="h-6 w-48" />
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-4 w-64" />
                                    </div>
                                    <Skeleton className="h-10 w-24 rounded-lg" />
                                </div>
                            ))}
                        </div>
                    ) : announcements.length === 0 ? (
                        <div className="text-center py-12">
                            <Megaphone className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Announcements</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No announcements found. Check back later for updates from the university.
                            </p>
                        </div>
                    ) : paged.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Announcements Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No announcements match your current filters. Try adjusting your selection.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {paged.map((announcement) => (
                                    <div
                                        key={announcement.id}
                                        className={`p-6 hover:bg-gray-50 transition-colors duration-150 ${
                                            !announcement.isRead ? "bg-indigo-50/30 border-l-4 border-l-indigo-500" : ""
                                        }`}
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                            {/* Announcement Content */}
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-2">
                                                            {!announcement.isRead && (
                                                                <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">
                                                                    New
                                                                </Badge>
                                                            )}
                                                            <CategoryBadge category={announcement.category} />
                                                            <PriorityBadge priority={announcement.priority} />
                                                        </div>
                                                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                                                            {announcement.title}
                                                        </h2>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                                                    <span className="font-medium">{announcement.authorName}</span>
                                                    {announcement.authorRole && (
                                                        <span className="text-gray-500">• {announcement.authorRole}</span>
                                                    )}
                                                </div>

                                                <p className="text-gray-600 leading-relaxed">
                                                    {announcement.content.length > 200 
                                                        ? announcement.content.slice(0, 200) + "..."
                                                        : announcement.content
                                                    }
                                                </p>

                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        <span>
                                                            {new Date(announcement.date).toLocaleDateString('en-US', {
                                                                weekday: 'short',
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Bell className="w-4 h-4" />
                                                        <span>
                                                            {new Date(announcement.date).toLocaleTimeString([], { 
                                                                hour: '2-digit', 
                                                                minute: '2-digit' 
                                                            })}
                                                        </span>
                                                    </div>
                                                </div>

                                                {announcement.tags && announcement.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-2">
                                                        {announcement.tags.map((tag) => (
                                                            <Badge key={tag} variant="outline" className="bg-gray-50 text-gray-600">
                                                                {tag}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Action Section */}
                                            <div className="flex flex-col gap-3 items-start lg:items-end">
                                                <Link
                                                    href={`/dashboard/student/announcements/${announcement.id}`}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium"
                                                >
                                                    Read More
                                                    <ChevronRight className="w-4 h-4" />
                                                </Link>
                                                {announcement.content.length > 200 && (
                                                    <div className="text-xs text-gray-500 text-center lg:text-right">
                                                        {Math.ceil(announcement.content.length / 200)} min read
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="border-t border-gray-200 px-6 py-4">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-600">
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} announcements
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === 1
                                                    ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                    : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                    }`}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </button>

                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                    let pageNum;
                                                    if (totalPages <= 5) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage <= 3) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage >= totalPages - 2) {
                                                        pageNum = totalPages - 4 + i;
                                                    } else {
                                                        pageNum = currentPage - 2 + i;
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
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === totalPages
                                                    ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                    : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                    }`}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}