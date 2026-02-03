// app/dashboard/leader/support/page.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle, Plus, MessageCircle, Search, Filter, ChevronLeft, ChevronRight, AlertCircle, User, Mail } from "lucide-react";
import Link from "next/link";

interface SupportTicket {
    id: string;
    studentId: string;
    category: string;
    subject: string;
    message: string;
    status: "open" | "in-progress" | "resolved" | "closed";
    priority: "low" | "medium" | "high" | "urgent";
    createdAt: string;
    updatedAt?: string;
    lastReplyAt?: string;
    assignedTo?: string;
    attachments?: string[];
    responses?: SupportResponse[];
}

interface SupportResponse {
    id: string;
    ticketId: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    message: string;
    createdAt: string;
    isInternal?: boolean;
}

interface ApiResponse {
    tickets: SupportTicket[];
    total: number;
    openCount: number;
    inProgressCount: number;
    resolvedCount: number;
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

const categories = [
    "Login Issues",
    "Assignment Problems",
    "Technical Support",
    "Billing",
    "General Inquiry",
    "Course Issues",
    "Grade Review",
    "Schedule Conflict",
    "Account Issues",
    "Other"
];

function StatusBadge({ status }: { status: SupportTicket["status"] }) {
    const config = {
        open: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-200", icon: Clock },
        "in-progress": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", icon: Clock },
        resolved: { bg: "bg-green-100", text: "text-green-800", border: "border-green-200", icon: CheckCircle2 },
        closed: { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200", icon: XCircle }
    };

    const { bg, text, border, icon: Icon } = config[status];
    const statusText = status === "in-progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1);

    return (
        <Badge className={`${bg} ${text} ${border} flex items-center gap-1.5`}>
            <Icon size={14} />
            {statusText}
        </Badge>
    );
}

function PriorityBadge({ priority }: { priority: SupportTicket["priority"] }) {
    const config = {
        low: { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-200", label: "Low" },
        medium: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", label: "Medium" },
        high: { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-200", label: "High" },
        urgent: { bg: "bg-red-100", text: "text-red-800", border: "border-red-200", label: "Urgent" }
    };

    const { bg, text, border, label } = config[priority];
    return (
        <Badge className={`${bg} ${text} ${border}`}>
            {label}
        </Badge>
    );
}

export default function SupportPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState<"all" | SupportTicket["status"]>("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);
    
    // New ticket form state
    const [category, setCategory] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);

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
                            setError("Support tickets are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching support tickets data from API...');
                
                // Fetch support tickets
                const response = await fetch('/api/students/support', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Support tickets data received successfully');
                    
                    setTickets(data.tickets || []);
                    setError(null);
                    
                    console.log(`Loaded ${data.tickets?.length || 0} support tickets`);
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
                        setError('Access denied. Support tickets are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no tickets found - return empty tickets
                        setTickets([]);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load support tickets: ${errorText}`);
                    }
                    
                    // Set empty tickets on any error
                    setTickets([]);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load support tickets data";
                setError(errorMessage);
                setTickets([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Filter tickets
    const filtered = tickets.filter((ticket) => {
        const categoryMatch = categoryFilter === "All" || ticket.category === categoryFilter;
        const statusMatch = statusFilter === "all" || ticket.status === statusFilter;
        const searchMatch = searchTerm === "" ||
                          ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.category.toLowerCase().includes(searchTerm.toLowerCase());
        return categoryMatch && statusMatch && searchMatch;
    });

    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Summary stats
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status === "open").length;
    const inProgressTickets = tickets.filter(t => t.status === "in-progress").length;
    const resolvedTickets = tickets.filter(t => t.status === "resolved").length;
    const closedTickets = tickets.filter(t => t.status === "closed").length;
    const urgentTickets = tickets.filter(t => t.priority === "urgent").length;

    const uniqueCategories = Array.from(new Set(tickets.map((t) => t.category))).filter(c => c).sort();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitError(null);
        setSubmitSuccess(false);

        // Validation
        if (!category.trim()) {
            setSubmitError("Please select a category for your ticket.");
            return;
        }
        if (!subject.trim()) {
            setSubmitError("Please provide a subject for your ticket.");
            return;
        }
        if (!message.trim()) {
            setSubmitError("Please describe your issue in detail.");
            return;
        }
        if (message.length < 20) {
            setSubmitError("Please provide a more detailed description (at least 20 characters).");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch('/api/students/support', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    category,
                    subject,
                    message,
                    priority
                }),
            });

            if (response.ok) {
                const newTicket = await response.json();
                
                // Add the new ticket to the list
                setTickets(prev => [newTicket.ticket, ...prev]);
                
                // Reset form
                setCategory("");
                setSubject("");
                setMessage("");
                setPriority("medium");
                setShowForm(false);
                setSubmitSuccess(true);
                
                // Auto-hide success message after 3 seconds
                setTimeout(() => setSubmitSuccess(false), 3000);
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
                setSubmitError(`Failed to create ticket: ${errorText}`);
            }
        } catch (err) {
            console.error('Error submitting ticket:', err);
            setSubmitError(err instanceof Error ? err.message : "Failed to create support ticket");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Support Center</h1>
                        <p className="text-gray-600 mt-2">Get help with technical issues and inquiries</p>
                    </div>
                    {!loading && (
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                            <Plus size={20} />
                            New Support Ticket
                        </button>
                    )}
                </div>

                {/* Error Message */}
                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* Success Message */}
                {submitSuccess && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <p className="text-green-700 font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5" />
                            Support ticket created successfully!
                        </p>
                    </div>
                )}

                {/* Summary Cards */}
                {!loading && tickets.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <MessageCircle className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Tickets</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalTickets}</div>
                            <div className="text-indigo-200 text-sm">All Requests</div>
                        </div>

                        <div className="bg-gradient-to-br from-yellow-500 to-amber-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-yellow-200" />
                                <div className="text-yellow-200 text-sm font-medium">Open</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{openTickets}</div>
                            <div className="text-yellow-200 text-sm">Awaiting Response</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Clock className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">In Progress</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{inProgressTickets}</div>
                            <div className="text-blue-200 text-sm">Being Reviewed</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <CheckCircle2 className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Resolved</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{resolvedTickets}</div>
                            <div className="text-green-200 text-sm">Completed Tickets</div>
                        </div>

                        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <AlertCircle className="w-6 h-6 text-red-200" />
                                <div className="text-red-200 text-sm font-medium">Urgent</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{urgentTickets}</div>
                            <div className="text-red-200 text-sm">High Priority</div>
                        </div>
                    </div>
                )}

                {/* New Ticket Form */}
                {showForm && (
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Create New Support Ticket</h2>
                            <button
                                onClick={() => {
                                    setShowForm(false);
                                    setSubmitError(null);
                                }}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                disabled={submitting}
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {submitError && (
                                <Alert variant="destructive" className="bg-red-50 border-red-200">
                                    <AlertTitle className="text-red-800">Error</AlertTitle>
                                    <AlertDescription className="text-red-700">{submitError}</AlertDescription>
                                </Alert>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="category" className="block font-semibold mb-2 text-gray-700">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        id="category"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        disabled={submitting}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                                        required
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="priority" className="block font-semibold mb-2 text-gray-700">
                                        Priority
                                    </label>
                                    <select
                                        id="priority"
                                        value={priority}
                                        onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                                        disabled={submitting}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                                    >
                                        <option value="low">Low Priority</option>
                                        <option value="medium">Medium Priority</option>
                                        <option value="high">High Priority</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="subject" className="block font-semibold mb-2 text-gray-700">
                                    Subject <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="subject"
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Brief summary of your issue"
                                    disabled={submitting}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                                    required
                                    minLength={5}
                                    maxLength={100}
                                />
                            </div>

                            <div>
                                <label htmlFor="message" className="block font-semibold mb-2 text-gray-700">
                                    Detailed Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="message"
                                    rows={5}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Please describe your issue or question in as much detail as possible. Include any error messages, steps to reproduce, and what you've already tried."
                                    disabled={submitting}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 resize-vertical"
                                    required
                                    minLength={20}
                                    maxLength={5000}
                                />
                                <div className="text-sm text-gray-500 mt-1">
                                    {message.length}/5000 characters
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                                >
                                    {submitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={20} />
                                            Submit Ticket
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setSubmitError(null);
                                    }}
                                    disabled={submitting}
                                    className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Filters */}
                {!loading && tickets.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <label className="font-medium text-gray-700">Filter by:</label>
                            </div>
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search tickets by subject or content..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <select
                                value={categoryFilter}
                                onChange={(e) => {
                                    setCategoryFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="All">All Categories</option>
                                {uniqueCategories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value as "all" | SupportTicket["status"]);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="all">All Status</option>
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                {filtered.length} tickets
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Tickets List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
                                        <Skeleton className="h-6 w-32 mb-4" />
                                        <Skeleton className="h-8 w-full mb-3" />
                                        <Skeleton className="h-4 w-full mb-2" />
                                        <Skeleton className="h-4 w-3/4 mb-4" />
                                        <Skeleton className="h-10 w-24" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : tickets.length === 0 ? (
                        <div className="text-center py-12">
                            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Support Tickets</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No support tickets found. Create your first ticket to get help with any issues you&apos;re experiencing.
                            </p>
                        </div>
                    ) : paged.length === 0 ? (
                        <div className="text-center py-12">
                            <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Tickets Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No tickets match your current filters. Try adjusting your search or filter criteria.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {paged.map((ticket) => (
                                    <div key={ticket.id} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                            {/* Ticket Content */}
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <StatusBadge status={ticket.status} />
                                                    <PriorityBadge priority={ticket.priority} />
                                                    <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                                        {ticket.category}
                                                    </span>
                                                </div>
                                                
                                                <h3 className="font-semibold text-gray-900 text-lg">
                                                    {ticket.subject}
                                                </h3>
                                                
                                                <p className="text-gray-600 text-sm line-clamp-2">
                                                    {ticket.message}
                                                </p>
                                                
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-4 h-4" />
                                                        <span>
                                                            Created: {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                    {ticket.updatedAt && (
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="w-4 h-4" />
                                                            <span>
                                                                Updated: {new Date(ticket.updatedAt).toLocaleDateString('en-US', {
                                                                    month: 'short',
                                                                    day: 'numeric'
                                                                })}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {ticket.responses && ticket.responses.length > 0 && (
                                                        <div className="flex items-center gap-1">
                                                            <MessageCircle className="w-4 h-4" />
                                                            <span>{ticket.responses.length} responses</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Section */}
                                            <div className="flex flex-col gap-3 items-start lg:items-end">
                                                <Link
                                                    href={`/dashboard/student/support/${ticket.id}`}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium text-sm"
                                                >
                                                    <MessageCircle size={16} />
                                                    View Details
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
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} tickets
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