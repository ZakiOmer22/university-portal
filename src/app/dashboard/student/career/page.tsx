// app/dashboard/student/career/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, MapPin, Calendar, Clock, Briefcase, Users, Filter, ChevronLeft, ChevronRight, ExternalLink, DollarSign, GraduationCap, Target, Search } from "lucide-react";

interface CareerOpportunity {
    id: string;
    title: string;
    company: string;
    companyLogo?: string;
    location: string;
    type: "Internship" | "Full-time" | "Part-time" | "Contract" | "Volunteer";
    postedDate: string;
    deadline: string;
    description: string;
    eligibility: string;
    requirements: string[];
    benefits: string[];
    salary?: string;
    applyUrl: string;
    status: "active" | "expired" | "filled";
    category: string[];
    experienceLevel: "Entry" | "Intermediate" | "Senior";
}

interface ApiResponse {
    opportunities: CareerOpportunity[];
    total: number;
    activeCount: number;
    internshipCount: number;
    fullTimeCount: number;
    error?: string;
}

interface UserData {
    id: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    activated: boolean;
    department?: string;
    graduationYear?: string;
}

const ITEMS_PER_PAGE = 8;

function JobTypeBadge({ type }: { type: CareerOpportunity["type"] }) {
    const config = {
        "Internship": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", icon: <GraduationCap className="w-3 h-3" /> },
        "Full-time": { bg: "bg-green-100", text: "text-green-800", border: "border-green-200", icon: <Briefcase className="w-3 h-3" /> },
        "Part-time": { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-200", icon: <Clock className="w-3 h-3" /> },
        "Contract": { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-200", icon: <Target className="w-3 h-3" /> },
        "Volunteer": { bg: "bg-indigo-100", text: "text-indigo-800", border: "border-indigo-200", icon: <Users className="w-3 h-3" /> }
    };

    const { bg, text, border, icon } = config[type];
    return (
        <Badge className={`${bg} ${text} ${border} flex items-center gap-1 font-medium`}>
            {icon}
            {type}
        </Badge>
    );
}

function ExperienceBadge({ level }: { level: CareerOpportunity["experienceLevel"] }) {
    const config = {
        "Entry": { bg: "bg-green-100", text: "text-green-800", border: "border-green-200", label: "Entry Level" },
        "Intermediate": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", label: "Intermediate" },
        "Senior": { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-200", label: "Senior" }
    };

    const { bg, text, border, label } = config[level];
    return (
        <Badge className={`${bg} ${text} ${border}`}>
            {label}
        </Badge>
    );
}

function DaysRemaining({ deadline }: { deadline: string }) {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return <Badge className="bg-red-100 text-red-700 border-red-200">Expired</Badge>;
    } else if (diffDays === 0) {
        return <Badge className="bg-orange-100 text-orange-700 border-orange-200">Today</Badge>;
    } else if (diffDays <= 7) {
        return <Badge className="bg-orange-100 text-orange-700 border-orange-200">{diffDays} days left</Badge>;
    } else {
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">{diffDays} days left</Badge>;
    }
}

export default function CareerPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [opportunities, setOpportunities] = useState<CareerOpportunity[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterType, setFilterType] = useState<"All" | CareerOpportunity["type"]>("All");
    const [filterCategory, setFilterCategory] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterExperience, setFilterExperience] = useState<"All" | CareerOpportunity["experienceLevel"]>("All");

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
                            setError("Career opportunities are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching career opportunities data from API...');
                
                // Fetch career opportunities
                const response = await fetch('/api/students/career', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Career opportunities data received successfully');
                    
                    setOpportunities(data.opportunities || []);
                    setError(null);
                    
                    console.log(`Loaded ${data.opportunities?.length || 0} career opportunities`);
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
                        setError('Access denied. Career opportunities are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no opportunities found - return empty opportunities
                        setOpportunities([]);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load career opportunities: ${errorText}`);
                    }
                    
                    // Set empty opportunities on any error
                    setOpportunities([]);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load career opportunities data";
                setError(errorMessage);
                setOpportunities([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Get unique categories and types for filters
    const allCategories = Array.from(new Set(opportunities.flatMap(op => op.category))).filter(c => c).sort();
    const categories = ["All", ...allCategories];
    
    const types = ["All", "Internship", "Full-time", "Part-time", "Contract", "Volunteer"] as const;
    const experienceLevels = ["All", "Entry", "Intermediate", "Senior"] as const;

    // Filter opportunities
    const filtered = opportunities.filter((job) => {
        const typeMatch = filterType === "All" || job.type === filterType;
        const categoryMatch = filterCategory === "All" || job.category.includes(filterCategory);
        const experienceMatch = filterExperience === "All" || job.experienceLevel === filterExperience;
        const searchMatch = searchTerm === "" ||
                          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.category.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()));
        const statusMatch = job.status === "active"; // Only show active opportunities
        
        return typeMatch && categoryMatch && experienceMatch && searchMatch && statusMatch;
    });

    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Statistics
    const totalOpportunities = filtered.length;
    const internshipCount = filtered.filter(j => j.type === "Internship").length;
    const fullTimeCount = filtered.filter(j => j.type === "Full-time").length;
    const partTimeCount = filtered.filter(j => j.type === "Part-time").length;
    const contractCount = filtered.filter(j => j.type === "Contract").length;
    const entryLevelCount = filtered.filter(j => j.experienceLevel === "Entry").length;

    // Calculate days since posting
    const getDaysSincePosted = (date: string) => {
        const today = new Date();
        const postedDate = new Date(date);
        const diffTime = today.getTime() - postedDate.getTime();
        return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    };

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Career Opportunities</h1>
                        <p className="text-gray-600 mt-2">Discover internships and job opportunities for your career growth</p>
                    </div>
                    {!loading && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {opportunities.length} Opportunities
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
                {!loading && opportunities.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Briefcase className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Opportunities</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalOpportunities}</div>
                            <div className="text-indigo-200 text-sm">Active Positions</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <GraduationCap className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Internships</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{internshipCount}</div>
                            <div className="text-blue-200 text-sm">Learning Opportunities</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Building2 className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Full-time</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{fullTimeCount}</div>
                            <div className="text-green-200 text-sm">Career Positions</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Target className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Entry Level</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{entryLevelCount}</div>
                            <div className="text-amber-200 text-sm">For Graduates</div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <DollarSign className="w-6 h-6 text-purple-200" />
                                <div className="text-purple-200 text-sm font-medium">Paid Positions</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {filtered.filter(j => j.salary && j.salary !== "Unpaid").length}
                            </div>
                            <div className="text-purple-200 text-sm">With Salary</div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                {!loading && opportunities.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search by job title, company, or category..."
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
                                    value={filterType}
                                    onChange={(e) => {
                                        setFilterType(e.target.value as "All" | CareerOpportunity["type"]);
                                        setCurrentPage(1);
                                    }}
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    {types.map((type) => (
                                        <option key={type} value={type}>
                                            {type === "All" ? "All Types" : type}
                                        </option>
                                    ))}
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
                                        {category === "All" ? "All Categories" : category}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filterExperience}
                                onChange={(e) => {
                                    setFilterExperience(e.target.value as "All" | CareerOpportunity["experienceLevel"]);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {experienceLevels.map((level) => (
                                    <option key={level} value={level}>
                                        {level === "All" ? "All Levels" : level + " Level"}
                                    </option>
                                ))}
                            </select>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                {filtered.length} opportunities
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Opportunities List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <Skeleton className="h-6 w-32" />
                                            <Skeleton className="h-6 w-20" />
                                        </div>
                                        <Skeleton className="h-8 w-48 mb-3" />
                                        <Skeleton className="h-4 w-full mb-2" />
                                        <Skeleton className="h-4 w-3/4 mb-4" />
                                        <div className="flex gap-2">
                                            <Skeleton className="h-8 w-24" />
                                            <Skeleton className="h-8 w-24" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : opportunities.length === 0 ? (
                        <div className="text-center py-12">
                            <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Career Opportunities</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No career opportunities found. Check back later for new job postings and internships.
                            </p>
                        </div>
                    ) : paged.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Opportunities Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No career opportunities match your current filters. Try adjusting your selection.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {paged.map((job) => (
                                    <div key={job.id} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                            {/* Job Content */}
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-center gap-3">
                                                        {job.companyLogo ? (
                                                            <img
                                                                src={job.companyLogo}
                                                                alt={`${job.company} logo`}
                                                                className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                                                                <Building2 className="w-6 h-6 text-gray-400" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <h2 className="text-xl font-bold text-gray-900">
                                                                {job.title}
                                                            </h2>
                                                            <div className="flex items-center gap-3 mt-1">
                                                                <span className="font-medium text-gray-700">{job.company}</span>
                                                                <ExperienceBadge level={job.experienceLevel} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        <DaysRemaining deadline={job.deadline} />
                                                        <div className="text-sm text-gray-500">
                                                            Posted {getDaysSincePosted(job.postedDate)} days ago
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                                    <div className="flex items-center gap-1">
                                                        <JobTypeBadge type={job.type} />
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="w-4 h-4 text-gray-400" />
                                                        <span>{job.location}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <span>Deadline: {new Date(job.deadline).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}</span>
                                                    </div>
                                                    {job.salary && (
                                                        <div className="flex items-center gap-1">
                                                            <DollarSign className="w-4 h-4 text-gray-400" />
                                                            <span>{job.salary}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                                                    {job.description}
                                                </p>

                                                {job.category.length > 0 && (
                                                    <div className="flex flex-wrap gap-2">
                                                        {job.category.slice(0, 3).map((cat) => (
                                                            <Badge key={cat} variant="outline" className="bg-gray-50 text-gray-600">
                                                                {cat}
                                                            </Badge>
                                                        ))}
                                                        {job.category.length > 3 && (
                                                            <Badge variant="outline" className="bg-gray-50 text-gray-600">
                                                                +{job.category.length - 3} more
                                                            </Badge>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Action Section */}
                                            <div className="flex flex-col gap-3 items-start lg:items-end">
                                                <div className="flex flex-col sm:flex-row gap-2">
                                                    <Link
                                                        href={`/dashboard/student/career/${job.id}`}
                                                        className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all duration-200 font-medium text-sm"
                                                    >
                                                        View Details
                                                        <ChevronRight size={16} />
                                                    </Link>
                                                    <a
                                                        href={job.applyUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium text-sm"
                                                    >
                                                        Apply Now
                                                        <ExternalLink size={16} />
                                                    </a>
                                                </div>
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
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} opportunities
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