"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/leader/DashboardLayout";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Calendar,
  User,
  Share2,
  Download,
  BookOpen,
  Megaphone,
  Bell,
  FileText,
  Eye,
  Printer,
  Mail,
  Clock,
  Users,
  AlertCircle,
  CheckCircle,
  EyeOff,
  Copy,
  ExternalLink
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Announcement {
  id: string;
  title: string;
  date: string;
  category: "General" | "Academic" | "Events" | "Urgent";
  content: string;
  priority: "low" | "medium" | "high";
  author: string;
  authorId?: string;
  authorName?: string;
  attachments?: number;
  views?: number;
  isRead?: boolean;
  isPinned?: boolean;
  targetAudience?: string[];
  createdAt: string;
  updatedAt: string;
}

interface UserData {
  id: string;
  fullName: string;
  role: string;
  profilePicture?: string;
}

export default function AnnouncementDetailPage() {
  const params = useParams();
  const router = useRouter();
  
  // Fix: Extract ID properly
  const id = params?.id as string;
  
  // Debug: Log the params
  useEffect(() => {
    console.log('Params object:', params);
    console.log('Extracted ID:', id);
    console.log('URL:', window.location.href);
  }, [params, id]);

  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [relatedAnnouncements, setRelatedAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserData | null>(null);
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnnouncementDetail = useCallback(async () => {
    // Debug: Check what ID we have
    console.log('fetchAnnouncementDetail called with ID:', id);
    console.log('Type of ID:', typeof id);
    console.log('ID length:', id?.length);

    if (!id || id.trim() === '') {
      console.error('No announcement ID provided or ID is empty');
      toast.error("No announcement ID provided");
      router.push("/dashboard/leader/class-announcements");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log(`Fetching announcement detail for ID: "${id}"`);

      const response = await fetch(`/api/leader/class-announcements/${encodeURIComponent(id)}`, {
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('Response status:', response.status);
      console.log('Response URL:', response.url);

      if (!response.ok) {
        // Check if it's an HTML error page
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('text/html')) {
          throw new Error('Announcement not found or server error');
        }

        const errorText = await response.text();
        console.error('Error response:', errorText);
        
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}`);
        } catch {
          throw new Error(errorText || `HTTP ${response.status}`);
        }
      }

      const result = await response.json();
      console.log('Announcement detail result:', result);

      if (result.success && result.data) {
        const data = result.data;
        setAnnouncement({
          ...data.announcement,
          date: data.announcement.date || data.announcement.createdAt,
          author: data.announcement.authorName || data.announcement.author || 'Unknown',
          content: data.announcement.content || '',
          isRead: data.announcement.isRead || false
        });
        setRelatedAnnouncements(data.relatedAnnouncements || []);

        // Mark as read if not already read
        if (!data.announcement.isRead) {
          markAsRead(data.announcement.id);
        }
      } else {
        throw new Error(result.error || "Failed to load announcement");
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Error fetching announcement detail:", errorMessage);
      setError(errorMessage);

      if (errorMessage.includes("not found") || errorMessage.includes("404") || errorMessage.includes("documentPath")) {
        toast.error("Announcement not found");
      } else if (errorMessage.includes("Unauthorized") || errorMessage.includes("401") || errorMessage.includes("403")) {
        toast.error("You don't have permission to view this announcement");
      } else if (errorMessage.includes("Invalid announcement ID")) {
        toast.error("Invalid announcement link");
      } else {
        toast.error("Failed to load announcement. Please try again.");
      }

      setAnnouncement(null);
      setRelatedAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  const markAsRead = async (announcementId: string) => {
    if (isMarkingRead || !announcementId) return;

    try {
      setIsMarkingRead(true);
      const response = await fetch(`/api/leader/class-announcements/${announcementId}/read`, {
        method: "POST",
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        console.log(`Marked announcement ${announcementId} as read`);
        if (announcement) {
          setAnnouncement({ ...announcement, isRead: true });
        }
      } else {
        console.warn("Failed to mark announcement as read, but continuing...");
      }
    } catch (error) {
      console.error("Error marking announcement as read:", error);
    } finally {
      setIsMarkingRead(false);
    }
  };

  const markAsUnread = async (announcementId: string) => {
    if (isMarkingRead || !announcementId) return;

    try {
      setIsMarkingRead(true);
      const response = await fetch(`/api/leader/class-announcements/${announcementId}/read`, {
        method: "DELETE",
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        console.log(`Marked announcement ${announcementId} as unread`);
        if (announcement) {
          setAnnouncement({ ...announcement, isRead: false });
        }
      } else {
        throw new Error("Failed to mark as unread");
      }
    } catch (error) {
      console.error("Error marking announcement as unread:", error);
      toast.error("Failed to update read status");
    } finally {
      setIsMarkingRead(false);
    }
  };

  useEffect(() => {
    // Get user from localStorage or session
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({
          id: parsedUser.uid || parsedUser.id || 'leader-001',
          fullName: parsedUser.fullName || parsedUser.displayName || 'Leader',
          role: parsedUser.role || 'leader',
          profilePicture: parsedUser.profilePicture || parsedUser.photoURL
        });
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        // Fallback user
        setUser({
          id: 'leader-001',
          fullName: 'Leader',
          role: 'leader'
        });
      }
    } else {
      // Try to fetch user from API
      fetch('/api/leaders/me')
        .then(res => res.json())
        .then(data => {
          if (data.leader) {
            setUser({
              id: data.leader.id,
              fullName: data.leader.fullName,
              role: data.leader.role,
              profilePicture: data.leader.profilePicture
            });
            localStorage.setItem("user", JSON.stringify(data.leader));
          }
        })
        .catch(() => {
          // Fallback user
          setUser({
            id: 'leader-001',
            fullName: 'Leader',
            role: 'leader'
          });
        });
    }

    // Check if we have an ID in the params
    if (!params?.id) {
      console.error('No ID in params:', params);
      // Try to extract ID from URL as fallback
      const pathParts = window.location.pathname.split('/');
      const extractedId = pathParts[pathParts.length - 1];
      console.log('Extracted ID from URL:', extractedId);
      
      if (extractedId && extractedId !== 'class-announcements') {
        // Manually set the ID and fetch
        console.log('Using extracted ID:', extractedId);
        fetchAnnouncementDetail();
      } else {
        toast.error("Invalid announcement link");
        router.push("/dashboard/leader/class-announcements");
      }
    } else if (id) {
      fetchAnnouncementDetail();
    }
  }, [id, params, fetchAnnouncementDetail, router]);

  // ... rest of the component remains the same ...

  const getCategoryIcon = (category: Announcement["category"]) => {
    switch (category) {
      case "General": return <Megaphone className="h-4 w-4" />;
      case "Academic": return <BookOpen className="h-4 w-4" />;
      case "Events": return <Calendar className="h-4 w-4" />;
      case "Urgent": return <AlertCircle className="h-4 w-4" />;
      default: return <Megaphone className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: Announcement["category"]) => {
    switch (category) {
      case "General": return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800";
      case "Academic": return "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800";
      case "Events": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800";
      case "Urgent": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
      default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const getPriorityColor = (priority: Announcement["priority"]) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800";
      case "low": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800";
      default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    try {
      const now = new Date();
      const date = new Date(dateString);
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

      if (diffInMinutes < 1) return "Just now";
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
      if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (error) {
      return dateString;
    }
  };

  const handleShare = async () => {
    if (!announcement) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: announcement.title,
          text: announcement.content.substring(0, 100) + '...',
          url: window.location.href,
        });
        toast.success("Shared successfully");
      } catch (err) {
        // User cancelled share or error
        console.log('Share cancelled or error:', err);
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
      } catch (err) {
        toast.error("Failed to copy link");
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareWithClass = () => {
    toast.info("Share with class feature coming soon!");
  };

  const handleToggleReadStatus = async () => {
    if (!announcement) return;

    try {
      if (announcement.isRead) {
        await markAsUnread(announcement.id);
      } else {
        await markAsRead(announcement.id);
      }
    } catch (error) {
      console.error("Error toggling read status:", error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout user={user} loading={true}>
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back button skeleton */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>

          {/* Main content skeleton */}
          <Skeleton className="h-96 w-full rounded-xl" />

          {/* Related announcements skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-6 w-48" />
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !announcement) {
    return (
      <DashboardLayout user={user} loading={false}>
        <div className="max-w-2xl mx-auto text-center py-16">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-8">
            <Bell className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-900 dark:text-red-400 mb-4">Announcement Not Found</h2>
            <p className="text-red-700 dark:text-red-300 mb-6">
              The announcement you&apos;re looking for doesn&apos;t exist or may have been removed.
            </p>
            <p className="text-sm text-red-600 dark:text-red-400 mb-6">
              {error && `Error: ${error}`}
            </p>
            <Link href="/dashboard/leader/class-announcements">
              <Button className="bg-red-600 hover:bg-red-700">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Announcements
              </Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} loading={false}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link href="/dashboard/leader/class-announcements">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Announcements
            </Button>
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleReadStatus}
              disabled={isMarkingRead}
            >
              {announcement.isRead ? (
                <>
                  <EyeOff className="h-4 w-4 mr-2" />
                  Mark as Unread
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Read
                </>
              )}
            </Button>

            <Button variant="outline" size="sm" onClick={handleCopyLink}>
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </Button>

            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShareWithClass}>
                  <Mail className="h-4 w-4 mr-2" />
                  Email to Class
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Main Announcement Card */}
        <Card className={`border-l-4 shadow-lg transition-all duration-200 hover:shadow-xl ${announcement.priority === 'high' ? 'border-l-red-500' :
          announcement.priority === 'medium' ? 'border-l-yellow-500' :
            'border-l-blue-500'
          }`}>
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge variant="secondary" className={getCategoryColor(announcement.category)}>
                <span className="flex items-center gap-1">
                  {getCategoryIcon(announcement.category)}
                  {announcement.category}
                </span>
              </Badge>
              <Badge variant="outline" className={getPriorityColor(announcement.priority)}>
                {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)} Priority
              </Badge>

              {announcement.isPinned && (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                  📌 Pinned
                </Badge>
              )}

              {!announcement.isRead && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
                  NEW
                </Badge>
              )}
            </div>

            <CardTitle className="text-3xl font-bold text-gray-900 dark:text-gray-100 leading-tight">
              {announcement.title}
            </CardTitle>

            <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm text-gray-600 dark:text-gray-400 mt-4">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="font-medium">{announcement.authorName || announcement.author}</span>
              </span>

              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(announcement.date || announcement.createdAt)}</span>
              </span>

              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{formatTimeAgo(announcement.date || announcement.createdAt)}</span>
              </span>

              {announcement.targetAudience && announcement.targetAudience.length > 0 && (
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>For: {announcement.targetAudience.join(', ')}</span>
                </span>
              )}

              {announcement.attachments && announcement.attachments > 0 && (
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>{announcement.attachments} attachment{announcement.attachments !== 1 ? 's' : ''}</span>
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent className="pt-4">
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line bg-gray-50 dark:bg-gray-900/30 p-6 rounded-lg">
                {announcement.content || "No content available."}
              </div>
            </div>

            {/* Metadata Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <div>
                  <span className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    {announcement.views || 0} views
                  </span>
                </div>
                <div className="text-right">
                  <span>Last updated: {formatTimeAgo(announcement.updatedAt || announcement.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Attachments Section - Placeholder */}
            {announcement.attachments && announcement.attachments > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Attachments
                </h3>
                <div className="space-y-2">
                  <Card className="border border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">Announcement_Details.pdf</p>
                            <CardDescription>Contains additional information</CardDescription>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Related Announcements */}
        {relatedAnnouncements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Megaphone className="h-5 w-5" />
                Related Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {relatedAnnouncements.map((related) => (
                  <Link
                    key={related.id}
                    href={`/dashboard/leader/class-announcements/${related.id}`}
                    className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge variant="secondary" className={getCategoryColor(related.category)}>
                            {related.category}
                          </Badge>
                          <Badge variant="outline" className={getPriorityColor(related.priority)}>
                            {related.priority}
                          </Badge>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {formatTimeAgo(related.date || related.createdAt)}
                          </span>
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {related.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                          {related.content?.substring(0, 120)}...
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex-shrink-0 ml-2 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-gray-200 dark:border-gray-700">
          <Link href="/dashboard/leader/class-announcements">
            <Button variant="outline" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Announcements
            </Button>
          </Link>
          <Button
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
            onClick={handleShareWithClass}
          >
            <Mail className="h-4 w-4 mr-2" />
            Share with Class
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => router.push(`/dashboard/leader/class-announcements/edit/${announcement.id}`)}
          >
            Edit Announcement
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}