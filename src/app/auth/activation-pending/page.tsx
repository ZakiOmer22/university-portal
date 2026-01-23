"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { 
    FileText, 
    Mail, 
    Phone, 
    Clock, 
    Upload, 
    CheckCircle, 
    AlertCircle, 
    HelpCircle,
    UserCheck,
    Shield,
    Loader2,
    Download,
    X,
    ChevronRight,
    BookOpen,
    MessageSquare,
    RefreshCw,
    ExternalLink,
    BarChart,
    Users,
    FileCheck,
    Calendar,
    Star
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

// Define tabs with icons and colors
const tabs = [
    { id: "instructions", label: "Instructions", icon: HelpCircle, color: "blue" },
    { id: "read-more", label: "Read More", icon: BookOpen, color: "indigo" },
    { id: "admin-response", label: "Admin Response", icon: Shield, color: "green" },
    { id: "account-status", label: "Account Status", icon: BarChart, color: "orange" },
    { id: "upload-documents", label: "Upload Documents", icon: Upload, color: "purple" },
    { id: "contact-support", label: "Contact Support", icon: MessageSquare, color: "red" },
    { id: "faq", label: "FAQ", icon: HelpCircle, color: "cyan" },
] as const;

type TabId = typeof tabs[number]["id"];

interface UploadedFile {
    id: string;
    name: string;
    size: string;
    status: 'uploaded' | 'pending' | 'rejected';
    uploadedAt: string;
}

interface FAQItem {
    question: string;
    answer: string;
}

export default function ActivationPending() {
    const [activeTab, setActiveTab] = useState<TabId>("instructions");
    const [loadingTab, setLoadingTab] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [estimatedTime, setEstimatedTime] = useState<string>("");
    const [refreshCount, setRefreshCount] = useState(0);
    const [faqOpen, setFaqOpen] = useState<number | null>(null);

    // Mock data
    const registeredAt = new Date().toISOString();
    const adminResponse = "Your documents are under review. Our administration team is currently verifying your submitted information. Please expect a response within 24-48 hours during business days.";
    const accountStatus = "Pending Activation — Awaiting admin approval";
    
    const faqItems: FAQItem[] = [
        {
            question: "How long does activation usually take?",
            answer: "Typically 1-2 business days, but can take up to 48 hours during peak periods."
        },
        {
            question: "Can I speed up the activation process?",
            answer: "Ensure all required documents are uploaded correctly and completely. Incomplete submissions cause delays."
        },
        {
            question: "What happens if my documents are rejected?",
            answer: "You'll receive an email with specific reasons and instructions for resubmission."
        },
        {
            question: "Can I access any features while waiting?",
            answer: "Limited features like browsing course catalogs may be available, but full access requires activation."
        }
    ];

    // Calculate estimated completion time
    const calculateEstimatedTime = useCallback(() => {
        const now = new Date();
        const target = new Date(now);
        target.setHours(now.getHours() + 12); // Mock: 12 hours from now
        
        return target.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }, []);

    // Initialize component
    useEffect(() => {
        // Simulate initial data loading
        setTimeout(() => {
            setPageLoading(false);
            setEstimatedTime(calculateEstimatedTime());
            
            // Mock uploaded files
            setUploadedFiles([
                { id: '1', name: 'student_id.pdf', size: '2.4 MB', status: 'uploaded', uploadedAt: '2 hours ago' },
                { id: '2', name: 'admission_letter.jpg', size: '1.8 MB', status: 'pending', uploadedAt: '1 hour ago' },
                { id: '3', name: 'passport_photo.png', size: '0.8 MB', status: 'uploaded', uploadedAt: '30 minutes ago' },
            ]);
        }, 1500);
    }, [calculateEstimatedTime]);

    const handleTabChange = useCallback(async (tabId: TabId) => {
        if (tabId === activeTab) return;
        
        setLoadingTab(true);
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        setActiveTab(tabId);
        setLoadingTab(false);
    }, [activeTab]);

    const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files?.length) return;

        setUploading(true);
        
        // Simulate upload process
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const newFiles: UploadedFile[] = Array.from(files).map(file => ({
            id: Date.now().toString(),
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            status: 'pending',
            uploadedAt: 'Just now'
        }));

        setUploadedFiles(prev => [...newFiles, ...prev]);
        setUploading(false);
        
        toast.success(`${files.length} file(s) uploaded successfully!`, {
            duration: 4000,
            position: 'top-right',
        });
    }, []);

    const handleRemoveFile = useCallback((id: string) => {
        setUploadedFiles(prev => prev.filter(file => file.id !== id));
        toast.info('File removed');
    }, []);

    const handleRefreshStatus = useCallback(async () => {
        setRefreshCount(prev => prev + 1);
        
        // Simulate status check
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        toast.success('Status updated', {
            duration: 2000,
            position: 'top-right',
        });
    }, []);

    const handleDownloadTemplate = useCallback(() => {
        toast.info('Downloading template...', {
            duration: 2000,
            position: 'top-right',
        });
        // In real app, trigger file download
    }, []);

    // Status indicators
    const statusSteps = [
        { label: 'Registration', status: 'completed', icon: CheckCircle },
        { label: 'Document Upload', status: 'in-progress', icon: Upload },
        { label: 'Verification', status: 'pending', icon: Shield },
        { label: 'Activation', status: 'pending', icon: UserCheck },
    ];

    // Loading skeleton
    if (pageLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 pt-20 pb-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="h-8 bg-blue-500/50 rounded-lg w-1/3 mb-4 animate-pulse"></div>
                        <div className="h-4 bg-blue-500/50 rounded-lg w-1/4 mb-8 animate-pulse"></div>
                        <div className="h-48 bg-blue-500/50 rounded-2xl animate-pulse"></div>
                    </div>
                </div>

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24">
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Tabs skeleton */}
                        <div className="lg:w-64 space-y-3">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-16 bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm animate-pulse"></div>
                            ))}
                        </div>
                        
                        {/* Content skeleton */}
                        <div className="flex-1">
                            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8">
                                <div className="h-8 bg-gray-200/50 rounded-lg w-2/3 mb-4 animate-pulse"></div>
                                <div className="h-4 bg-gray-200/50 rounded-lg w-1/3 mb-8 animate-pulse"></div>
                                <div className="space-y-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="h-4 bg-gray-200/50 rounded-lg w-full animate-pulse"></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
            {/* Header Section */}
            <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 pt-20 pb-32 overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                    <div className="absolute top-0 left-0 w-full h-full">
                        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
                    </div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8"
                    >
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                                    <Clock className="text-white" size={24} />
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold text-white">
                                    Account Activation Pending
                                </h1>
                            </div>
                            <p className="text-blue-100 text-lg">
                                Your account is being reviewed by our administration team
                            </p>
                        </div>

                        <button
                            onClick={handleRefreshStatus}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
                        >
                            <RefreshCw size={18} className={refreshCount > 0 ? 'animate-spin' : ''} />
                            <span>Refresh Status</span>
                            {refreshCount > 0 && (
                                <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
                                    {refreshCount}
                                </span>
                            )}
                        </button>
                    </motion.div>

                    {/* Status Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-500/20 rounded-xl">
                                    <AlertCircle size={22} className="text-orange-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Status</p>
                                    <p className="text-white font-semibold">Under Review</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-500/20 rounded-xl">
                                    <Calendar size={22} className="text-blue-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Registered On</p>
                                    <p className="text-white font-semibold">
                                        {new Date(registeredAt).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-500/20 rounded-xl">
                                    <Clock size={22} className="text-green-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Est. Completion</p>
                                    <p className="text-white font-semibold">{estimatedTime}</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-500/20 rounded-xl">
                                    <FileCheck size={22} className="text-purple-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Documents</p>
                                    <p className="text-white font-semibold">
                                        {uploadedFiles.length} Uploaded
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 pb-16">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Vertical Tabs */}
                    <nav className="lg:w-64">
                        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-4 sticky top-24">
                            <p className="text-sm text-gray-500 mb-4 px-2">Navigation</p>
                            <div className="space-y-2">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const isActive = activeTab === tab.id;
                                    
                                    return (
                                        <motion.button
                                            key={tab.id}
                                            whileHover={{ x: 4 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleTabChange(tab.id)}
                                            className={`w-full flex items-center gap-3 p-3 text-left rounded-xl transition-all duration-300 ${
                                                isActive
                                                    ? `bg-${tab.color}-50 border-l-4 border-${tab.color}-500`
                                                    : 'hover:bg-gray-50'
                                            }`}
                                            disabled={loadingTab}
                                        >
                                            <div className={`p-2 rounded-lg ${
                                                isActive 
                                                    ? `bg-${tab.color}-100 text-${tab.color}-600`
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}>
                                                <Icon size={18} />
                                            </div>
                                            <span className={`font-medium flex-1 ${
                                                isActive ? `text-${tab.color}-700` : 'text-gray-700'
                                            }`}>
                                                {tab.label}
                                            </span>
                                            {isActive && (
                                                <ChevronRight size={16} className={`text-${tab.color}-500`} />
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </div>
                    </nav>

                    {/* Content Area */}
                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden"
                            >
                                {loadingTab ? (
                                    <div className="flex items-center justify-center h-64">
                                        <Loader2 size={32} className="text-indigo-600 animate-spin" />
                                    </div>
                                ) : (
                                    <div className="p-6 md:p-8">
                                        {/* Instructions Tab */}
                                        {activeTab === "instructions" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2.5 bg-blue-100 rounded-xl">
                                                            <HelpCircle size={24} className="text-blue-600" />
                                                        </div>
                                                        <h2 className="text-2xl font-bold text-gray-900">
                                                            Activation Instructions
                                                        </h2>
                                                    </div>
                                                    <button
                                                        onClick={handleDownloadTemplate}
                                                        className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Download size={16} />
                                                        Download Guide
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                    {[
                                                        {
                                                            step: 1,
                                                            title: "Check Your Email",
                                                            description: "Look for activation link in inbox and spam folder",
                                                            color: "blue"
                                                        },
                                                        {
                                                            step: 2,
                                                            title: "Upload Documents",
                                                            description: "Submit required verification documents",
                                                            color: "purple"
                                                        },
                                                        {
                                                            step: 3,
                                                            title: "Wait for Review",
                                                            description: "Administration team will review within 24-48h",
                                                            color: "green"
                                                        }
                                                    ].map((item) => (
                                                        <div
                                                            key={item.step}
                                                            className={`bg-gradient-to-br from-${item.color}-50 to-white p-6 rounded-2xl border border-${item.color}-200`}
                                                        >
                                                            <div className={`w-12 h-12 bg-${item.color}-100 rounded-xl flex items-center justify-center mb-4`}>
                                                                <span className={`text-${item.color}-600 font-bold text-xl`}>
                                                                    {item.step}
                                                                </span>
                                                            </div>
                                                            <h3 className="font-semibold text-gray-900 mb-2">
                                                                {item.title}
                                                            </h3>
                                                            <p className="text-gray-600 text-sm">
                                                                {item.description}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                                                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                                        <Star size={18} className="text-blue-500" />
                                                        Pro Tip
                                                    </h4>
                                                    <p className="text-gray-700">
                                                        Complete your document upload early to avoid delays. 
                                                        Ensure all files are clear, legible, and in supported formats.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Read More Tab */}
                                        {activeTab === "read-more" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-indigo-100 rounded-xl">
                                                        <BookOpen size={24} className="text-indigo-600" />
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        About Activation Process
                                                    </h2>
                                                </div>

                                                <div className="prose prose-indigo max-w-none">
                                                    <p className="text-gray-700 leading-relaxed">
                                                        The activation process is designed to ensure the security and integrity 
                                                        of our university platform. This multi-step verification protects both 
                                                        students and the institution from unauthorized access.
                                                    </p>

                                                    <div className="mt-6 p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200">
                                                        <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                                            <Shield size={18} className="text-gray-600" />
                                                            Security Features
                                                        </h4>
                                                        <ul className="space-y-3">
                                                            {[
                                                                "End-to-end encryption for all documents",
                                                                "Two-factor authentication upon activation",
                                                                "Regular security audits and updates",
                                                                "GDPR compliant data handling"
                                                            ].map((feature, index) => (
                                                                <li key={index} className="flex items-center gap-3">
                                                                    <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                                                                    <span className="text-gray-700">{feature}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Admin Response Tab */}
                                        {activeTab === "admin-response" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-green-100 rounded-xl">
                                                        <Shield size={24} className="text-green-600" />
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Admin Response
                                                    </h2>
                                                </div>

                                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                                                    <div className="flex items-start gap-4">
                                                        <div className="p-3 bg-green-100 rounded-xl flex-shrink-0">
                                                            <Users size={24} className="text-green-600" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-3">
                                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                                                <span className="text-sm font-medium text-green-700">
                                                                    Review in Progress
                                                                </span>
                                                            </div>
                                                            <p className="text-green-800 leading-relaxed">
                                                                {adminResponse}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between text-sm text-gray-600">
                                                    <div className="flex items-center gap-2">
                                                        <Clock size={14} />
                                                        <span>
                                                            Last updated: Today at {new Date().toLocaleTimeString([], { 
                                                                hour: '2-digit', 
                                                                minute: '2-digit' 
                                                            })}
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={handleRefreshStatus}
                                                        className="text-indigo-600 hover:text-indigo-700 hover:underline"
                                                    >
                                                        Check for updates
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Account Status Tab */}
                                        {activeTab === "account-status" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-orange-100 rounded-xl">
                                                        <BarChart size={24} className="text-orange-600" />
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Account Status Dashboard
                                                    </h2>
                                                </div>

                                                {/* Progress Steps */}
                                                <div className="space-y-6">
                                                    {statusSteps.map((step, index) => (
                                                        <div key={step.label} className="flex items-center gap-4">
                                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                                                step.status === 'completed' 
                                                                    ? 'bg-green-100 text-green-600'
                                                                    : step.status === 'in-progress'
                                                                    ? 'bg-blue-100 text-blue-600 animate-pulse'
                                                                    : 'bg-gray-100 text-gray-400'
                                                            }`}>
                                                                {step.status === 'completed' ? (
                                                                    <CheckCircle size={20} />
                                                                ) : (
                                                                    <step.icon size={20} />
                                                                )}
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className={`font-medium ${
                                                                        step.status === 'completed' 
                                                                            ? 'text-green-700'
                                                                            : step.status === 'in-progress'
                                                                            ? 'text-blue-700'
                                                                            : 'text-gray-500'
                                                                    }`}>
                                                                        {step.label}
                                                                    </span>
                                                                    <span className="text-sm text-gray-500">
                                                                        {step.status === 'completed' ? 'Completed' :
                                                                         step.status === 'in-progress' ? 'In Progress' :
                                                                         'Pending'}
                                                                    </span>
                                                                </div>
                                                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                                    <div 
                                                                        className={`h-full ${
                                                                            step.status === 'completed' 
                                                                                ? 'bg-green-500 w-full'
                                                                                : step.status === 'in-progress'
                                                                                ? 'bg-blue-500 w-1/2'
                                                                                : 'bg-gray-300 w-0'
                                                                        }`}
                                                                    ></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Status Summary */}
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                                        <p className="text-sm text-gray-600 mb-1">Current Status</p>
                                                        <p className="font-semibold text-gray-900">{accountStatus}</p>
                                                    </div>
                                                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                                                        <p className="text-sm text-blue-600 mb-1">Estimated Completion</p>
                                                        <p className="font-semibold text-blue-900">{estimatedTime}</p>
                                                    </div>
                                                    <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                                                        <p className="text-sm text-green-600 mb-1">Documents Status</p>
                                                        <p className="font-semibold text-green-900">
                                                            {uploadedFiles.filter(f => f.status === 'uploaded').length} of {uploadedFiles.length} Verified
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Upload Documents Tab */}
                                        {activeTab === "upload-documents" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2.5 bg-purple-100 rounded-xl">
                                                            <Upload size={24} className="text-purple-600" />
                                                        </div>
                                                        <h2 className="text-2xl font-bold text-gray-900">
                                                            Upload Documents
                                                        </h2>
                                                    </div>
                                                    <button
                                                        onClick={handleDownloadTemplate}
                                                        className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                                                    >
                                                        <Download size={16} />
                                                        Download Requirements
                                                    </button>
                                                </div>

                                                {/* Upload Area */}
                                                <div className="border-3 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-purple-400 transition-colors bg-gradient-to-b from-gray-50 to-white">
                                                    <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        {uploading ? (
                                                            <Loader2 size={28} className="text-purple-600 animate-spin" />
                                                        ) : (
                                                            <Upload size={28} className="text-purple-600" />
                                                        )}
                                                    </div>
                                                    <h4 className="font-semibold text-gray-900 mb-2">
                                                        {uploading ? 'Uploading...' : 'Drag & Drop Files'}
                                                    </h4>
                                                    <p className="text-gray-600 text-sm mb-6">
                                                        Supported formats: PDF, JPG, PNG, DOCX<br />
                                                        Maximum file size: 10MB each
                                                    </p>
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                                        onChange={handleFileUpload}
                                                        className="hidden"
                                                        id="document-upload"
                                                        disabled={uploading}
                                                    />
                                                    <label
                                                        htmlFor="document-upload"
                                                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {uploading ? (
                                                            <>
                                                                <Loader2 size={18} className="animate-spin" />
                                                                Uploading...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Upload size={18} />
                                                                Choose Files
                                                            </>
                                                        )}
                                                    </label>
                                                </div>

                                                {/* Uploaded Files List */}
                                                {uploadedFiles.length > 0 && (
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900 mb-4">
                                                            Uploaded Documents ({uploadedFiles.length})
                                                        </h4>
                                                        <div className="space-y-3">
                                                            {uploadedFiles.map((file) => (
                                                                <div
                                                                    key={file.id}
                                                                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`p-2 rounded-lg ${
                                                                            file.status === 'uploaded' 
                                                                                ? 'bg-green-100 text-green-600'
                                                                                : file.status === 'pending'
                                                                                ? 'bg-yellow-100 text-yellow-600'
                                                                                : 'bg-red-100 text-red-600'
                                                                        }`}>
                                                                            <FileText size={18} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-medium text-gray-900">
                                                                                {file.name}
                                                                            </p>
                                                                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                                                                <span>{file.size}</span>
                                                                                <span>•</span>
                                                                                <span>{file.uploadedAt}</span>
                                                                                <span>•</span>
                                                                                <span className={`font-medium ${
                                                                                    file.status === 'uploaded' 
                                                                                        ? 'text-green-600'
                                                                                        : file.status === 'pending'
                                                                                        ? 'text-yellow-600'
                                                                                        : 'text-red-600'
                                                                                }`}>
                                                                                    {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleRemoveFile(file.id)}
                                                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                                    >
                                                                        <X size={18} />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Contact Support Tab */}
                                        {activeTab === "contact-support" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-red-100 rounded-xl">
                                                        <MessageSquare size={24} className="text-red-600" />
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Contact Support
                                                    </h2>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-2xl border border-blue-200">
                                                        <div className="flex items-center gap-3 mb-4">
                                                            <Mail size={20} className="text-blue-600" />
                                                            <h4 className="font-semibold text-gray-900">Email Support</h4>
                                                        </div>
                                                        <a
                                                            href="mailto:support@uoh.edu.so"
                                                            className="text-blue-600 hover:text-blue-700 font-medium block mb-2 hover:underline"
                                                        >
                                                            support@uoh.edu.so
                                                        </a>
                                                        <p className="text-gray-600 text-sm">
                                                            24/7 support with average response time of 2 hours
                                                        </p>
                                                    </div>

                                                    <div className="bg-gradient-to-br from-green-50 to-white p-6 rounded-2xl border border-green-200">
                                                        <div className="flex items-center gap-3 mb-4">
                                                            <Phone size={20} className="text-green-600" />
                                                            <h4 className="font-semibold text-gray-900">Phone Support</h4>
                                                        </div>
                                                        <a
                                                            href="tel:+252631234567"
                                                            className="text-green-600 hover:text-green-700 font-medium block mb-2 hover:underline"
                                                        >
                                                            +252 63 123 4567
                                                        </a>
                                                        <p className="text-gray-600 text-sm">
                                                            Available Sunday-Thursday, 9:00 AM - 5:00 PM
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200">
                                                    <h4 className="font-semibold text-gray-900 mb-4">
                                                        Live Chat Support
                                                    </h4>
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-gray-600 mb-2">
                                                                Get instant help from our support agents
                                                            </p>
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                                <span className="text-green-600 font-medium">
                                                                    Available Now
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <button className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300">
                                                            Start Chat
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* FAQ Tab */}
                                        {activeTab === "faq" && (
                                            <div className="space-y-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-cyan-100 rounded-xl">
                                                        <HelpCircle size={24} className="text-cyan-600" />
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Frequently Asked Questions
                                                    </h2>
                                                </div>

                                                <div className="space-y-4">
                                                    {faqItems.map((item, index) => (
                                                        <div
                                                            key={index}
                                                            className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors"
                                                        >
                                                            <button
                                                                onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                                                                className="w-full flex items-center justify-between p-5 text-left"
                                                            >
                                                                <span className="font-semibold text-gray-900">
                                                                    {item.question}
                                                                </span>
                                                                <ChevronRight 
                                                                    size={20} 
                                                                    className={`text-gray-400 transition-transform duration-300 ${
                                                                        faqOpen === index ? 'rotate-90' : ''
                                                                    }`}
                                                                />
                                                            </button>
                                                            <AnimatePresence>
                                                                {faqOpen === index && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: 'auto', opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        transition={{ duration: 0.3 }}
                                                                        className="overflow-hidden"
                                                                    >
                                                                        <div className="p-5 pt-0">
                                                                            <p className="text-gray-700 leading-relaxed">
                                                                                {item.answer}
                                                                            </p>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {/* Bottom CTA */}
                        <div className="mt-6 p-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl shadow-xl">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="text-white">
                                    <h3 className="text-xl font-bold mb-2">
                                        Need Immediate Help?
                                    </h3>
                                    <p className="text-blue-100">
                                        Our support team is ready to assist you
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <a
                                        href="mailto:support@uoh.edu.so"
                                        className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors"
                                    >
                                        Email Support
                                    </a>
                                    <button className="px-6 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
                                        Live Chat
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}