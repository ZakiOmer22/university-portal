// app/dashboard/leader/messages/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, User, Clock, Eye, Search, Filter, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Message {
    id: string;
    senderId: string;
    senderName: string;
    senderEmail?: string;
    senderRole?: string;
    senderAvatarUrl?: string;
    recipientId: string;
    subject: string;
    body: string;
    timestamp: string;
    isRead: boolean;
    priority?: "high" | "normal" | "low";
    category?: "academic" | "administrative" | "announcement" | "personal";
    attachments?: string[];
}

interface ApiResponse {
    messages: Message[];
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

const ITEMS_PER_PAGE = 8;

function PriorityBadge({ priority }: { priority: Message["priority"] }) {
    switch (priority) {
        case "high":
            return <Badge className="bg-red-100 text-red-800 border-red-200">High Priority</Badge>;
        case "normal":
            return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Normal</Badge>;
        case "low":
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Low Priority</Badge>;
        default:
            return null;
    }
}

function CategoryBadge({ category }: { category: Message["category"] }) {
    switch (category) {
        case "academic":
            return <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">Academic</Badge>;
        case "administrative":
            return <Badge className="bg-green-100 text-green-800 border-green-200">Administrative</Badge>;
        case "announcement":
            return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Announcement</Badge>;
        case "personal":
            return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Personal</Badge>;
        default:
            return null;
    }
}

export default function MessagesPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCategory, setFilterCategory] = useState("All");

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
                            setError("Messages are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching messages data from API...');
                
                // Fetch messages
                const response = await fetch('/api/students/messages', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Messages data received successfully');
                    
                    setMessages(data.messages || []);
                    setError(null);
                    
                    console.log(`Loaded ${data.messages?.length || 0} messages`);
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
                        setError('Access denied. Messages are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no messages found - return empty messages
                        setMessages([]);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load messages: ${errorText}`);
                    }
                    
                    // Set empty messages on any error
                    setMessages([]);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load messages data";
                setError(errorMessage);
                setMessages([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    const categories = ["All", "academic", "administrative", "announcement", "personal"];
    const uniqueSenders = Array.from(new Set(messages.map((msg) => msg.senderName))).filter(s => s).sort();

    // Filter and search messages
    const filtered = messages.filter(message => {
        const matchesFilter = filter === "all" || 
                            (filter === "unread" && !message.isRead) || 
                            (filter === "read" && message.isRead);
        const matchesCategory = filterCategory === "All" || message.category === filterCategory;
        const matchesSearch = searchTerm === "" ||
                            message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            message.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            message.senderName.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesCategory && matchesSearch;
    });

    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Summary stats
    const totalMessages = filtered.length;
    const unreadCount = filtered.filter(msg => !msg.isRead).length;
    const readCount = filtered.filter(msg => msg.isRead).length;
    const highPriorityCount = filtered.filter(msg => msg.priority === "high").length;
    const academicCount = filtered.filter(msg => msg.category === "academic").length;

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
                        <p className="text-gray-600 mt-1">Communications from instructors and university staff</p>
                    </div>
                    {!loading && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {messages.length} Messages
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
                {!loading && messages.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Mail className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Messages</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalMessages}</div>
                            <div className="text-indigo-200 text-sm">All Communications</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Eye className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Unread</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{unreadCount}</div>
                            <div className="text-blue-200 text-sm">Require Attention</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <User className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Instructors</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {new Set(messages.filter(m => m.category === 'academic').map(m => m.senderName)).size}
                            </div>
                            <div className="text-green-200 text-sm">Active Senders</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Academic</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{academicCount}</div>
                            <div className="text-amber-200 text-sm">Course Related</div>
                        </div>

                        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Eye className="w-6 h-6 text-red-200" />
                                <div className="text-red-200 text-sm font-medium">High Priority</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{highPriorityCount}</div>
                            <div className="text-red-200 text-sm">Urgent Messages</div>
                        </div>
                    </div>
                )}

                {/* Search and Filter */}
                {!loading && messages.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search messages by subject, content, or sender..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <select
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    value={filter}
                                    onChange={(e) => {
                                        setFilter(e.target.value as "all" | "unread" | "read");
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="all">All Messages</option>
                                    <option value="unread">Unread Only</option>
                                    <option value="read">Read Only</option>
                                </select>
                            </div>
                            <select
                                value={filterCategory}
                                onChange={(e) => {
                                    setFilterCategory(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category.charAt(0).toUpperCase() + category.slice(1)}
                                    </option>
                                ))}
                            </select>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                {filtered.length} results
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Messages List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-6 space-y-4">
                            {[...Array(6)].map((_, i) => (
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
                    ) : messages.length === 0 ? (
                        <div className="text-center py-12">
                            <Mail className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Messages</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No messages found. This could be because you haven&apos;t received any messages yet.
                            </p>
                        </div>
                    ) : paged.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Messages Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No messages match your current filters. Try adjusting your selection.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {paged.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`p-6 hover:bg-gray-50 transition-colors duration-150 ${
                                            !message.isRead ? "bg-indigo-50/30 border-l-4 border-l-indigo-500" : ""
                                        }`}
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                            {/* Message Content */}
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start gap-4 flex-1">
                                                        <div className="flex-shrink-0">
                                                            {message.senderAvatarUrl ? (
                                                                <img
                                                                    src={message.senderAvatarUrl}
                                                                    alt={`${message.senderName} avatar`}
                                                                    className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                                                                    loading="lazy"
                                                                />
                                                            ) : (
                                                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                                    <User className="w-6 h-6 text-gray-400" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-3 mb-2">
                                                                <h3 className={`font-bold text-gray-900 text-lg ${!message.isRead ? "text-indigo-900" : ""}`}>
                                                                    {message.subject}
                                                                </h3>
                                                                {!message.isRead && (
                                                                    <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">
                                                                        New
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            
                                                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                                                                <span className="font-medium">{message.senderName}</span>
                                                                {message.senderRole && (
                                                                    <span className="text-gray-500">• {message.senderRole}</span>
                                                                )}
                                                                <span className="text-gray-400">
                                                                    {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                                                                </span>
                                                            </div>

                                                            <p className="text-gray-600 line-clamp-2 mb-3">
                                                                {message.body}
                                                            </p>

                                                            <div className="flex flex-wrap gap-2">
                                                                {message.priority && <PriorityBadge priority={message.priority} />}
                                                                {message.category && <CategoryBadge category={message.category} />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Section */}
                                            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 items-start lg:items-end justify-between lg:justify-start">
                                                <Link
                                                    href={`/dashboard/student/messages/${message.id}`}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium"
                                                >
                                                    View Message
                                                    <ArrowRight className="w-4 h-4" />
                                                </Link>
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
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} messages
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