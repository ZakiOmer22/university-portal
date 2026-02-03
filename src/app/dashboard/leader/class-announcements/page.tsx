"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/leader/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  Calendar,
  Clock,
  BookOpen,
  Users,
  Megaphone,
  Eye,
  Share2,
  Download,
  Plus,
  MoreHorizontal,
  Bell,
  BellOff,
  FileText,
  X,
  Send,
  AlertCircle,
  CheckCircle,
  MessageSquare
} from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRouter } from "next/navigation";

interface Announcement {
  id: string;
  title: string;
  date: string;
  category: "General" | "Academic" | "Events" | "Urgent";
  content: string;
  priority: "low" | "medium" | "high";
  isRead: boolean;
  author: string;
  authorId?: string;
  attachments?: number;
  createdAt: string;
}

interface AnnouncementData {
  announcements: Announcement[];
  statistics: {
    total: number;
    unread: number;
    urgent: number;
    thisMonth: number;
    leaderName: string;
  };
}

interface DashboardUser {
  id: string;
  fullName: string;
  role: string;
  profilePicture?: string;
}

interface CreateAnnouncementFormData {
  title: string;
  content: string;
  category: "General" | "Academic" | "Events" | "Urgent";
  priority: "low" | "medium" | "high";
  targetAudience: string[];
}

const ITEMS_PER_PAGE = 6;

// Separate component for Create Announcement Form to prevent re-renders
function CreateAnnouncementForm({ 
  isOpen, 
  onClose, 
  onCreate 
}: { 
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: CreateAnnouncementFormData) => Promise<void>;
}) {
  const [formData, setFormData] = useState<CreateAnnouncementFormData>({
    title: "",
    content: "",
    category: "General",
    priority: "medium",
    targetAudience: ["leaders", "students"]
  });
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Please fill in title and content");
      return;
    }

    setCreating(true);
    try {
      await onCreate(formData);
      setFormData({
        title: "",
        content: "",
        category: "General",
        priority: "medium",
        targetAudience: ["leaders", "students"]
      });
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Card className="mb-6 border-2 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Create New Announcement
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            disabled={creating}
          >
            <X className="h-4 w-4" />
          </Button>
        </CardTitle>
        <CardDescription>Share important updates with your class</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input 
                  id="title"
                  placeholder="Enter announcement title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  disabled={creating}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={formData.category}
                  onValueChange={(value) => setFormData(prev => ({ 
                    ...prev, 
                    category: value as CreateAnnouncementFormData["category"] 
                  }))}
                  disabled={creating}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Events">Events</SelectItem>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Priority *</Label>
              <RadioGroup 
                value={formData.priority}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  priority: value as CreateAnnouncementFormData["priority"] 
                }))}
                className="flex gap-4"
                disabled={creating}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="flex items-center gap-1 cursor-pointer">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Low
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" defaultChecked />
                  <Label htmlFor="medium" className="flex items-center gap-1 cursor-pointer">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    Medium
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="flex items-center gap-1 cursor-pointer">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    High
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <Textarea 
                id="content"
                className="min-h-[150px]"
                placeholder="Enter announcement content..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                disabled={creating}
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button 
                type="button"
                variant="outline" 
                onClick={onClose}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-700"
                disabled={creating}
              >
                {creating ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></span>
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Publish Announcement
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function ClassAnnouncementsPage() {
  const [data, setData] = useState<AnnouncementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<"All" | Announcement["category"]>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "priority">("newest");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const router = useRouter();

  // FIXED: Don't pass token from localStorage - it's an HTTP-only cookie
  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching announcements...');

      // DON'T get token from localStorage - it's an HTTP-only cookie
      // The cookie will be sent automatically by the browser
      const response = await fetch("/api/leader/class-announcements", {
        credentials: 'include', // THIS IS CRITICAL - sends cookies
        cache: 'no-store'
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        let errorMessage = `HTTP ${response.status}`;
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch {
          // Not JSON
        }
        
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('API Result:', result);
      
      if (result.success) {
        setData(result.data);
      } else {
        throw new Error(result.error || "Failed to load announcements");
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Error fetching announcements:", errorMessage);
      
      if (errorMessage.includes("Unauthorized") || errorMessage.includes("401")) {
        toast.error("Session expired. Please login again.");
        // Clear storage and redirect
        localStorage.removeItem("user");
        sessionStorage.clear();
        router.push("/auth/login");
        return;
      }
      
      toast.error(errorMessage || "Failed to load announcements");
      
      // Set empty data structure
      setData({
        announcements: [],
        statistics: {
          total: 0,
          unread: 0,
          urgent: 0,
          thisMonth: 0,
          leaderName: user?.fullName || 'Leader'
        }
      });
    } finally {
      setLoading(false);
    }
  }, [router, user?.fullName]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({
          id: parsedUser.uid || parsedUser.id || 'leader-001',
          fullName: parsedUser.fullName || 'Leader',
          role: parsedUser.role || 'leader',
          profilePicture: parsedUser.profilePicture
        });
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
      }
    }

    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleCreateAnnouncement = async (formData: CreateAnnouncementFormData) => {
    try {
      // For POST requests, also don't manually add Authorization header
      // The cookie will be sent automatically with credentials: 'include'
      const response = await fetch("/api/leader/class-announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: 'include', // THIS IS CRITICAL - sends cookies
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`);
      }

      if (result.success) {
        toast.success("Announcement created successfully!");
        setShowCreateForm(false);
        fetchAnnouncements(); // Refresh the list
      } else {
        throw new Error(result.error || "Failed to create announcement");
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Error creating announcement:", errorMessage);
      toast.error(errorMessage || "Failed to create announcement");
      throw error;
    }
  };

  const markAsRead = async (id: string) => {
    try {
      // Cookies are sent automatically
      const response = await fetch(`/api/leader/class-announcements/${id}/read`, {
        method: "POST",
        credentials: 'include' // THIS IS CRITICAL - sends cookies
      });

      if (!response.ok) {
        console.error("Failed to mark as read on server");
        fetchAnnouncements();
      }
    } catch (error: unknown) {
      console.error("Error marking as read:", error);
      fetchAnnouncements();
    }
  };

  // Filtered, searched, and sorted data
  const filtered = (data?.announcements || [])
    .filter(announcement => 
      selectedCategory === "All" || announcement.category === selectedCategory
    )
    .filter(announcement =>
      announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.author.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "oldest":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "priority":
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        default:
          return 0;
      }
    });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const getCategoryIcon = (category: Announcement["category"]) => {
    switch (category) {
      case "General": return <Megaphone className="h-4 w-4" />;
      case "Academic": return <BookOpen className="h-4 w-4" />;
      case "Events": return <Calendar className="h-4 w-4" />;
      case "Urgent": return <AlertCircle className="h-4 w-4" />;
      default: return <Megaphone className="h-4 w-4" />;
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

  const getCategoryColor = (category: Announcement["category"]) => {
    switch (category) {
      case "General": return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "Academic": return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
      case "Events": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "Urgent": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const announcementDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - announcementDate.getTime()) / 60000);
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    return announcementDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleAnnouncementClick = (announcementId: string) => {
    router.push(`/dashboard/leader/class-announcements/${announcementId}`);
  };

  if (loading) {
    return (
      <DashboardLayout user={user} loading={true}>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-xl border p-6">
                <div className="flex justify-between items-start mb-4">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>
          
          <div className="flex gap-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} loading={false}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Class Announcements</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Stay updated with the latest news and important updates</p>
          </div>
          <Button 
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            onClick={() => setShowCreateForm(true)}
          >
            <Plus className="h-4 w-4" />
            New Announcement
          </Button>
        </div>

        {/* Create Announcement Form */}
        <CreateAnnouncementForm 
          isOpen={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          onCreate={handleCreateAnnouncement}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Total Announcements
              </CardTitle>
              <Megaphone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900 dark:text-blue-200">
                {data?.statistics.total || 0}
              </div>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Active posts</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20 border-orange-200 dark:border-orange-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
                Unread
              </CardTitle>
              <Bell className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-900 dark:text-orange-200">
                {data?.statistics.unread || 0}
              </div>
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Require attention</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 border-red-200 dark:border-red-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-700 dark:text-red-300">
                Urgent
              </CardTitle>
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900 dark:text-red-200">
                {data?.statistics.urgent || 0}
              </div>
              <p className="text-xs text-red-600 dark:text-red-400 mt-2">High priority</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 border-green-200 dark:border-green-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
                This Month
              </CardTitle>
              <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900 dark:text-green-200">
                {data?.statistics.thisMonth || 0}
              </div>
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">Recent announcements</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search announcements..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      {selectedCategory}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setSelectedCategory("All")}>All Categories</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory("General")}>General</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory("Academic")}>Academic</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory("Events")}>Events</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory("Urgent")}>Urgent</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Sort
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setSortBy("newest")}>Newest First</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy("oldest")}>Oldest First</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy("priority")}>Priority</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span>{filtered.length} results</span>
                <span>•</span>
                <span>Page {currentPage} of {totalPages}</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Announcements Grid */}
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Megaphone className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No announcements found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm ? `No results found for "${searchTerm}"` : "No announcements available"}
              </p>
              {searchTerm || selectedCategory !== "All" ? (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("All");
                    setCurrentPage(1);
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => setShowCreateForm(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Announcement
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {paged.map((announcement) => (
                <Card 
                  key={announcement.id} 
                  className={`relative overflow-hidden hover:shadow-lg transition-all duration-200 hover:scale-[1.01] cursor-pointer ${
                    !announcement.isRead ? 'border-l-4 border-l-blue-500' : ''
                  }`}
                  onClick={() => handleAnnouncementClick(announcement.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className={getCategoryColor(announcement.category)}>
                          <span className="flex items-center gap-1">
                            {getCategoryIcon(announcement.category)}
                            {announcement.category}
                          </span>
                        </Badge>
                        <Badge variant="outline" className={getPriorityColor(announcement.priority)}>
                          {announcement.priority}
                        </Badge>
                        {!announcement.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(announcement.id);
                        }}
                      >
                        {announcement.isRead ? (
                          <BellOff className="h-4 w-4" />
                        ) : (
                          <CheckCircle className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    
                    <CardTitle className="text-lg leading-tight group">
                      <div className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        {announcement.title}
                      </div>
                    </CardTitle>
                    
                    <CardDescription className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {announcement.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(announcement.date)}
                      </span>
                      {(announcement.attachments && announcement.attachments > 0) && (
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {announcement.attachments} file{announcement.attachments !== 1 ? 's' : ''}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-gray-700 dark:text-gray-300 line-clamp-3 mb-4">
                      {announcement.content}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm flex items-center gap-1">
                        Read full announcement
                        <span>→</span>
                      </div>
                      {!announcement.isRead && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
                          New
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2"
                >
                  Previous
                </Button>
                
                <div className="flex gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <Button
                      key={i}
                      variant={currentPage === i + 1 ? "default" : "outline"}
                      onClick={() => setCurrentPage(i + 1)}
                      className="w-10 h-10 p-0"
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}