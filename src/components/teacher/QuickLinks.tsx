"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { JSX, useState, useEffect } from "react";
import Image from "next/image";
import {
  FaHome,
  FaBook,
  FaCalendarAlt,
  FaEnvelope,
  FaClipboardList,
  FaChartLine,
  FaUserGraduate,
  FaPenNib,
  FaRedoAlt,
  FaFileAlt,
  FaLifeRing,
  FaFileSignature,
  FaFileInvoice,
  FaFileInvoiceDollar,
  FaBookOpen,
  FaBullhorn,
  FaBriefcase,
  FaUserCheck,
  FaRocket,
  FaShieldAlt,
  FaChevronLeft,
  FaChevronRight,
  FaBars,
  FaStar,
  FaGraduationCap,
  FaComments,
  FaHeadset,
  FaUsers,
  FaCog,
  FaFileExport,
  FaExclamationCircle,
  FaHistory,
  FaSearch,
  FaFire,
  FaCheckCircle,
  FaBell,
  FaClock,
  FaChartBar,
  FaChevronDown,
} from "react-icons/fa";

interface QuickLink {
  href: string;
  label: string;
  icon: JSX.Element;
  activeBg: string;
  inactiveBg: string;
  category: "teaching" | "students" | "admin" | "communication" | "premium" | "analytics";
  description: string;
  badge?: string;
  isNew?: boolean;
  isHot?: boolean;
}

interface QuickLinksProps {
  isCollapsed?: boolean;
  isHovered?: boolean;
  isMobile?: boolean;
}

export default function QuickLinks({ isCollapsed: externalCollapsed, isHovered, isMobile }: QuickLinksProps) {
  const pathname = usePathname();
  const [internalCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentLinks, setRecentLinks] = useState<QuickLink[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState<string>("teaching");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["teaching", "students", "admin"])
  );

  // Use external collapsed state if provided, otherwise use internal
  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  useEffect(() => {
    // Load recent links and favorites from localStorage
    const savedRecent = localStorage.getItem('teacher_recent_links');
    const savedFavorites = localStorage.getItem('teacher_favorites');
    
    if (savedRecent) {
      try {
        setRecentLinks(JSON.parse(savedRecent));
      } catch (error) {
        console.error('Error parsing recent links:', error);
      }
    }
    if (savedFavorites) {
      try {
        setFavorites(new Set(JSON.parse(savedFavorites)));
      } catch (error) {
        console.error('Error parsing favorites:', error);
      }
    }
  }, []);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const toggleFavorite = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newFavorites = new Set(favorites);
    if (newFavorites.has(href)) {
      newFavorites.delete(href);
    } else {
      newFavorites.add(href);
    }
    
    setFavorites(newFavorites);
    localStorage.setItem('teacher_favorites', JSON.stringify(Array.from(newFavorites)));
  };

  const addToRecent = (link: QuickLink) => {
    setRecentLinks(prev => {
      const filtered = prev.filter(item => item.href !== link.href);
      const updated = [link, ...filtered].slice(0, 5);
      localStorage.setItem('teacher_recent_links', JSON.stringify(updated));
      return updated;
    });
  };

  const links: QuickLink[] = [
    {
      href: "/dashboard/teacher",
      label: "Dashboard Home",
      icon: <FaRocket className="text-lg" />,
      activeBg: "from-purple-600 to-indigo-700",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "premium",
      description: "Your teaching overview",
      badge: "NEW",
      isNew: true
    },
    {
      href: "/dashboard/teacher/courses",
      label: "My Courses",
      icon: <FaBook className="text-lg" />,
      activeBg: "from-blue-600 to-cyan-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "teaching",
      description: "Manage your courses and curriculum",
      badge: "12"
    },
    {
      href: "/dashboard/teacher/classroom",
      label: "Virtual Classroom",
      icon: <FaGraduationCap className="text-lg" />,
      activeBg: "from-emerald-600 to-teal-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "teaching",
      description: "Interactive teaching sessions",
      badge: "Live",
      isHot: true
    },
    {
      href: "/dashboard/teacher/schedule",
      label: "Teaching Schedule",
      icon: <FaCalendarAlt className="text-lg" />,
      activeBg: "from-green-600 to-lime-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "teaching",
      description: "View your timetable",
    },
    {
      href: "/dashboard/teacher/exams",
      label: "Exams Management",
      icon: <FaFileExport className="text-lg" />,
      activeBg: "from-orange-600 to-amber-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "teaching",
      description: "Create and manage exams",
      badge: "3 New",
      isNew: true
    },
    {
      href: "/dashboard/teacher/attendance",
      label: "Attendance Tracking",
      icon: <FaUserCheck className="text-lg" />,
      activeBg: "from-purple-600 to-pink-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "students",
      description: "Track student attendance",
      badge: "95%"
    },
    {
      href: "/dashboard/teacher/submissions",
      label: "Student Submissions",
      icon: <FaClipboardList className="text-lg" />,
      activeBg: "from-pink-600 to-rose-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "students",
      description: "Review and grade assignments",
      badge: "24"
    },
    {
      href: "/dashboard/teacher/grades",
      label: "Gradebook",
      icon: <FaFileAlt className="text-lg" />,
      activeBg: "from-red-600 to-pink-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "students",
      description: "Manage student grades",
      badge: "Update"
    },
    {
      href: "/dashboard/teacher/messages",
      label: "Student Messages",
      icon: <FaEnvelope className="text-lg" />,
      activeBg: "from-yellow-600 to-orange-500",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "communication",
      description: "Communicate with students",
      badge: "5"
    },
    {
      href: "/dashboard/teacher/announcements",
      label: "Announcements",
      icon: <FaBullhorn className="text-lg" />,
      activeBg: "from-red-700 to-orange-700",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "communication",
      description: "Make class announcements",
    },
    {
      href: "/dashboard/teacher/resources",
      label: "Teaching Resources",
      icon: <FaBookOpen className="text-lg" />,
      activeBg: "from-indigo-800 to-purple-800",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "teaching",
      description: "Educational materials",
    },
    {
      href: "/dashboard/teacher/exam-records",
      label: "Exam Records",
      icon: <FaFileSignature className="text-lg" />,
      activeBg: "from-indigo-700 to-purple-700",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "admin",
      description: "Submit exam records",
    },
    {
      href: "/dashboard/teacher/leave-requests",
      label: "Leave Requests",
      icon: <FaFileInvoice className="text-lg" />,
      activeBg: "from-teal-700 to-emerald-700",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "admin",
      description: "Manage leave applications",
    },
    {
      href: "/dashboard/teacher/payments",
      label: "Payment Verification",
      icon: <FaFileInvoiceDollar className="text-lg" />,
      activeBg: "from-amber-600 to-yellow-600",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "admin",
      description: "Verify student payments",
    },
    {
      href: "/dashboard/teacher/counseling",
      label: "Student Counseling",
      icon: <FaUsers className="text-lg" />,
      activeBg: "from-pink-500 to-rose-500",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "students",
      description: "Student support sessions",
    },
    {
      href: "/dashboard/teacher/analytics",
      label: "Teaching Analytics",
      icon: <FaChartLine className="text-lg" />,
      activeBg: "from-cyan-600 to-blue-500",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "analytics",
      description: "Performance insights",
    },
    {
      href: "/dashboard/teacher/reports",
      label: "Reports",
      icon: <FaChartBar className="text-lg" />,
      activeBg: "from-blue-500 to-cyan-500",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "analytics",
      description: "Generate reports",
    },
    {
      href: "/dashboard/teacher/profile",
      label: "My Profile",
      icon: <FaUserGraduate className="text-lg" />,
      activeBg: "from-rose-600 to-pink-500",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "premium",
      description: "Manage your account",
    },
    {
      href: "/dashboard/teacher/support",
      label: "Teacher Support",
      icon: <FaShieldAlt className="text-lg" />,
      activeBg: "from-teal-800 to-emerald-800",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "premium",
      description: "Get help and guidance",
    },
    {
      href: "/dashboard/teacher/settings",
      label: "Settings",
      icon: <FaCog className="text-lg" />,
      activeBg: "from-gray-600 to-gray-700",
      inactiveBg: "bg-white/90 backdrop-blur-sm border border-gray-200/60",
      category: "premium",
      description: "Account and system settings",
    },
  ];

  const categories = {
    premium: { name: "Premium", icon: <FaStar className="text-[10px]" />, color: "from-purple-500 to-pink-500" },
    teaching: { name: "Teaching", icon: <FaBook className="text-[10px]" />, color: "from-blue-500 to-cyan-500" },
    students: { name: "Student Management", icon: <FaUsers className="text-[10px]" />, color: "from-green-500 to-emerald-500" },
    admin: { name: "Administration", icon: <FaCog className="text-[10px]" />, color: "from-purple-500 to-indigo-500" },
    communication: { name: "Communication", icon: <FaComments className="text-[10px]" />, color: "from-amber-500 to-orange-500" },
    analytics: { name: "Analytics", icon: <FaChartLine className="text-[10px]" />, color: "from-indigo-500 to-purple-500" },
  };

  const groupedLinks = links.reduce((acc, link) => {
    if (!acc[link.category]) acc[link.category] = [];
    acc[link.category].push(link);
    return acc;
  }, {} as Record<string, QuickLink[]>);

  const allLinks = Object.values(groupedLinks).flat();
  const filteredLinks = searchQuery
    ? allLinks.filter(link =>
        link.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allLinks;

  const handleLinkClick = (link: QuickLink) => {
    addToRecent(link);
    setActiveCategory(link.category);
    if (isMobileOpen) setIsMobileOpen(false);
  };

  const getCategoryForLink = (href: string): string | null => {
    for (const [category, categoryLinks] of Object.entries(groupedLinks)) {
      if (categoryLinks.some(link => link.href === href)) {
        return categories[category as keyof typeof categories].name;
      }
    }
    return null;
  };

  // Mobile menu toggle
  const MobileToggle = () => (
    <button
      onClick={() => setIsMobileOpen(!isMobileOpen)}
      className="lg:hidden fixed top-20 left-4 z-50 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
    >
      <FaBars className="text-lg" />
    </button>
  );

  // Desktop Sidebar
  const DesktopSidebar = () => (
    <div 
      className={`hidden lg:block h-screen bg-white/95 backdrop-blur-sm shadow-2xl border-r border-gray-200/50 transition-all duration-500 ${
        isCollapsed ? 'w-20' : 'w-80'
      }`}
    >
      {/* Header */}
      <div className={`p-4 border-b border-gray-200/50 ${isCollapsed ? 'text-center' : ''}`}>
        {!isCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/uoh.png"
                alt="School Logo"
                width={40}
                height={40}
                className="rounded-lg object-cover"
                priority
              />
            </div>
            <div>
              <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Teacher Portal
              </h2>
              <p className="text-gray-600 text-xs">All teaching tools</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="relative w-8 h-8">
              <Image
                src="/uoh.png"
                alt="School Logo"
                width={32}
                height={32}
                className="rounded-lg object-cover"
                priority
              />
            </div>
          </div>
        )}
        
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`absolute -right-3 top-4 bg-white border border-gray-300 rounded-full p-1 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 ${
            isCollapsed ? 'rotate-180' : ''
          }`}
        >
          {isCollapsed ? <FaChevronRight className="text-gray-600 text-sm" /> : <FaChevronLeft className="text-gray-600 text-sm" />}
        </button>
      </div>

      {/* Search Bar */}
      {!isCollapsed && (
        <div className="p-4 border-b border-gray-200/50">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <FaSearch className="text-sm" />
            </div>
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-transparent text-sm transition-all duration-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {/* Scrollable Navigation */}
      <div className="h-[calc(100vh-140px)] overflow-y-auto pb-6 custom-scrollbar">
        <div className="space-y-6 px-3 pt-4">
          {searchQuery ? (
            // Search Results
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-gray-700">
                  Search Results ({filteredLinks.length})
                </h4>
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Clear
                </button>
              </div>
              {filteredLinks.map((link) => {
                const isActive = pathname === link.href;
                const isFav = favorites.has(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => handleLinkClick(link)}
                    className={`group relative flex items-center gap-2 p-2 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? `bg-gradient-to-r ${link.activeBg} shadow-md text-white` 
                        : `${link.inactiveBg} hover:shadow-sm text-gray-700 hover:translate-x-1`
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <div className={`p-1.5 rounded-md transition-colors ${
                        isActive ? 'bg-white/20' : 'bg-gray-50 group-hover:bg-gray-100'
                      }`}>
                        {link.icon}
                      </div>
                      
                      {link.badge && (
                        <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                          isActive 
                            ? 'bg-white/30 text-white' 
                            : 'bg-red-500 text-white'
                        }`}>
                          {link.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className={`font-medium text-xs truncate ${
                          isActive ? 'text-white' : 'group-hover:text-gray-900'
                        }`}>
                          {link.label}
                        </span>
                        {link.isNew && (
                          <span className="px-1 py-0.5 bg-blue-500 text-white text-[8px] font-bold rounded">
                            NEW
                          </span>
                        )}
                        {link.isHot && (
                          <span className="px-1 py-0.5 bg-red-500 text-white text-[8px] font-bold rounded flex items-center gap-0.5">
                            <FaFire className="text-[6px]" /> HOT
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] truncate ${
                        isActive ? 'text-white/80' : 'text-gray-500 group-hover:text-gray-600'
                      }`}>
                        {link.description}
                      </p>
                    </div>

                    <button
                      onClick={(e) => toggleFavorite(link.href, e)}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                        isFav ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
                      }`}
                    >
                      <FaStar className="text-xs" />
                    </button>
                  </Link>
                );
              })}
            </div>
          ) : (
            // Categorized View
            Object.entries(groupedLinks).map(([category, categoryLinks]) => {
              const isExpanded = expandedCategories.has(category);
              const hasActiveLink = categoryLinks.some(link => pathname === link.href);
              
              if (!isExpanded && !hasActiveLink && !isCollapsed) return null;

              return (
                <div key={category} className="space-y-2">
                  {!isCollapsed && (
                    <button
                      onClick={() => toggleCategory(category)}
                      className={`w-full px-2 py-1.5 rounded-lg transition-all duration-200 flex items-center justify-between ${
                        hasActiveLink || activeCategory === category
                          ? `bg-gradient-to-r ${categories[category as keyof typeof categories].color} text-white shadow-sm`
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {categories[category as keyof typeof categories].icon}
                        <span className="text-xs font-semibold">
                          {categories[category as keyof typeof categories].name}
                        </span>
                      </div>
                      <FaChevronDown className={`text-xs transition-transform duration-200 ${
                        isExpanded ? 'rotate-0' : '-rotate-90'
                      }`} />
                    </button>
                  )}
                  
                  {isExpanded || isCollapsed ? (
                    <div className="space-y-1">
                      {categoryLinks.map((link) => {
                        const isActive = pathname === link.href;
                        const isFav = favorites.has(link.href);
                        
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => handleLinkClick(link)}
                            className={`group relative flex items-center gap-2 p-2 rounded-lg transition-all duration-300 ${
                              isActive 
                                ? `bg-gradient-to-r ${link.activeBg} shadow-md text-white` 
                                : `${link.inactiveBg} hover:shadow-sm text-gray-700 hover:translate-x-1`
                            } ${isCollapsed ? 'justify-center' : ''}`}
                            title={isCollapsed ? link.label : ''}
                          >
                            <div className={`relative ${isCollapsed ? '' : 'flex-shrink-0'}`}>
                              <div className={`p-1.5 rounded-md transition-colors ${
                                isActive ? 'bg-white/20' : 'bg-gray-50 group-hover:bg-gray-100'
                              }`}>
                                {link.icon}
                              </div>
                              
                              {link.badge && (
                                <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                                  isActive 
                                    ? 'bg-white/30 text-white' 
                                    : 'bg-red-500 text-white'
                                }`}>
                                  {link.badge}
                                </span>
                              )}
                            </div>

                            {!isCollapsed && (
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1">
                                    <span className={`font-medium text-xs truncate ${
                                      isActive ? 'text-white' : 'group-hover:text-gray-900'
                                    }`}>
                                      {link.label}
                                    </span>
                                    {link.isNew && (
                                      <span className="px-1 py-0.5 bg-blue-500 text-white text-[8px] font-bold rounded">
                                        NEW
                                      </span>
                                    )}
                                    {link.isHot && (
                                      <span className="px-1 py-0.5 bg-red-500 text-white text-[8px] font-bold rounded flex items-center gap-0.5">
                                        <FaFire className="text-[6px]" /> HOT
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <p className={`text-[10px] truncate ${
                                  isActive ? 'text-white/80' : 'text-gray-500 group-hover:text-gray-600'
                                }`}>
                                  {link.description}
                                </p>
                              </div>
                            )}

                            {!isCollapsed && (
                              <button
                                onClick={(e) => toggleFavorite(link.href, e)}
                                className={`transition-opacity duration-200 ${
                                  isFav 
                                    ? 'text-yellow-500 opacity-100' 
                                    : 'text-gray-400 opacity-0 group-hover:opacity-100 hover:text-yellow-500'
                                }`}
                              >
                                <FaStar className="text-xs" />
                              </button>
                            )}

                            {isActive && (
                              <div className={`absolute right-2 w-1.5 h-1.5 bg-white rounded-full animate-ping ${isCollapsed ? 'right-1' : ''}`}></div>
                            )}

                            {isCollapsed && (
                              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap z-50">
                                <div className="font-medium">{link.label}</div>
                                <div className="text-gray-300 text-[10px]">{link.description}</div>
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}

          {/* Recent & Favorites */}
          {!searchQuery && !isCollapsed && (
            <div className="space-y-4 pt-4 border-t border-gray-200/50">
              {favorites.size > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <FaStar className="text-yellow-500 text-xs" />
                    Favorites ({favorites.size})
                  </h4>
                  <div className="grid grid-cols-2 gap-1">
                    {Array.from(favorites).slice(0, 4).map(href => {
                      const link = allLinks.find(l => l.href === href);
                      if (!link) return null;
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => handleLinkClick(link)}
                          className={`p-1.5 rounded-lg transition-all duration-200 text-xs font-medium flex items-center gap-1 justify-center ${
                            isActive 
                              ? `bg-gradient-to-r ${link.activeBg} text-white` 
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {link.icon}
                          <span className="truncate">{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {recentLinks.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <FaHistory className="text-blue-500 text-xs" />
                    Recent
                  </h4>
                  <div className="space-y-1">
                    {recentLinks.slice(0, 3).map((link) => {
                      const isActive = pathname === link.href;
                      const category = getCategoryForLink(link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => handleLinkClick(link)}
                          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
                        >
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          <span className="text-xs text-gray-700 group-hover:text-gray-900 flex-1 truncate">
                            {link.label}
                          </span>
                          {category && (
                            <span className="text-[10px] text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded">
                              {category}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Stats Footer */}
        {!searchQuery && !isCollapsed && (
          <div className="mt-6 mx-3 p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white text-center">
            <div className="text-xs font-semibold mb-1">Teaching Stats</div>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              <div>
                <div className="font-bold">{allLinks.length}</div>
                <div className="text-indigo-100">Tools</div>
              </div>
              <div>
                <div className="font-bold">{Object.keys(categories).length}</div>
                <div className="text-indigo-100">Categories</div>
              </div>
              <div>
                <div className="font-bold">{recentLinks.length}</div>
                <div className="text-indigo-100">Recent</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Mobile Sidebar
  const MobileSidebar = () => (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      {/* Mobile Sidebar */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 w-80 bg-white/95 backdrop-blur-sm shadow-2xl border-r border-gray-200/50 transform transition-transform duration-300 ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Mobile Header */}
        <div className="p-4 border-b border-gray-200/50">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/icon.png"
                alt="School Logo"
                width={40}
                height={40}
                className="rounded-lg object-cover"
                priority
              />
            </div>
            <div>
              <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Teacher Portal
              </h2>
              <p className="text-gray-600 text-xs">All teaching tools</p>
            </div>
          </div>
          
          {/* Close Button */}
          <button
            onClick={() => setIsMobileOpen(false)}
            className="absolute right-4 top-4 bg-white border border-gray-300 rounded-full p-1 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
          >
            <FaChevronLeft className="text-gray-600 text-sm" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className="h-[calc(100vh-72px)] overflow-y-auto pb-6 custom-scrollbar">
          <div className="space-y-6 px-3 pt-4">
            {Object.entries(groupedLinks).map(([category, categoryLinks]) => (
              <div key={category} className="space-y-2">
                <div className={`px-2 py-1.5 rounded-lg bg-gradient-to-r ${
                  categories[category as keyof typeof categories].color
                } text-white text-xs font-semibold flex items-center gap-1.5`}>
                  {categories[category as keyof typeof categories].icon}
                  <span>{categories[category as keyof typeof categories].name}</span>
                </div>
                
                <div className="space-y-1">
                  {categoryLinks.map((link) => {
                    const isActive = pathname === link.href;
                    const isFav = favorites.has(link.href);
                    
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => {
                          handleLinkClick(link);
                          setIsMobileOpen(false);
                        }}
                        className={`group relative flex items-center gap-2 p-2 rounded-lg transition-all duration-300 ${
                          isActive 
                            ? `bg-gradient-to-r ${link.activeBg} shadow-md text-white` 
                            : `${link.inactiveBg} hover:shadow-sm text-gray-700`
                        }`}
                      >
                        <div className="relative flex-shrink-0">
                          <div className={`p-1.5 rounded-md transition-colors ${
                            isActive ? 'bg-white/20' : 'bg-gray-50 group-hover:bg-gray-100'
                          }`}>
                            {link.icon}
                          </div>
                          
                          {link.badge && (
                            <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                              isActive 
                                ? 'bg-white/30 text-white' 
                                : 'bg-red-500 text-white'
                            }`}>
                              {link.badge}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className={`font-medium text-xs truncate ${
                              isActive ? 'text-white' : 'group-hover:text-gray-900'
                            }`}>
                              {link.label}
                            </span>
                            {link.isNew && (
                              <span className="px-1 py-0.5 bg-blue-500 text-white text-[8px] font-bold rounded">
                                NEW
                              </span>
                            )}
                            {link.isHot && (
                              <span className="px-1 py-0.5 bg-red-500 text-white text-[8px] font-bold rounded flex items-center gap-0.5">
                                <FaFire className="text-[6px]" /> HOT
                              </span>
                            )}
                          </div>
                          <p className={`text-[10px] truncate ${
                            isActive ? 'text-white/80' : 'text-gray-500 group-hover:text-gray-600'
                          }`}>
                            {link.description}
                          </p>
                        </div>

                        <button
                          onClick={(e) => toggleFavorite(link.href, e)}
                          className={`transition-opacity duration-200 ${
                            isFav 
                              ? 'text-yellow-500 opacity-100' 
                              : 'text-gray-400 opacity-0 group-hover:opacity-100 hover:text-yellow-500'
                          }`}
                        >
                          <FaStar className="text-xs" />
                        </button>

                        {isActive && (
                          <div className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 mx-3 p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white text-center">
            <div className="text-xs font-semibold mb-1">Teaching Stats</div>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              <div>
                <div className="font-bold">{allLinks.length}</div>
                <div className="text-indigo-100">Tools</div>
              </div>
              <div>
                <div className="font-bold">{Object.keys(categories).length}</div>
                <div className="text-indigo-100">Categories</div>
              </div>
              <div>
                <div className="font-bold">{recentLinks.length}</div>
                <div className="text-indigo-100">Recent</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <MobileToggle />
      <DesktopSidebar />
      <MobileSidebar />
    </>
  );
}