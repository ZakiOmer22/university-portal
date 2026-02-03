// app/downloads/page.tsx
"use client";

import {
    FaGooglePlay,
    FaAppStore,
    FaWindows,
    FaDownload,
    FaQrcode,
    FaDesktop,
    FaMobileAlt,
    FaShieldAlt,
    FaSync,
    FaGlobe,
    FaRocket,
    FaUsers,
    FaChartLine,
    FaBell,
    FaLock,
    FaCloud,
    FaLaptop,
    FaCheckCircle,
    FaStar,
    FaClock,
    FaCogs,
    FaHeadset,
    FaBook,
    FaGraduationCap,
    FaVideo,
    FaCommentDots
} from "react-icons/fa";
import { SiMacos } from "react-icons/si";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

export default function DownloadsPage() {
    const [activeTab, setActiveTab] = useState("all");
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 100);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const downloadLinks = [
        {
            platform: "Android",
            icon: FaGooglePlay,
            color: "from-green-400 to-emerald-600",
            bgColor: "bg-gradient-to-r from-green-500 to-emerald-600",
            url: "#",
            description: "Version 2.5.1 • 45 MB",
            features: ["Push notifications", "Offline mode", "Biometric login", "Battery efficient"],
            category: "mobile",
            rating: 4.8,
            downloads: "10K+"
        },
        {
            platform: "iOS",
            icon: FaAppStore,
            color: "from-blue-400 to-blue-600",
            bgColor: "bg-gradient-to-r from-blue-500 to-blue-600",
            url: "#",
            description: "Version 3.2.0 • 85 MB",
            features: ["Face ID/Touch ID", "Apple Watch support", "Dark mode", "Siri Shortcuts"],
            category: "mobile",
            rating: 4.9,
            downloads: "8K+"
        },
        {
            platform: "Windows",
            icon: FaWindows,
            color: "from-cyan-400 to-blue-500",
            bgColor: "bg-gradient-to-r from-cyan-500 to-blue-600",
            url: "#",
            description: "Version 4.1.3 • 120 MB",
            features: ["Desktop notifications", "Multiple windows", "Keyboard shortcuts", "Taskbar integration"],
            category: "desktop",
            rating: 4.7,
            downloads: "15K+"
        },
        {
            platform: "macOS",
            icon: SiMacos,
            color: "from-gray-400 to-gray-600",
            bgColor: "bg-gradient-to-r from-gray-600 to-gray-700",
            url: "#",
            description: "Version 3.0.2 • 110 MB",
            features: ["Touch Bar support", "Spotlight integration", "Native M1/M2", "Time Machine backup"],
            category: "desktop",
            rating: 4.8,
            downloads: "12K+"
        },
        {
            platform: "Web App",
            icon: FaGlobe,
            color: "from-purple-400 to-pink-600",
            bgColor: "bg-gradient-to-r from-purple-500 to-pink-600",
            url: "#",
            description: "No installation required",
            features: ["Always up-to-date", "Cross-platform", "Instant access", "PWA support"],
            category: "web",
            rating: 4.6,
            downloads: "25K+"
        },
        {
            platform: "Linux",
            icon: FaDesktop,
            color: "from-amber-400 to-orange-600",
            bgColor: "bg-gradient-to-r from-amber-500 to-orange-600",
            url: "#",
            description: "Version 2.3.0 • 95 MB",
            features: ["Flatpak/Snap", "Terminal integration", "Custom themes", "CLI tools"],
            category: "desktop",
            rating: 4.5,
            downloads: "5K+"
        }
    ];

    const features = [
        {
            icon: FaSync,
            title: "Real-time Sync",
            description: "Your data syncs instantly across all devices",
            gradient: "from-blue-400 to-cyan-500"
        },
        {
            icon: FaShieldAlt,
            title: "Secure & Private",
            description: "End-to-end encryption for all your academic data",
            gradient: "from-green-400 to-emerald-500"
        },
        {
            icon: FaMobileAlt,
            title: "Mobile First",
            description: "Optimized for on-the-go campus access",
            gradient: "from-purple-400 to-pink-500"
        },
        {
            icon: FaRocket,
            title: "Fast Performance",
            description: "Lightning fast loading and smooth animations",
            gradient: "from-orange-400 to-red-500"
        },
        {
            icon: FaUsers,
            title: "Collaborative",
            description: "Work with classmates and instructors seamlessly",
            gradient: "from-indigo-400 to-purple-500"
        },
        {
            icon: FaChartLine,
            title: "Analytics",
            description: "Track your academic progress with insights",
            gradient: "from-teal-400 to-green-500"
        }
    ];

    const testimonials = [
        {
            name: "Ahmed Mohamed",
            role: "Computer Science Student",
            text: "The mobile app changed how I manage my coursework. Offline access is a game-changer!",
            rating: 5,
            platform: "Android"
        },
        {
            name: "Fatima Ali",
            role: "Medical Student",
            text: "Being able to access lecture materials on my iPad between classes is incredibly convenient.",
            rating: 5,
            platform: "iOS"
        },
        {
            name: "Dr. Hassan Omar",
            role: "Professor of Engineering",
            text: "The desktop app makes grading and student management so much more efficient.",
            rating: 4,
            platform: "Windows"
        }
    ];

    const stats = [
        { icon: FaUsers, value: "25,000+", label: "Active Users", color: "text-blue-500" },
        { icon: FaDownload, value: "50,000+", label: "Total Downloads", color: "text-green-500" },
        { icon: FaStar, value: "4.8/5", label: "Average Rating", color: "text-yellow-500" },
        { icon: FaGlobe, value: "100+", label: "Countries", color: "text-purple-500" }
    ];

    const filteredDownloads = activeTab === "all"
        ? downloadLinks
        : downloadLinks.filter(item => item.category === activeTab);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50/30 to-purple-50/20">
            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 -left-32 w-64 h-64 bg-purple-300/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-3/4 left-1/3 w-48 h-48 bg-indigo-300/10 rounded-full blur-3xl animate-pulse delay-500"></div>
            </div>

            {/* Floating Navigation */}
            <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-lg shadow-lg' : 'bg-transparent'
                }`}>
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="w-13 h-13 bg-gradient-to-r flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Image
                                    src="/uoh.png"
                                    alt="Univeristy Logo"
                                    width={100}
                                    height={100}
                                    className="transition-all duration-500 group-hover:brightness-125 brightness-100"
                                />
                            </div>
                            <span className="font-bold text-xl text-gray-900">University Portal</span>
                        </Link>
                        <div className="flex items-center gap-4">
                            <Link href="/" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
                                Back to Portal
                            </Link>
                            <button className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all hover:scale-105">
                                <Link href="/" className="text-white hover:text-indigo-600 transition-colors font-medium">
                                    Get Support
                                </Link>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hero Section - Enhanced */}
            <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                        <div className="animate-in slide-in-from-left duration-700">
                            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-medium mb-6 animate-pulse">
                                <FaDownload className="w-4 h-4" />
                                Available Now • Updated Weekly
                            </div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                                Your Campus,
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 animate-gradient bg-[length:200%_auto]">
                                    In Your Pocket
                                </span>
                            </h1>

                            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                                Experience the future of campus life with our award-winning portal app.
                                Access everything from schedules to social events, all optimized for your device.
                            </p>

                            <div className="flex flex-wrap gap-4 mb-8">
                                <button className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-indigo-500/25 transition-all hover:scale-105 transform active:scale-95">
                                    Quick Install Guide
                                </button>
                                <button className="px-8 py-3 bg-white text-gray-800 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 hover:border-indigo-300 transition-all transform active:scale-95">
                                    View System Requirements
                                </button>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {stats.map((stat, idx) => {
                                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                                    const Icon = stat.icon;
                                    return (
                                        <div key={idx} className="text-center group">
                                            <div className={`text-2xl md:text-3xl font-bold ${stat.color} mb-1 group-hover:scale-110 transition-transform`}>
                                                {stat.value}
                                            </div>
                                            <div className="text-sm text-gray-600">{stat.label}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="relative animate-in slide-in-from-right duration-700">
                            <div className="relative w-full max-w-lg mx-auto">
                                {/* Animated Glow */}
                                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-3xl animate-pulse"></div>

                                {/* Main Card */}
                                <div className="relative bg-gradient-to-br from-white to-indigo-50/50 rounded-3xl p-8 shadow-2xl border border-white/50 backdrop-blur-sm">
                                    <div className="text-center mb-8">
                                        <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center animate-bounce-slow">
                                            <FaDownload className="w-12 h-12 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900">Scan to Download</h3>
                                        <p className="text-gray-600">Use your mobile camera for instant access</p>
                                    </div>

                                    {/* QR Code with Animation */}
                                    <div className="mb-6 relative">
                                        <div className="w-48 h-48 mx-auto bg-gradient-to-br from-white to-gray-100 rounded-2xl flex items-center justify-center border-4 border-white shadow-inner relative overflow-hidden">
                                            {/* Animated Border */}
                                            <div className="absolute inset-0 border-2 border-dashed border-indigo-300/50 rounded-2xl animate-spin-slow"></div>

                                            <div className="text-center relative z-10">
                                                <FaQrcode className="w-20 h-20 text-gray-400 mx-auto mb-3 animate-pulse" />
                                                <p className="text-gray-500 text-sm font-medium">Scan QR Code</p>
                                                <p className="text-gray-400 text-xs mt-1">Auto-detects your device</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-center">
                                        <p className="text-sm text-gray-500 mb-4">Quick downloads for all devices</p>
                                        <div className="flex justify-center gap-2">
                                            {['Android', 'iOS', 'Web'].map((platform) => (
                                                <span key={platform} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                                                    {platform}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Device Previews */}
                                <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-xl animate-float">
                                    <FaMobileAlt className="w-8 h-8 text-white" />
                                </div>
                                <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-xl animate-float delay-1000">
                                    <FaLaptop className="w-8 h-8 text-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* TRIPLE SECTIONS - Enhanced */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
                        {/* Section 1: Platform Stats */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 border border-blue-100 hover:border-blue-300 transition-all duration-300 hover:shadow-xl group">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaChartLine className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Platform Analytics</h3>
                                    <p className="text-gray-600 text-sm">Real-time download statistics</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {downloadLinks.slice(0, 3).map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-white/50 rounded-xl hover:bg-white transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${item.bgColor}`}>
                                                <item.icon className="w-5 h-5 text-white" />
                                            </div>
                                            <span className="font-medium text-gray-900">{item.platform}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-bold text-gray-900">{item.downloads}</div>
                                            <div className="text-xs text-gray-500">Downloads</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 pt-6 border-t border-blue-100">
                                <div className="text-sm text-gray-600">Updated: Just now</div>
                            </div>
                        </div>

                        {/* Section 2: Quick Access */}
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-100 hover:border-purple-300 transition-all duration-300 hover:shadow-xl group">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaRocket className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Quick Access</h3>
                                    <p className="text-gray-600 text-sm">Essential tools & resources</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { icon: FaBook, label: "User Guide", color: "from-blue-400 to-cyan-500" },
                                    { icon: FaVideo, label: "Tutorials", color: "from-green-400 to-emerald-500" },
                                    { icon: FaHeadset, label: "Support", color: "from-orange-400 to-red-500" },
                                    { icon: FaCommentDots, label: "Feedback", color: "from-purple-400 to-pink-500" }
                                ].map((item, idx) => (
                                    <button key={idx} className="p-4 bg-white/50 rounded-xl hover:bg-white transition-all duration-300 hover:scale-105 active:scale-95 group/btn">
                                        <div className={`w-10 h-10 mx-auto mb-2 bg-gradient-to-r ${item.color} rounded-lg flex items-center justify-center group-hover/btn:scale-110 transition-transform`}>
                                            <item.icon className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="text-sm font-medium text-gray-900">{item.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Section 3: Latest Updates */}
                        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-8 border border-emerald-100 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl group">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaBell className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Latest Updates</h3>
                                    <p className="text-gray-600 text-sm">What&apos;s new in v3.0</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { feature: "Dark Mode", status: "All platforms", icon: FaCheckCircle },
                                    { feature: "Offline Notes", status: "Mobile only", icon: FaMobileAlt },
                                    { feature: "Group Chats", status: "Coming soon", icon: FaUsers },
                                    { feature: "AI Assistant", status: "Beta testing", icon: FaCogs }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-3 bg-white/50 rounded-xl hover:bg-white transition-all">
                                        <item.icon className="w-5 h-5 text-emerald-500" />
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{item.feature}</div>
                                            <div className="text-xs text-gray-500">{item.status}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6">
                                <button className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all hover:scale-105">
                                    View Changelog
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Platform Filter Tabs */}
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4 animate-in fade-in duration-700">Choose Your Platform</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                            Select your operating system to get the perfect version of our university portal
                        </p>

                        {/* Filter Tabs */}
                        <div className="inline-flex bg-white p-1 rounded-2xl border border-gray-200 mb-12">
                            {[
                                { id: "all", label: "All Platforms", icon: FaGlobe },
                                { id: "mobile", label: "Mobile", icon: FaMobileAlt },
                                { id: "desktop", label: "Desktop", icon: FaDesktop },
                                { id: "web", label: "Web", icon: FaGlobe }
                            ].map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${activeTab === tab.id
                                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        <span className="font-medium">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Downloads Grid - Enhanced */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDownloads.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.platform}
                                    className="group bg-white rounded-3xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 animate-in fade-in-up"
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    {/* Platform Header */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`p-4 rounded-2xl ${item.bgColor} group-hover:scale-110 transition-transform duration-300 relative`}>
                                            <Icon className="w-8 h-8 text-white" />
                                            {/* Glow Effect */}
                                            <div className="absolute inset-0 rounded-2xl bg-current opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-300"></div>
                                        </div>
                                        <div className="text-right">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium mb-2">
                                                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                                                Latest
                                            </div>
                                            <div className="flex items-center gap-1 text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <FaStar key={i} className={`w-3 h-3 ${i < Math.floor(item.rating) ? 'fill-current' : 'text-gray-300'}`} />
                                                ))}
                                                <span className="text-xs text-gray-600 ml-1">{item.rating}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Platform Info */}
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.platform}</h3>
                                    <p className="text-gray-600 text-sm mb-4">{item.description}</p>

                                    {/* Features List */}
                                    <ul className="space-y-2 mb-6">
                                        {item.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 group/feature">
                                                <div className="w-1.5 h-1.5 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full group-hover/feature:scale-150 transition-transform"></div>
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    {/* Download Stats */}
                                    <div className="flex items-center justify-between text-xs text-gray-500 mb-6">
                                        <span>{item.downloads} downloads</span>
                                        <span className="flex items-center gap-1">
                                            <FaClock className="w-3 h-3" />
                                            Last updated: Today
                                        </span>
                                    </div>

                                    {/* Download Button */}
                                    <a
                                        href={item.url}
                                        className={`block w-full py-4 ${item.bgColor} text-white text-center font-semibold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95 relative overflow-hidden group/btn`}
                                    >
                                        <span className="relative z-10">Download for {item.platform}</span>
                                        {/* Button Glow */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700"></div>
                                    </a>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Features Section - Enhanced */}
            <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-pink-50/20">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Our Portal?</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Experience campus life like never before with our feature-rich portal
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, idx) => {
                            const Icon = feature.icon;
                            return (
                                <div
                                    key={idx}
                                    className="bg-white rounded-3xl p-8 border border-gray-200 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 group animate-in fade-in-up"
                                    style={{ animationDelay: `${idx * 100}ms` }}
                                >
                                    <div className="w-16 h-16 mb-6 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative">
                                        <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-2xl opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-300`}></div>
                                        <Icon className="w-8 h-8 text-indigo-600 relative z-10" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                                    <div className="mt-4">
                                        <div className="w-8 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full group-hover:w-12 transition-all duration-300"></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Testimonials Section - Enhanced */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Join thousands of satisfied students and faculty members
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-3xl p-8 border border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300 group animate-in fade-in-up"
                                style={{ animationDelay: `${idx * 150}ms` }}
                            >
                                <div className="flex items-center gap-2 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <FaStar key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <p className="text-gray-600 italic mb-6 leading-relaxed">&ldquo;{testimonial.text}&rdquo;</p>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-bold text-gray-900">{testimonial.name}</div>
                                        <div className="text-sm text-gray-500">{testimonial.role}</div>
                                    </div>
                                    <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full">
                                        {testimonial.platform}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 1. COMPARISON TABLE SECTION */}
            <section className="py-16 px-6 bg-gradient-to-b from-white to-gray-50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Platform Comparison</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Compare features across different versions of our portal
                        </p>
                    </div>

                    <div className="overflow-x-auto rounded-3xl border border-gray-200 bg-white shadow-lg">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gradient-to-r from-indigo-50 to-purple-50">
                                    <th className="text-left p-6 font-bold text-gray-900">Feature</th>
                                    {downloadLinks.map((platform) => (
                                        <th key={platform.platform} className="text-center p-6">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className={`p-3 rounded-xl ${platform.bgColor}`}>
                                                    <platform.icon className="w-6 h-6 text-white" />
                                                </div>
                                                <span className="font-bold text-gray-900">{platform.platform}</span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { feature: "Offline Access", platforms: ["Android", "iOS", "Windows", "macOS"] },
                                    { feature: "Push Notifications", platforms: ["Android", "iOS", "Windows"] },
                                    { feature: "Dark Mode", platforms: ["Android", "iOS", "Windows", "macOS", "Web App"] },
                                    { feature: "Biometric Login", platforms: ["Android", "iOS"] },
                                    { feature: "File Upload", platforms: ["Android", "iOS", "Windows", "macOS", "Web App"] },
                                    { feature: "Real-time Chat", platforms: ["Android", "iOS", "Web App"] }
                                ].map((row, idx) => (
                                    <tr key={idx} className={`border-t border-gray-100 ${idx % 2 === 0 ? 'bg-gray-50/50' : ''}`}>
                                        <td className="p-4 font-medium text-gray-900">{row.feature}</td>
                                        {downloadLinks.map((platform) => (
                                            <td key={platform.platform} className="text-center p-4">
                                                {row.platforms.includes(platform.platform) ? (
                                                    <FaCheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* 2. INSTALLATION STEPS SECTION */}
            <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Easy Installation Guide</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Follow these simple steps to get started
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            {
                                step: "01",
                                title: "Download",
                                description: "Choose your platform and click download",
                                icon: FaDownload,
                                color: "from-blue-500 to-cyan-600"
                            },
                            {
                                step: "02",
                                title: "Install",
                                description: "Run the installer and follow the prompts",
                                icon: FaCogs,
                                color: "from-purple-500 to-pink-600"
                            },
                            {
                                step: "03",
                                title: "Login",
                                description: "Use your university credentials to sign in",
                                icon: FaLock,
                                color: "from-green-500 to-emerald-600"
                            },
                            {
                                step: "04",
                                title: "Explore",
                                description: "Discover all the features and get started",
                                icon: FaRocket,
                                color: "from-orange-500 to-red-600"
                            }
                        ].map((step, idx) => {
                            const Icon = step.icon;
                            return (
                                <div key={idx} className="relative group">
                                    {/* Connection Line (for desktop) */}
                                    {idx < 3 && (
                                        <div className="hidden lg:block absolute top-12 -right-4 w-8 h-0.5 bg-gradient-to-r from-gray-300 to-gray-100 group-hover:from-indigo-300 group-hover:to-purple-300 transition-all"></div>
                                    )}

                                    <div className="bg-white rounded-3xl p-8 border border-gray-200 hover:border-indigo-300 hover:shadow-2xl transition-all duration-300">
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className={`w-12 h-12 bg-gradient-to-r ${step.color} rounded-xl flex items-center justify-center text-white font-bold text-lg`}>
                                                {step.step}
                                            </div>
                                            <div className={`p-3 bg-gradient-to-r ${step.color} rounded-xl`}>
                                                <Icon className="w-6 h-6 text-white" />
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                                        <p className="text-gray-600">{step.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 3. SYSTEM REQUIREMENTS SECTION */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">System Requirements</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Check if your device is compatible
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {[
                            {
                                category: "Mobile Devices",
                                icon: FaMobileAlt,
                                requirements: [
                                    { os: "Android", version: "8.0+", ram: "2GB+", storage: "100MB" },
                                    { os: "iOS", version: "13.0+", ram: "2GB+", storage: "100MB" }
                                ],
                                color: "from-blue-500 to-cyan-600"
                            },
                            {
                                category: "Desktop Computers",
                                icon: FaDesktop,
                                requirements: [
                                    { os: "Windows", version: "10+", ram: "4GB+", storage: "200MB" },
                                    { os: "macOS", version: "10.15+", ram: "4GB+", storage: "200MB" },
                                    { os: "Linux", version: "Ubuntu 20.04+", ram: "4GB+", storage: "200MB" }
                                ],
                                color: "from-purple-500 to-pink-600"
                            },
                            {
                                category: "Web Browser",
                                icon: FaGlobe,
                                requirements: [
                                    { browser: "Chrome", version: "88+", note: "Latest 2 versions" },
                                    { browser: "Firefox", version: "85+", note: "Latest 2 versions" },
                                    { browser: "Safari", version: "14+", note: "Latest 2 versions" },
                                    { browser: "Edge", version: "88+", note: "Latest 2 versions" }
                                ],
                                color: "from-green-500 to-emerald-600"
                            }
                        ].map((category, idx) => {
                            const Icon = category.icon;
                            return (
                                <div key={idx} className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 hover:shadow-xl transition-all">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className={`p-3 bg-gradient-to-r ${category.color} rounded-xl`}>
                                            <Icon className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900">{category.category}</h3>
                                    </div>

                                    <div className="space-y-4">
                                        {category.requirements.map((req, reqIdx) => (
                                            <div key={reqIdx} className="p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 transition-all">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-gray-900">{'os' in req ? req.os : req.browser}</span>
                                                    <span className="text-sm bg-indigo-50 text-indigo-700 px-2 py-1 rounded">
                                                        {req.version}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-600 space-y-1">
                                                    {"ram" in req && req.ram && <div>RAM: {req.ram}</div>}
                                                    {"storage" in req && req.storage && <div>Storage: {req.storage}</div>}
                                                    {"note" in req && req.note && <div className="text-gray-500 italic">{req.note}</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 4. TIMELINE / ROADMAP SECTION */}
            <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/30 to-purple-50/30">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Development Roadmap</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            See what&apos;s coming next in our portal development
                        </p>
                    </div>

                    <div className="relative">
                        {/* Timeline Line */}
                        <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-indigo-200 to-purple-200"></div>

                        <div className="space-y-12">
                            {[
                                {
                                    quarter: "Q1 2024",
                                    status: "completed",
                                    title: "Dark Mode & Performance",
                                    description: "Implemented system-wide dark mode and performance optimizations",
                                    features: ["Dark Mode", "Performance Boost", "Bug Fixes"]
                                },
                                {
                                    quarter: "Q2 2024",
                                    status: "completed",
                                    title: "Collaboration Tools",
                                    description: "Added real-time collaboration features for students",
                                    features: ["Group Chat", "File Sharing", "Live Editing"]
                                },
                                {
                                    quarter: "Q3 2024",
                                    status: "current",
                                    title: "AI Integration",
                                    description: "Implementing AI-powered features for better learning",
                                    features: ["AI Assistant", "Smart Notes", "Predictive Analytics"]
                                },
                                {
                                    quarter: "Q4 2024",
                                    status: "upcoming",
                                    title: "VR Campus Tours",
                                    description: "Immersive virtual reality campus experience",
                                    features: ["VR Tours", "3D Maps", "Virtual Labs"]
                                }
                            ].map((item, idx) => (
                                <div key={idx} className={`relative flex items-center ${idx % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                                    {/* Timeline Node */}
                                    <div className={`absolute left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full border-4 border-white z-10 ${item.status === 'completed' ? 'bg-green-500' :
                                        item.status === 'current' ? 'bg-indigo-500 animate-pulse' :
                                            'bg-gray-300'
                                        }`}></div>

                                    {/* Content Card */}
                                    <div className={`w-5/12 ${idx % 2 === 0 ? 'pr-16' : 'pl-16'}`}>
                                        <div className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    item.status === 'current' ? 'bg-indigo-100 text-indigo-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {item.quarter}
                                                </span>
                                                <span className="text-sm text-gray-500 capitalize">{item.status}</span>
                                            </div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                                            <p className="text-gray-600 mb-4">{item.description}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {item.features.map((feature, fIdx) => (
                                                    <span key={fIdx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded">
                                                        {feature}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. AWARDS & RECOGNITION SECTION */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Awards & Recognition</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Our portal has been recognized for excellence in educational technology
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            {
                                award: "Best EdTech App 2023",
                                issuer: "Digital Learning Awards",
                                icon: FaStar,
                                color: "from-yellow-400 to-orange-500"
                            },
                            {
                                award: "Student Choice Award",
                                issuer: "University Tech Forum",
                                icon: FaUsers,
                                color: "from-blue-400 to-cyan-500"
                            },
                            {
                                award: "Innovation in Education",
                                issuer: "Global EdTech Summit",
                                icon: FaRocket,
                                color: "from-purple-400 to-pink-500"
                            },
                            {
                                award: "Accessibility Excellence",
                                issuer: "Digital Inclusion Awards",
                                icon: FaCheckCircle,
                                color: "from-green-400 to-emerald-500"
                            }
                        ].map((award, idx) => {
                            const Icon = award.icon;
                            return (
                                <div key={idx} className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-6 border border-gray-200 hover:shadow-xl transition-all duration-300 group">
                                    <div className={`w-16 h-16 mb-4 bg-gradient-to-r ${award.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                        <Icon className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 mb-2">{award.award}</h3>
                                    <p className="text-sm text-gray-600">{award.issuer}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 6. PARTNER INTEGRATIONS SECTION */}
            <section className="py-16 px-6 bg-gradient-to-r from-gray-50 to-gray-100">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Partner Integrations</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Seamlessly connect with your favorite educational tools
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {[
                            { name: "Google Drive", color: "from-blue-500 to-blue-600" },
                            { name: "Microsoft Office", color: "from-red-500 to-orange-600" },
                            { name: "Zoom", color: "from-blue-400 to-cyan-500" },
                            { name: "Dropbox", color: "from-blue-600 to-indigo-700" },
                            { name: "Notion", color: "from-gray-800 to-gray-900" },
                            { name: "GitHub", color: "from-gray-700 to-gray-800" },
                            { name: "Slack", color: "from-purple-500 to-pink-600" },
                            { name: "Moodle", color: "from-orange-500 to-orange-600" },
                            { name: "Canvas", color: "from-red-400 to-red-500" },
                            { name: "Turnitin", color: "from-blue-500 to-blue-700" },
                            { name: "Overleaf", color: "from-green-500 to-green-700" },
                            { name: "Zotero", color: "from-gray-600 to-gray-700" }
                        ].map((partner, idx) => (
                            <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-300 group">
                                <div className={`w-12 h-12 mx-auto mb-3 bg-gradient-to-r ${partner.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                    <span className="text-white font-bold text-lg">
                                        {partner.name.charAt(0)}
                                    </span>
                                </div>
                                <div className="text-center">
                                    <div className="font-medium text-gray-900">{partner.name}</div>
                                    <div className="text-xs text-gray-500 mt-1">Integrated</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 7. SUPPORT & RESOURCES SECTION */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Support & Resources</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Get help and learn more about using our portal effectively
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                title: "Documentation",
                                description: "Comprehensive guides and API references",
                                icon: FaBook,
                                count: "150+ Articles",
                                color: "from-blue-500 to-cyan-600"
                            },
                            {
                                title: "Video Tutorials",
                                description: "Step-by-step video guides for all features",
                                icon: FaVideo,
                                count: "80+ Videos",
                                color: "from-purple-500 to-pink-600"
                            },
                            {
                                title: "Community Forum",
                                description: "Connect with other users and share tips",
                                icon: FaUsers,
                                count: "10K+ Members",
                                color: "from-green-500 to-emerald-600"
                            },
                            {
                                title: "Live Support",
                                description: "24/7 chat support with our experts",
                                icon: FaHeadset,
                                count: "< 5min Response",
                                color: "from-orange-500 to-red-600"
                            }
                        ].map((resource, idx) => {
                            const Icon = resource.icon;
                            return (
                                <div key={idx} className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300 group">
                                    <div className={`w-14 h-14 mb-4 bg-gradient-to-r ${resource.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                        <Icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{resource.title}</h3>
                                    <p className="text-gray-600 mb-4">{resource.description}</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-900">{resource.count}</span>
                                        <button className="text-indigo-600 hover:text-indigo-700 font-medium text-sm">
                                            Explore →
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 8. PRICING (FOR DIFFERENT USER TYPES) SECTION */}
            <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Who Can Use It?</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Our portal is free for all university community members
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                type: "Students",
                                icon: FaGraduationCap,
                                features: [
                                    "Course materials access",
                                    "Assignment submissions",
                                    "Grade tracking",
                                    "Campus events",
                                    "Student forums"
                                ],
                                color: "from-blue-500 to-cyan-600"
                            },
                            {
                                type: "Faculty",
                                icon: FaUsers,
                                features: [
                                    "Course management",
                                    "Grade book access",
                                    "Student analytics",
                                    "Research tools",
                                    "Department collaboration"
                                ],
                                color: "from-purple-500 to-pink-600"
                            },
                            {
                                type: "Staff & Alumni",
                                icon: FaStar,
                                features: [
                                    "Campus directory",
                                    "Event management",
                                    "Resource booking",
                                    "Alumni network",
                                    "Career services"
                                ],
                                color: "from-green-500 to-emerald-600"
                            }
                        ].map((userType, idx) => {
                            const Icon = userType.icon;
                            return (
                                <div key={idx} className="bg-white rounded-3xl p-8 border border-gray-200 hover:shadow-2xl transition-all duration-300">
                                    <div className="text-center mb-8">
                                        <div className={`w-20 h-20 mx-auto mb-4 bg-gradient-to-r ${userType.color} rounded-3xl flex items-center justify-center`}>
                                            <Icon className="w-10 h-10 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{userType.type}</h3>
                                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full">
                                            <FaCheckCircle className="w-4 h-4" />
                                            <span className="font-medium">Free Access</span>
                                        </div>
                                    </div>

                                    <ul className="space-y-3 mb-8">
                                        {userType.features.map((feature, fIdx) => (
                                            <li key={fIdx} className="flex items-center gap-3">
                                                <FaCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                                                <span className="text-gray-700">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <button className={`w-full py-3 bg-gradient-to-r ${userType.color} text-white rounded-xl font-bold hover:shadow-lg transition-all hover:scale-105`}>
                                        Get Started
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 10. NEWSLETTER SIGNUP SECTION */}
            <section className="py-16 px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 md:p-12 text-white text-center">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Stay Updated</h2>
                        <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
                            Get notified about new features, updates, and campus announcements
                        </p>

                        <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 px-6 py-3 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                                required
                            />
                            <button
                                type="submit"
                                className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-gray-100 transition-all hover:scale-105"
                            >
                                Subscribe
                            </button>
                        </form>

                        <p className="text-sm text-indigo-200/80 mt-4">
                            No spam ever. Unsubscribe at any time.
                        </p>
                    </div>
                </div>
            </section>

            {/* 9. SECURITY & PRIVACY SECTION */}
            <section className="py-16 px-6 bg-gradient-to-b from-gray-900 to-gray-800 text-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold mb-4">Security & Privacy First</h2>
                        <p className="text-lg text-gray-300 max-w-2xl mx-auto">
                            Your data is protected with enterprise-grade security measures
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                title: "End-to-End Encryption",
                                description: "All data encrypted in transit and at rest",
                                icon: FaLock
                            },
                            {
                                title: "GDPR Compliant",
                                description: "Full compliance with data protection regulations",
                                icon: FaShieldAlt
                            },
                            {
                                title: "Regular Audits",
                                description: "Third-party security audits every quarter",
                                icon: FaChartLine
                            },
                            {
                                title: "Zero Data Sharing",
                                description: "We never sell or share your personal data",
                                icon: FaCloud
                            }
                        ].map((security, idx) => {
                            const Icon = security.icon;
                            return (
                                <div key={idx} className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-indigo-500 transition-all duration-300">
                                    <Icon className="w-10 h-10 text-indigo-400 mb-4" />
                                    <h3 className="text-xl font-bold mb-2">{security.title}</h3>
                                    <p className="text-gray-400">{security.description}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-12 p-8 bg-gray-800/30 rounded-2xl border border-gray-700">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <h3 className="text-2xl font-bold mb-2">Privacy Policy & Terms</h3>
                                <p className="text-gray-400">Read our complete privacy policy and terms of service</p>
                            </div>
                            <div className="flex gap-4">
                                <button className="px-6 py-3 bg-white text-gray-900 rounded-lg font-bold hover:bg-gray-100 transition-all">
                                    Privacy Policy
                                </button>
                                <button className="px-6 py-3 bg-transparent border border-gray-600 text-white rounded-lg font-bold hover:bg-gray-700 transition-all">
                                    Terms of Service
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section - Enhanced */}
            <section className="py-20 px-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[size:40px_40px]"></div>

                <div className="max-w-4xl mx-auto text-center text-white relative z-10">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Transform Your Campus Experience?</h2>
                    <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
                        Download now and join thousands of students using our portal every day
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <button className="px-8 py-4 bg-white text-indigo-600 rounded-xl font-bold hover:bg-gray-100 transition-all hover:scale-105 active:scale-95 shadow-2xl">
                            Get Started Now
                        </button>
                        <button className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all hover:scale-105 active:scale-95">
                            Watch Demo Video
                        </button>
                    </div>
                    <p className="text-indigo-200/80 mt-8 text-sm">
                        Available on all major platforms • Free forever for students
                    </p>
                </div>
            </section>
        </div>
    );
}
