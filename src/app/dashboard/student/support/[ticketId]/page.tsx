"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, User, Calendar, Mail, Clock, MessageSquare, Send, FileText, Tag, HelpCircle, Paperclip } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface SupportResponse {
    id: string;
    senderName: string;
    senderRole: string;
    message: string;
    createdAt: string;
    isInternal?: boolean;
}

interface SupportTicket {
    id: string;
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
    responses: SupportResponse[];
}

interface ApiResponse {
    ticket: SupportTicket | null;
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

// Create a type that matches DashboardLayout's User interface
interface DashboardUser {
    id: string;
    fullName: string;
    role: string;
    profilePicture?: string;
    profileImage?: string;
    email?: string;
    studentNumber?: string;
}

function StatusBadge({ status }: { status: SupportTicket["status"] }) {
    switch (status) {
        case "open":
            return <Badge className="bg-red-100 text-red-800 border-red-200">Open</Badge>;
        case "in-progress":
            return <Badge className="bg-blue-100 text-blue-800 border-blue-200">In Progress</Badge>;
        case "resolved":
            return <Badge className="bg-green-100 text-green-800 border-green-200">Resolved</Badge>;
        case "closed":
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Closed</Badge>;
        default:
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Unknown</Badge>;
    }
}

function PriorityBadge({ priority }: { priority: SupportTicket["priority"] }) {
    switch (priority) {
        case "low":
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Low</Badge>;
        case "medium":
            return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Medium</Badge>;
        case "high":
            return <Badge className="bg-orange-100 text-orange-800 border-orange-200">High</Badge>;
        case "urgent":
            return <Badge className="bg-red-100 text-red-800 border-red-200">Urgent</Badge>;
        default:
            return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Unknown</Badge>;
    }
}

function CategoryBadge({ category }: { category: string }) {
    const getCategoryColor = (cat: string) => {
        switch (cat.toLowerCase()) {
            case 'technical':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'academic':
                return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'administrative':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'financial':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'other':
            case 'general inquiry':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <Badge className={getCategoryColor(category)}>
            {category}
        </Badge>
    );
}

// Helper function to convert UserData to DashboardUser
function convertToDashboardUser(userData: UserData | null): DashboardUser | null {
    if (!userData) return null;
    
    return {
        id: userData.uid, // Map uid to id
        fullName: userData.fullName,
        role: userData.role,
        profilePicture: userData.profileImage,
        profileImage: userData.profileImage,
        email: userData.email,
        // Add studentNumber if available from other sources
        studentNumber: undefined
    };
}

export default function SupportTicketDetailPage() {
    const params = useParams();
    const router = useRouter();
    
    // Get ticketId from params - FIXED: params has 'ticketId' not 'id'
    let ticketId: string | undefined;
    
    console.log('Full params object:', params);
    console.log('Params keys:', Object.keys(params));
    
    // Try different param names
    if (params?.ticketId) {
        if (Array.isArray(params.ticketId)) {
            ticketId = params.ticketId[0];
        } else {
            ticketId = params.ticketId as string;
        }
    } else if (params?.id) {
        if (Array.isArray(params.id)) {
            ticketId = params.id[0];
        } else {
            ticketId = params.id as string;
        }
    } else if (params && typeof params === 'object') {
        // Get the first value from params object
        const values = Object.values(params);
        if (values.length > 0) {
            const firstValue = values[0];
            if (Array.isArray(firstValue)) {
                ticketId = firstValue[0];
            } else {
                ticketId = firstValue as string;
            }
        }
    }

    console.log('Ticket ID extracted:', ticketId);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [ticket, setTicket] = useState<SupportTicket | null>(null);
    const [user, setUser] = useState<DashboardUser | null>(null); // Changed to DashboardUser
    const [newMessage, setNewMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    useEffect(() => {
        console.log('Params received:', params);
        console.log('Ticket ID extracted:', ticketId);

        async function fetchData() {
            // Check if ticketId is available
            if (!ticketId) {
                console.log('No ticket ID provided');
                setError('No ticket ID provided');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                // Get user from localStorage
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as UserData;
                        // Convert to DashboardUser format
                        const dashboardUser = convertToDashboardUser(parsedUser);
                        setUser(dashboardUser);
                        
                        if (parsedUser.role !== 'student') {
                            setError("Support tickets are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                    }
                }

                console.log('Fetching ticket details from API for ID:', ticketId);
                
                // Fetch ticket details from the CORRECT API endpoint
                const response = await fetch(`/api/students/support/${ticketId}`, {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                console.log('API Response status:', response.status);

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Ticket details received successfully:', data);
                    
                    if (data.ticket) {
                        setTicket(data.ticket);
                        setError(null);
                    } else {
                        setError(data.error || 'Ticket not found');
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
                        setError('Access denied. You do not have permission to view this ticket.');
                    } else if (response.status === 404) {
                        setError('Ticket not found.');
                    } else {
                        setError(`Failed to load ticket: ${errorText}`);
                    }
                }
            } catch (err) {
                console.error('Error fetching ticket details:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load ticket data";
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [ticketId, submitSuccess]);

    const handleSubmitResponse = async () => {
        if (!ticketId) {
            alert('No ticket ID available');
            return;
        }

        if (!newMessage.trim()) {
            alert('Please enter a message');
            return;
        }

        try {
            setSubmitting(true);
            setError(null);

            const response = await fetch(`/api/students/support/${ticketId}`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: newMessage })
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Response added successfully:', data);
                
                setNewMessage("");
                setSubmitSuccess(!submitSuccess); // Trigger re-fetch
                alert('Response added successfully!');
            } else {
                let errorText = `HTTP ${response.status}: ${response.statusText}`;
                try {
                    const errorData = await response.json();
                    errorText = errorData.error || JSON.stringify(errorData);
                } catch {
                    errorText = await response.text();
                }
                setError(`Failed to add response: ${errorText}`);
            }
        } catch (err) {
            console.error('Error adding response:', err);
            setError('Failed to add response. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleDownloadAttachment = (attachment: string) => {
        console.log('Downloading attachment:', attachment);
        alert(`Downloading ${attachment}... (This would trigger a download in a real app)`);
    };

    if (loading) {
        return (
            <DashboardLayout user={user} loading={true}>
                <div className="space-y-8 max-w-6xl mx-auto">
                    <Skeleton className="h-10 w-64" />
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                        <div className="space-y-6">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <div className="space-y-4 pt-8">
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout user={user} loading={loading}>
            <div className="space-y-8 max-w-6xl mx-auto">
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => router.push('/dashboard/student/support')}
                    className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200"
                    aria-label="Go back to support tickets"
                >
                    <ArrowLeft size={18} />
                    Back to Support Tickets
                </button>

                {error && (
                    <Alert variant="destructive" className="flex items-start gap-2 border-red-200 bg-red-50">
                        <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
                        <div>
                            <AlertTitle className="text-red-800">Error</AlertTitle>
                            <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </div>
                    </Alert>
                )}

                {ticket ? (
                    <div className="space-y-6">
                        {/* Ticket Header */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                                        <StatusBadge status={ticket.status} />
                                        <PriorityBadge priority={ticket.priority} />
                                        <CategoryBadge category={ticket.category} />
                                    </div>
                                    <h1 className="text-3xl font-bold mb-2">{ticket.subject}</h1>
                                    <div className="flex items-center gap-4 text-indigo-100 text-lg">
                                        <span>Ticket #{ticket.id.slice(-8)}</span>
                                        <span>•</span>
                                        <span>Created {formatDate(ticket.createdAt)}</span>
                                    </div>
                                </div>
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                                    <div className="text-2xl font-bold mb-1">{ticket.responses.length}</div>
                                    <div className="text-indigo-100 text-sm">Responses</div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            {/* Ticket Content */}
                            <div className="lg:col-span-3 space-y-8">
                                {/* Original Ticket Message */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                                    <div className="flex items-start gap-4 mb-6">
                                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-indigo-200">
                                            <HelpCircle className="w-6 h-6 text-indigo-600" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h2 className="text-xl font-bold text-gray-900">{user?.fullName || 'Student'}</h2>
                                                <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">Student</Badge>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                                <Calendar className="w-4 h-4" />
                                                <span>Created {formatDate(ticket.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 pt-6">
                                        <div className="prose max-w-none text-gray-800 leading-relaxed whitespace-pre-line">
                                            {ticket.message}
                                        </div>
                                        
                                        {ticket.attachments && ticket.attachments.length > 0 && (
                                            <div className="mt-6 pt-6 border-t border-gray-200">
                                                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                                    <Paperclip className="w-4 h-4" />
                                                    Attachments ({ticket.attachments.length})
                                                </h4>
                                                <div className="space-y-2">
                                                    {ticket.attachments.map((attachment, index) => (
                                                        <div 
                                                            key={index} 
                                                            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                                                            onClick={() => handleDownloadAttachment(attachment)}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <FileText className="w-5 h-5 text-gray-400" />
                                                                <span className="text-gray-700 text-sm">{attachment}</span>
                                                            </div>
                                                            <button 
                                                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDownloadAttachment(attachment);
                                                                }}
                                                            >
                                                                Download
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {/* Responses */}
                                <section className="space-y-6">
                                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <MessageSquare className="w-5 h-5" />
                                        Responses ({ticket.responses.length})
                                    </h3>

                                    {ticket.responses.length === 0 ? (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
                                            <MessageSquare className="w-12 h-12 mx-auto mb-3 text-yellow-400" />
                                            <p className="text-yellow-700">No responses yet. Support team will reply soon.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {ticket.responses.map((response, index) => (
                                                <div 
                                                    key={response.id} 
                                                    className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 ${
                                                        response.senderRole === 'Student' ? 'border-l-4 border-l-indigo-500' : 'border-l-4 border-l-green-500'
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-4 mb-4">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                            response.senderRole === 'Student' 
                                                                ? 'bg-indigo-100 border-2 border-indigo-200' 
                                                                : 'bg-green-100 border-2 border-green-200'
                                                        }`}>
                                                            <User className={`w-5 h-5 ${
                                                                response.senderRole === 'Student' ? 'text-indigo-600' : 'text-green-600'
                                                            }`} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-3 mb-1">
                                                                <h4 className="font-bold text-gray-900">{response.senderName}</h4>
                                                                <Badge className={
                                                                    response.senderRole === 'Student' 
                                                                        ? 'bg-indigo-100 text-indigo-800 border-indigo-200' 
                                                                        : 'bg-green-100 text-green-800 border-green-200'
                                                                }>
                                                                    {response.senderRole}
                                                                </Badge>
                                                                {response.isInternal && (
                                                                    <Badge className="bg-gray-100 text-gray-800 border-gray-200">Internal</Badge>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                                                <Clock className="w-3 h-3" />
                                                                <span>{formatDate(response.createdAt)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                                                        {response.message}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* Add Response Form */}
                                {ticket.status !== 'closed' && ticket.status !== 'resolved' && (
                                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            <Send className="w-5 h-5" />
                                            Add a Response
                                        </h3>
                                        <div className="space-y-4">
                                            <Textarea
                                                placeholder="Type your response here..."
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                className="min-h-[120px]"
                                                disabled={submitting}
                                            />
                                            <div className="flex justify-end">
                                                <Button 
                                                    onClick={handleSubmitResponse}
                                                    disabled={submitting || !newMessage.trim()}
                                                    className="bg-indigo-600 hover:bg-indigo-700"
                                                >
                                                    {submitting ? (
                                                        <>Sending...</>
                                                    ) : (
                                                        <>
                                                            <Send className="w-4 h-4 mr-2" />
                                                            Send Response
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* Sidebar - Ticket Information */}
                            <div className="space-y-6">
                                {/* Ticket Actions */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Ticket Actions</h3>
                                    <div className="space-y-3">
                                        <button 
                                            className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 text-left"
                                            onClick={() => router.push('/dashboard/student/support')}
                                        >
                                            <ArrowLeft className="w-4 h-4 text-indigo-600" />
                                            <div>
                                                <div className="font-medium text-gray-900">Back to Tickets</div>
                                                <div className="text-sm text-gray-600">View all support tickets</div>
                                            </div>
                                        </button>
                                        
                                        {ticket.status !== 'closed' && (
                                            <button 
                                                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all duration-200 text-left"
                                                onClick={() => {
                                                    if (confirm('Mark this ticket as resolved?')) {
                                                        // In a real app, this would call an API
                                                        alert('Ticket marked as resolved (API integration needed)');
                                                    }
                                                }}
                                            >
                                                <Tag className="w-4 h-4 text-green-600" />
                                                <div>
                                                    <div className="font-medium text-gray-900">Mark as Resolved</div>
                                                    <div className="text-sm text-gray-600">Close this ticket</div>
                                                </div>
                                            </button>
                                        )}
                                    </div>
                                </section>

                                {/* Ticket Information */}
                                <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Ticket Info</h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Status:</span>
                                            <StatusBadge status={ticket.status} />
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Priority:</span>
                                            <PriorityBadge priority={ticket.priority} />
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Category:</span>
                                            <CategoryBadge category={ticket.category} />
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Created:</span>
                                            <span className="font-medium">{formatDate(ticket.createdAt)}</span>
                                        </div>
                                        {ticket.updatedAt && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Last Updated:</span>
                                                <span className="font-medium">{formatDate(ticket.updatedAt)}</span>
                                            </div>
                                        )}
                                        {ticket.lastReplyAt && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Last Reply:</span>
                                                <span className="font-medium">{formatDate(ticket.lastReplyAt)}</span>
                                            </div>
                                        )}
                                        {ticket.assignedTo && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Assigned To:</span>
                                                <span className="font-medium">{ticket.assignedTo}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Ticket ID:</span>
                                            <span className="font-mono text-xs text-gray-500 break-all">{ticket.id}</span>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>
                    </div>
                ) : (
                    !loading && !error && (
                        <div className="text-center py-12">
                            <HelpCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Ticket Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                The ticket you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
                            </p>
                            <button
                                onClick={() => router.push('/dashboard/student/support')}
                                className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium"
                            >
                                Back to Support Tickets
                            </button>
                        </div>
                    )
                )}
            </div>
        </DashboardLayout>
    );
}