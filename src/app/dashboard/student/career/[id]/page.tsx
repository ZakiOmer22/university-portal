// app/dashboard/student/career/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/student/DashboardLayout";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowLeft, Building2, MapPin, Calendar, Clock, Users, ExternalLink, 
  Briefcase, AlertCircle, DollarSign, GraduationCap, Target, CheckCircle2,
  BookOpen, FileText, Award, Globe
} from "lucide-react";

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
  programId?: string;
  departmentId?: string;
  departments?: string[];
  graduationYears?: string[];
  tags?: string[];
}

interface ApiResponse {
  opportunity: CareerOpportunity;
  timestamp: string;
  message: string;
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

function JobTypeBadge({ type }: { type: CareerOpportunity["type"] }) {
  const config = {
    "Internship": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", icon: <GraduationCap className="w-4 h-4" /> },
    "Full-time": { bg: "bg-green-100", text: "text-green-800", border: "border-green-200", icon: <Briefcase className="w-4 h-4" /> },
    "Part-time": { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-200", icon: <Clock className="w-4 h-4" /> },
    "Contract": { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-200", icon: <Target className="w-4 h-4" /> },
    "Volunteer": { bg: "bg-indigo-100", text: "text-indigo-800", border: "border-indigo-200", icon: <Users className="w-4 h-4" /> }
  };

  const { bg, text, border, icon } = config[type];
  return (
    <Badge className={`${bg} ${text} ${border} flex items-center gap-2 font-medium px-3 py-1.5`}>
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
    <Badge className={`${bg} ${text} ${border} px-3 py-1.5`}>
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
    return (
      <Badge className="bg-red-100 text-red-700 border-red-200 flex items-center gap-2 px-3 py-1.5">
        <AlertCircle size={16} />
        Application Closed
      </Badge>
    );
  } else if (diffDays === 0) {
    return (
      <Badge className="bg-orange-100 text-orange-700 border-orange-200 flex items-center gap-2 px-3 py-1.5">
        <Clock size={16} />
        Ends Today
      </Badge>
    );
  } else if (diffDays <= 7) {
    return (
      <Badge className="bg-orange-100 text-orange-700 border-orange-200 flex items-center gap-2 px-3 py-1.5">
        <Clock size={16} />
        {diffDays} days left
      </Badge>
    );
  } else {
    return (
      <Badge className="bg-gray-100 text-gray-700 border-gray-200 flex items-center gap-2 px-3 py-1.5">
        <Calendar size={16} />
        {diffDays} days left
      </Badge>
    );
  }
}

export default function CareerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const careerId = params["id"] as string;

  const [career, setCareer] = useState<CareerOpportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!careerId) {
        router.push("/dashboard/student/career");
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
            setUser(parsedUser);
            
            if (parsedUser.role !== 'student') {
              setError("Career details are only available for students");
              setLoading(false);
              return;
            }
          } catch (parseError) {
            console.error('Failed to parse user data:', parseError);
          }
        }

        console.log('Fetching career detail from API...');
        
        // Fetch career opportunity detail
        const response = await fetch(`/api/students/career/${careerId}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json() as ApiResponse;
          console.log('Career detail data received successfully:', data.opportunity.title);
          
          setCareer(data.opportunity);
          setError(null);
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
            setError('Access denied. Career details are only available for students.');
          } else if (response.status === 404) {
            setError('Career opportunity not found. It may have been removed or expired.');
          } else if (response.status === 500) {
            setError(`Server error: ${errorText}`);
          } else {
            setError(`Failed to load career opportunity: ${errorText}`);
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        const errorMessage = err instanceof Error ? err.message : "Failed to load career opportunity data";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [careerId, router]);

  const isExpired = career ? new Date(career.deadline) < new Date() : false;

  if (loading) {
    return (
      <DashboardLayout loading={true} user={user}>
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Skeleton className="h-6 w-32" />
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8">
              <Skeleton className="h-12 w-3/4 mb-4 bg-white/20" />
              <div className="flex flex-wrap gap-4">
                <Skeleton className="h-6 w-40 bg-white/20" />
                <Skeleton className="h-6 w-32 bg-white/20" />
              </div>
            </div>
            
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-48" />
                  </div>
                ))}
              </div>
              
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !career) {
    return (
      <DashboardLayout loading={false} user={user}>
        <section className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-lg text-center border border-gray-100">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-gray-800">
              {error?.includes('not found') ? 'Opportunity Not Found' : 'Error Loading Opportunity'}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {error || 'The career opportunity could not be loaded.'}
            </p>
            <Link
              href="/dashboard/student/career"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-md transition-all duration-200 font-medium"
            >
              <ArrowLeft size={18} />
              Back to Opportunities
            </Link>
          </div>
        </section>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout loading={false} user={user}>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/student/career"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200 group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-200" />
            Back to Opportunities
          </Link>
          <div className="flex items-center gap-3">
            <JobTypeBadge type={career.type} />
            <ExperienceBadge level={career.experienceLevel} />
            <DaysRemaining deadline={career.deadline} />
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                  {career.title}
                </h1>
                <div className="flex flex-wrap items-center gap-6 text-white/90 mb-4">
                  <div className="flex items-center gap-2">
                    <Building2 size={20} />
                    <span className="font-semibold">{career.company}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={20} />
                    <span>{career.location}</span>
                  </div>
                  {career.salary && (
                    <div className="flex items-center gap-2">
                      <DollarSign size={20} />
                      <span>{career.salary}</span>
                    </div>
                  )}
                </div>
                
                {/* Tags/Categories */}
                {career.category && career.category.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {career.category.slice(0, 5).map((cat, index) => (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className="bg-white/20 text-white border-white/30"
                      >
                        {cat}
                      </Badge>
                    ))}
                    {career.category.length > 5 && (
                      <Badge variant="outline" className="bg-white/20 text-white border-white/30">
                        +{career.category.length - 5} more
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              
              {/* Company Logo */}
              {career.companyLogo && (
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
                    <img 
                      src={career.companyLogo} 
                      alt={`${career.company} logo`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Details Section */}
          <div className="p-8 space-y-8">
            {/* Key Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-gray-500">Posted Date</div>
                    <div className="font-semibold text-gray-900">
                      {new Date(career.postedDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-gray-500">Application Deadline</div>
                    <div className="font-semibold text-gray-900">
                      {new Date(career.deadline).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {career.salary && (
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <div className="flex items-center gap-3 mb-3">
                    <DollarSign className="w-5 h-5 text-indigo-600" />
                    <div>
                      <div className="text-sm text-gray-500">Salary / Stipend</div>
                      <div className="font-semibold text-gray-900">{career.salary}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Job Description */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-indigo-600" />
                Job Description
              </h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 rounded-xl p-6 border border-gray-200">
                {career.description}
              </div>
            </section>

            {/* Eligibility */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="w-6 h-6 text-indigo-600" />
                Eligibility & Requirements
              </h2>
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                <p className="text-gray-700 leading-relaxed mb-6">
                  {career.eligibility}
                </p>
                
                {career.requirements && career.requirements.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-blue-600" />
                      Specific Requirements:
                    </h3>
                    <ul className="space-y-2">
                      {career.requirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 mt-2 rounded-full bg-blue-600 flex-shrink-0"></div>
                          <span className="text-gray-700">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Benefits */}
            {career.benefits && career.benefits.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Award className="w-6 h-6 text-indigo-600" />
                  Benefits & Perks
                </h2>
                <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {career.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle2 size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* Additional Information */}
            {(career.departments || career.graduationYears) && (
              <section className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Globe className="w-6 h-6 text-indigo-600" />
                  Additional Information
                </h2>
                <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {career.departments && career.departments.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Eligible Departments:</h3>
                        <div className="flex flex-wrap gap-2">
                          {career.departments.map((dept, index) => (
                            <Badge key={index} variant="secondary" className="bg-indigo-100 text-indigo-800">
                              {dept}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {career.graduationYears && career.graduationYears.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Eligible Graduation Years:</h3>
                        <div className="flex flex-wrap gap-2">
                          {career.graduationYears.map((year, index) => (
                            <Badge key={index} variant="secondary" className="bg-indigo-100 text-indigo-800">
                              Class of {year}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-gray-50 px-8 py-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              <Link
                href="/dashboard/student/career"
                className="inline-flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-sm"
              >
                <ArrowLeft size={18} />
                Back to Opportunities
              </Link>
              
              <div className="flex flex-col sm:flex-row gap-3">
                {isExpired ? (
                  <div className="text-center">
                    <Badge className="bg-red-100 text-red-700 border-red-200 mb-2 px-4 py-2">
                      Application Closed
                    </Badge>
                    <p className="text-sm text-gray-600">This opportunity has expired</p>
                  </div>
                ) : (
                  <a
                    href={career.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <ExternalLink size={18} />
                    Apply Now
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Application Tips Card */}
        {!isExpired && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle size={16} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Application Tips</h3>
                <ul className="space-y-2 text-blue-700 text-sm">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                    <span>Tailor your resume and cover letter to match the job requirements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                    <span>Highlight relevant skills, projects, and experiences</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                    <span>Double-check all application materials for errors before submitting</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                    <span>Apply early - opportunities may close before the deadline if filled</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}