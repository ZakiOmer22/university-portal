"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
    AlertTriangle, 
    Shield, 
    Clock, 
    Mail, 
    Phone, 
    FileText, 
    ExternalLink,
    RefreshCw,
    HelpCircle,
    UserX,
    Lock,
    MessageSquare,
    ChevronRight,
    Calendar,
    XCircle,
    CheckCircle,
    AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface BanReason {
    id: string;
    title: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    date: string;
}

interface AppealStep {
    step: number;
    title: string;
    description: string;
    status: 'pending' | 'in-progress' | 'completed';
    estimatedTime?: string;
}

export default function AccountBannedPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'appeal' | 'contact'>('overview');
    const [appealSubmitted, setAppealSubmitted] = useState(false);
    const [banDetails, setBanDetails] = useState({
        banDate: new Date().toISOString(),
        expectedResolution: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        adminContact: "admin@university.edu",
        banId: "BAN-" + Math.random().toString(36).substr(2, 9).toUpperCase()
    });

    const banReasons: BanReason[] = [
        {
            id: "1",
            title: "Multiple Policy Violations",
            description: "Repeated violations of university code of conduct and platform terms of service.",
            severity: 'high',
            date: "2024-01-15"
        },
        {
            id: "2",
            title: "Suspicious Activity Detected",
            description: "Unusual login patterns and multiple failed access attempts from different locations.",
            severity: 'medium',
            date: "2024-01-14"
        },
        {
            id: "3",
            title: "Content Policy Violation",
            description: "Posting inappropriate content in university forums and discussion boards.",
            severity: 'medium',
            date: "2024-01-12"
        }
    ];

    const appealSteps: AppealStep[] = [
        {
            step: 1,
            title: "Review Ban Details",
            description: "Understand the reasons for your account suspension",
            status: 'completed'
        },
        {
            step: 2,
            title: "Submit Appeal Form",
            description: "Provide detailed explanation and supporting documents",
            status: appealSubmitted ? 'completed' : 'in-progress',
            estimatedTime: "15 minutes"
        },
        {
            step: 3,
            title: "Appeal Review",
            description: "Administration committee reviews your appeal",
            status: 'pending',
            estimatedTime: "3-5 business days"
        },
        {
            step: 4,
            title: "Decision & Resolution",
            description: "Receive final decision on your appeal",
            status: 'pending',
            estimatedTime: "1-2 business days"
        }
    ];

    useEffect(() => {
        // Simulate loading
        setTimeout(() => {
            setIsLoading(false);
        }, 1500);
    }, []);

    const handleLogout = useCallback(() => {
        localStorage.removeItem("user");
        toast.success("Logged out successfully");
        setTimeout(() => {
            router.push("/auth/login");
        }, 1000);
    }, [router]);

    const handleSubmitAppeal = useCallback(() => {
        setIsLoading(true);
        // Simulate appeal submission
        setTimeout(() => {
            setAppealSubmitted(true);
            setIsLoading(false);
            toast.success("Appeal submitted successfully!", {
                description: "Our team will review your appeal within 3-5 business days."
            });
        }, 2000);
    }, []);

    const getSeverityColor = (severity: BanReason['severity']) => {
        switch (severity) {
            case 'high': return 'text-red-600 bg-red-50 border-red-200';
            case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
            case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        }
    };

    const getSeverityIcon = (severity: BanReason['severity']) => {
        switch (severity) {
            case 'high': return <XCircle className="w-5 h-5" />;
            case 'medium': return <AlertCircle className="w-5 h-5" />;
            case 'low': return <AlertTriangle className="w-5 h-5" />;
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-red-50">
                <div className="bg-gradient-to-r from-red-600 to-orange-600 pt-20 pb-32">
                    <div className="max-w-6xl mx-auto px-6">
                        <div className="h-10 bg-red-500/50 rounded-lg w-1/3 mb-4 animate-pulse"></div>
                        <div className="h-6 bg-red-500/50 rounded-lg w-1/4 mb-8 animate-pulse"></div>
                        <div className="h-48 bg-red-500/50 rounded-2xl animate-pulse"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-red-50">
            {/* Header Section */}
            <div className="relative bg-gradient-to-r from-red-600 via-orange-600 to-red-700 pt-20 pb-32 overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <div className="absolute top-0 left-0 w-full h-full">
                        <div className="absolute top-20 left-10 w-72 h-72 bg-red-500/30 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-500/30 rounded-full blur-3xl"></div>
                    </div>
                </div>

                <div className="relative max-w-6xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8"
                    >
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                                    <Shield className="text-white" size={28} />
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold text-white">
                                    Account Suspended
                                </h1>
                            </div>
                            <p className="text-red-100 text-lg">
                                Your account has been temporarily suspended due to policy violations
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-xl transition-all duration-300"
                            >
                                Logout
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="p-2.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-xl transition-all duration-300"
                            >
                                <RefreshCw size={20} />
                            </button>
                        </div>
                    </motion.div>

                    {/* Status Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-500/20 rounded-xl">
                                    <AlertTriangle size={22} className="text-red-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Status</p>
                                    <p className="text-white font-semibold">Suspended</p>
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
                                <div className="p-3 bg-orange-500/20 rounded-xl">
                                    <Calendar size={22} className="text-orange-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Suspended On</p>
                                    <p className="text-white font-semibold">
                                        {new Date(banDetails.banDate).toLocaleDateString('en-US', {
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
                                <div className="p-3 bg-yellow-500/20 rounded-xl">
                                    <Clock size={22} className="text-yellow-300" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm">Ban ID</p>
                                    <p className="text-white font-semibold">{banDetails.banId}</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 -mt-20 pb-16">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Side Navigation */}
                    <nav className="lg:w-64">
                        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 sticky top-24">
                            <p className="text-sm text-gray-500 mb-4 px-2">Navigation</p>
                            <div className="space-y-2">
                                {[
                                    { id: 'overview', label: 'Overview', icon: Shield },
                                    { id: 'details', label: 'Ban Details', icon: FileText },
                                    { id: 'appeal', label: 'Appeal Process', icon: HelpCircle },
                                    { id: 'contact', label: 'Contact Support', icon: MessageSquare },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    
                                    return (
                                        <motion.button
                                            key={item.id}
                                            whileHover={{ x: 4 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => setActiveTab(item.id as never)}
                                            className={`w-full flex items-center gap-3 p-3 text-left rounded-xl transition-all duration-300 ${
                                                isActive
                                                    ? 'bg-red-50 border-l-4 border-red-500'
                                                    : 'hover:bg-gray-50'
                                            }`}
                                        >
                                            <div className={`p-2 rounded-lg ${
                                                isActive 
                                                    ? 'bg-red-100 text-red-600'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}>
                                                <Icon size={18} />
                                            </div>
                                            <span className={`font-medium flex-1 ${
                                                isActive ? 'text-red-700' : 'text-gray-700'
                                            }`}>
                                                {item.label}
                                            </span>
                                            {isActive && (
                                                <ChevronRight size={16} className="text-red-500" />
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Quick Actions */}
                            <div className="mt-8 pt-6 border-t border-gray-200">
                                <p className="text-sm text-gray-500 mb-3 px-2">Quick Actions</p>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 p-3 text-left text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    <div className="p-2 bg-gray-100 rounded-lg">
                                        <UserX size={18} className="text-gray-500" />
                                    </div>
                                    <span className="font-medium">Logout</span>
                                </button>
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
                                className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden"
                            >
                                <div className="p-6 md:p-8">
                                    {/* Overview Tab */}
                                    {activeTab === 'overview' && (
                                        <div className="space-y-8">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-red-100 rounded-xl">
                                                    <Shield size={24} className="text-red-600" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Account Suspension Overview
                                                    </h2>
                                                    <p className="text-gray-600">
                                                        Important information about your account status
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Alert Banner */}
                                            <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-r-lg p-6">
                                                <div className="flex items-start gap-4">
                                                    <AlertTriangle className="text-red-500 flex-shrink-0 mt-1" size={24} />
                                                    <div>
                                                        <h3 className="font-semibold text-red-900 text-lg mb-2">
                                                            Account Suspension Notice
                                                        </h3>
                                                        <p className="text-red-800">
                                                            Your account has been temporarily suspended due to multiple violations 
                                                            of the University Code of Conduct and Platform Terms of Service. 
                                                            During this suspension, you will not be able to access any university 
                                                            portal features.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Key Information */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                                                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                                        <Lock size={18} className="text-gray-600" />
                                                        Current Restrictions
                                                    </h4>
                                                    <ul className="space-y-2 text-gray-700">
                                                        <li className="flex items-center gap-2">
                                                            <XCircle size={16} className="text-red-500" />
                                                            <span>No login access</span>
                                                        </li>
                                                        <li className="flex items-center gap-2">
                                                            <XCircle size={16} className="text-red-500" />
                                                            <span>Course materials unavailable</span>
                                                        </li>
                                                        <li className="flex items-center gap-2">
                                                            <XCircle size={16} className="text-red-500" />
                                                            <span>Cannot submit assignments</span>
                                                        </li>
                                                        <li className="flex items-center gap-2">
                                                            <XCircle size={16} className="text-red-500" />
                                                            <span>Communication features disabled</span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                                                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                                        <Clock size={18} className="text-blue-600" />
                                                        Next Steps
                                                    </h4>
                                                    <ul className="space-y-2 text-gray-700">
                                                        <li className="flex items-center gap-2">
                                                            <CheckCircle size={16} className="text-green-500" />
                                                            <span>Review ban reasons in Details tab</span>
                                                        </li>
                                                        <li className="flex items-center gap-2">
                                                            <CheckCircle size={16} className="text-green-500" />
                                                            <span>Submit appeal if you believe this is an error</span>
                                                        </li>
                                                        <li className="flex items-center gap-2">
                                                            <CheckCircle size={16} className="text-green-500" />
                                                            <span>Contact support for clarification</span>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>

                                            {/* Quick Actions */}
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <button
                                                    onClick={() => setActiveTab('appeal')}
                                                    className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-red-500/25 transition-all duration-300"
                                                >
                                                    Start Appeal Process
                                                </button>
                                                <button
                                                    onClick={() => setActiveTab('details')}
                                                    className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                                                >
                                                    View Ban Details
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Ban Details Tab */}
                                    {activeTab === 'details' && (
                                        <div className="space-y-8">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-orange-100 rounded-xl">
                                                    <FileText size={24} className="text-orange-600" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Ban Details & Reasons
                                                    </h2>
                                                    <p className="text-gray-600">
                                                        Detailed breakdown of policy violations
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Reasons List */}
                                            <div className="space-y-4">
                                                {banReasons.map((reason) => (
                                                    <motion.div
                                                        key={reason.id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        className={`border rounded-xl p-5 ${getSeverityColor(reason.severity)}`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex items-start gap-3">
                                                                <div className="p-2 rounded-lg bg-white/50">
                                                                    {getSeverityIcon(reason.severity)}
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <h3 className="font-semibold text-gray-900">
                                                                            {reason.title}
                                                                        </h3>
                                                                        <span className="text-xs px-2 py-1 bg-white/50 rounded-full font-medium">
                                                                            {reason.severity.toUpperCase()}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-gray-700 mb-2">
                                                                        {reason.description}
                                                                    </p>
                                                                    <div className="flex items-center gap-4 text-sm text-gray-500">
                                                                        <span className="flex items-center gap-1">
                                                                            <Calendar size={14} />
                                                                            Detected: {reason.date}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>

                                            {/* Policy Documents */}
                                            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                                                <h4 className="font-semibold text-gray-900 mb-3">
                                                    Reference Documents
                                                </h4>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                                                        <div className="flex items-center gap-3">
                                                            <FileText size={18} className="text-gray-500" />
                                                            <div>
                                                                <p className="font-medium text-gray-900">
                                                                    University Code of Conduct
                                                                </p>
                                                                <p className="text-sm text-gray-500">
                                                                    Rules and guidelines for student behavior
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button className="text-blue-600 hover:text-blue-700 hover:underline text-sm font-medium">
                                                            View Document
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                                                        <div className="flex items-center gap-3">
                                                            <FileText size={18} className="text-gray-500" />
                                                            <div>
                                                                <p className="font-medium text-gray-900">
                                                                    Platform Terms of Service
                                                                </p>
                                                                <p className="text-sm text-gray-500">
                                                                    Terms governing portal usage
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button className="text-blue-600 hover:text-blue-700 hover:underline text-sm font-medium">
                                                            View Document
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Appeal Process Tab */}
                                    {activeTab === 'appeal' && (
                                        <div className="space-y-8">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-green-100 rounded-xl">
                                                    <HelpCircle size={24} className="text-green-600" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Appeal Process
                                                    </h2>
                                                    <p className="text-gray-600">
                                                        Follow these steps to appeal your account suspension
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Appeal Steps */}
                                            <div className="space-y-6">
                                                {appealSteps.map((step) => (
                                                    <div key={step.step} className="flex items-start gap-4">
                                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                                            step.status === 'completed' 
                                                                ? 'bg-green-100 text-green-600'
                                                                : step.status === 'in-progress'
                                                                ? 'bg-blue-100 text-blue-600 animate-pulse'
                                                                : 'bg-gray-100 text-gray-400'
                                                        }`}>
                                                            {step.status === 'completed' ? (
                                                                <CheckCircle size={24} />
                                                            ) : (
                                                                <span className="font-bold text-lg">{step.step}</span>
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <h3 className={`font-semibold ${
                                                                    step.status === 'completed' 
                                                                        ? 'text-green-700'
                                                                        : step.status === 'in-progress'
                                                                        ? 'text-blue-700'
                                                                        : 'text-gray-500'
                                                                }`}>
                                                                    {step.title}
                                                                </h3>
                                                                <span className="text-sm text-gray-500">
                                                                    {step.status === 'completed' ? 'Completed' :
                                                                     step.status === 'in-progress' ? 'In Progress' :
                                                                     'Pending'}
                                                                </span>
                                                            </div>
                                                            <p className="text-gray-600 mb-2">{step.description}</p>
                                                            {step.estimatedTime && (
                                                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                                                    <Clock size={14} />
                                                                    <span>Estimated: {step.estimatedTime}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Appeal Form */}
                                            {!appealSubmitted && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-6 border border-blue-200"
                                                >
                                                    <h3 className="font-semibold text-gray-900 mb-4">
                                                        Submit Your Appeal
                                                    </h3>
                                                    <form className="space-y-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Explanation *
                                                            </label>
                                                            <textarea
                                                                rows={4}
                                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                                                placeholder="Please explain why you believe the suspension should be lifted..."
                                                                required
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Supporting Evidence
                                                            </label>
                                                            <input
                                                                type="file"
                                                                multiple
                                                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                                            />
                                                            <p className="text-sm text-gray-500 mt-2">
                                                                Upload any documents that support your appeal (optional)
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <button
                                                                type="button"
                                                                onClick={handleSubmitAppeal}
                                                                disabled={isLoading}
                                                                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {isLoading ? 'Submitting...' : 'Submit Appeal'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setActiveTab('details')}
                                                                className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                                                            >
                                                                Review Details First
                                                            </button>
                                                        </div>
                                                    </form>
                                                </motion.div>
                                            )}

                                            {/* Appeal Submitted */}
                                            {appealSubmitted && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200"
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div className="p-3 bg-green-100 rounded-xl">
                                                            <CheckCircle size={24} className="text-green-600" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-semibold text-green-900 text-lg mb-2">
                                                                Appeal Submitted Successfully!
                                                            </h3>
                                                            <p className="text-green-800 mb-4">
                                                                Your appeal has been received and is now under review. 
                                                                The administration committee will review your case within 
                                                                3-5 business days.
                                                            </p>
                                                            <div className="space-y-2 text-sm text-green-700">
                                                                <div className="flex items-center gap-2">
                                                                    <Clock size={14} />
                                                                    <span>Appeal ID: APPEAL-{Math.random().toString(36).substr(2, 8).toUpperCase()}</span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Calendar size={14} />
                                                                    <span>Submitted: {new Date().toLocaleDateString()}</span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Mail size={14} />
                                                                    <span>Confirmation sent to your registered email</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {/* Important Notes */}
                                            <div className="bg-yellow-50 rounded-xl p-5 border border-yellow-200">
                                                <h4 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                                                    <AlertTriangle size={18} className="text-yellow-600" />
                                                    Important Notes
                                                </h4>
                                                <ul className="space-y-2 text-yellow-800">
                                                    <li className="flex items-start gap-2">
                                                        <span className="mt-1">•</span>
                                                        <span>Appeals are reviewed in the order they are received</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <span className="mt-1">•</span>
                                                        <span>False information in appeals may result in permanent ban</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <span className="mt-1">•</span>
                                                        <span>You will receive email notifications at each stage</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <span className="mt-1">•</span>
                                                        <span>Multiple appeals for the same case will not be accepted</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    )}

                                    {/* Contact Support Tab */}
                                    {activeTab === 'contact' && (
                                        <div className="space-y-8">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-blue-100 rounded-xl">
                                                    <MessageSquare size={24} className="text-blue-600" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-gray-900">
                                                        Contact Support
                                                    </h2>
                                                    <p className="text-gray-600">
                                                        Get help with your account suspension
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Contact Options */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-2xl border border-blue-200">
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <Mail size={20} className="text-blue-600" />
                                                        <h4 className="font-semibold text-gray-900">Email Support</h4>
                                                    </div>
                                                    <a
                                                        href={`mailto:${banDetails.adminContact}`}
                                                        className="text-blue-600 hover:text-blue-700 font-medium block mb-2 hover:underline"
                                                    >
                                                        {banDetails.adminContact}
                                                    </a>
                                                    <p className="text-gray-600 text-sm">
                                                        Include your Ban ID: {banDetails.banId} in the subject line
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

                                            {/* Support Information */}
                                            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                                                <h4 className="font-semibold text-gray-900 mb-3">
                                                    When Contacting Support
                                                </h4>
                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                            <span className="text-blue-600 font-bold text-sm">1</span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">Have your information ready</p>
                                                            <p className="text-gray-600 text-sm">
                                                                Ban ID, student ID, and registered email address
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                            <span className="text-blue-600 font-bold text-sm">2</span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">Be specific about your issue</p>
                                                            <p className="text-gray-600 text-sm">
                                                                Clearly explain what you need help with
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                            <span className="text-blue-600 font-bold text-sm">3</span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">Follow up appropriately</p>
                                                            <p className="text-gray-600 text-sm">
                                                                Allow 24-48 hours for email responses during business days
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Office Hours */}
                                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-5 border border-indigo-200">
                                                <h4 className="font-semibold text-gray-900 mb-3">
                                                    Student Conduct Office Hours
                                                </h4>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                                                        <span className="text-gray-700">Sunday - Thursday</span>
                                                        <span className="font-semibold text-gray-900">9:00 AM - 5:00 PM</span>
                                                    </div>
                                                    <div className="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                                                        <span className="text-gray-700">Friday - Saturday</span>
                                                        <span className="font-semibold text-red-600">Closed</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Bottom CTA */}
                        <div className="mt-6 p-6 bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl shadow-xl">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="text-white">
                                    <h3 className="text-xl font-bold mb-2">
                                        Need Immediate Assistance?
                                    </h3>
                                    <p className="text-red-100">
                                        Contact the Student Conduct Office for urgent matters
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <a
                                        href={`mailto:${banDetails.adminContact}`}
                                        className="px-6 py-3 bg-white text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors"
                                    >
                                        Email Now
                                    </a>
                                    <a
                                        href="tel:+252631234567"
                                        className="px-6 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
                                    >
                                        Call Support
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}