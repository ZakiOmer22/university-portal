// app/dashboard/student/fees/page.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { CreditCard, Calendar, DollarSign, FileText, Filter, Download, AlertCircle, CheckCircle2, Clock, ChevronLeft, ChevronRight, Receipt, Banknote } from "lucide-react";

interface FeeItem {
    id: string;
    description: string;
    amount: number;
    dueDate: string;
    semester: number;
    academicYear: string;
    status: "paid" | "partial" | "unpaid" | "overdue" | "waived";
    category: "tuition" | "lab" | "library" | "activity" | "technology" | "other";
    paidAmount: number;
    balance: number;
    createdAt: string;
    updatedAt: string;
}

interface PaymentRecord {
    id: string;
    feeId: string;
    paymentDate: string;
    amountPaid: number;
    method: "bank_transfer" | "credit_card" | "cash" | "online";
    referenceNumber: string;
    status: "completed" | "pending" | "failed";
    receiptUrl?: string;
    remarks?: string;
}

interface ApiResponse {
    fees: FeeItem[];
    payments: PaymentRecord[];
    summary: {
        totalDue: number;
        totalPaid: number;
        totalBalance: number;
        paidFees: number;
        unpaidFees: number;
        partialFees: number;
        overdueFees: number;
    };
    error?: string;
}

interface UserData {
    id: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    activated: boolean;
    studentId?: string;
}

const ITEMS_PER_PAGE = 8;

function StatusBadge({ status }: { status: FeeItem["status"] }) {
    const config = {
        paid: { 
            bg: "bg-green-50", 
            text: "text-green-700", 
            border: "border-green-200",
            icon: CheckCircle2 
        },
        partial: { 
            bg: "bg-yellow-50", 
            text: "text-yellow-700", 
            border: "border-yellow-200",
            icon: Clock 
        },
        unpaid: { 
            bg: "bg-blue-50", 
            text: "text-blue-700", 
            border: "border-blue-200",
            icon: Clock 
        },
        overdue: { 
            bg: "bg-red-50", 
            text: "text-red-700", 
            border: "border-red-200",
            icon: AlertCircle 
        },
        waived: { 
            bg: "bg-purple-50", 
            text: "text-purple-700", 
            border: "border-purple-200",
            icon: CheckCircle2 
        }
    };

    const { bg, text, border, icon: Icon } = config[status];
    const statusText = status.charAt(0).toUpperCase() + status.slice(1);

    return (
        <Badge className={`${bg} ${text} ${border} flex items-center gap-1.5 font-medium`}>
            <Icon size={14} />
            {statusText}
        </Badge>
    );
}

function PaymentMethodBadge({ method }: { method: PaymentRecord["method"] }) {
    const config = {
        bank_transfer: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", label: "Bank Transfer" },
        credit_card: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "Credit Card" },
        cash: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Cash" },
        online: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", label: "Online" }
    };

    const { bg, text, border, label } = config[method];
    return <Badge className={`${bg} ${text} ${border}`}>{label}</Badge>;
}

function CategoryBadge({ category }: { category: FeeItem["category"] }) {
    const config = {
        tuition: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", label: "Tuition" },
        lab: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "Laboratory" },
        library: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Library" },
        activity: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", label: "Activity" },
        technology: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", label: "Technology" },
        other: { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", label: "Other" }
    };

    const { bg, text, border, label } = config[category];
    return <Badge className={`${bg} ${text} ${border}`}>{label}</Badge>;
}

function SummaryCard({ title, amount, type, icon: Icon }: { 
    title: string; 
    amount: number; 
    type: "total" | "paid" | "balance" | "overdue";
    icon: React.ElementType;
}) {
    const config = {
        total: { bg: "from-indigo-500 to-purple-600", text: "text-indigo-200" },
        paid: { bg: "from-green-500 to-emerald-600", text: "text-green-200" },
        balance: { bg: "from-blue-500 to-cyan-600", text: "text-blue-200" },
        overdue: { bg: "from-red-500 to-pink-600", text: "text-red-200" }
    };

    const { bg, text } = config[type];

    return (
        <div className={`bg-gradient-to-br ${bg} rounded-2xl p-6 text-white shadow-lg`}>
            <div className="flex items-center justify-between mb-3">
                <Icon className={`w-6 h-6 ${text}`} />
                <div className={`${text} text-sm font-medium`}>{title}</div>
            </div>
            <div className="text-3xl font-bold mb-1">${amount.toFixed(2)}</div>
            <div className={`${text} text-sm`}>
                {type === 'balance' ? 'Remaining Balance' : 
                 type === 'paid' ? 'Amount Paid' : 
                 type === 'overdue' ? 'Overdue Amount' : 'Total Due'}
            </div>
        </div>
    );
}

export default function FeesAndPaymentsPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [fees, setFees] = useState<FeeItem[]>([]);
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [summary, setSummary] = useState({
        totalDue: 0,
        totalPaid: 0,
        totalBalance: 0,
        paidFees: 0,
        unpaidFees: 0,
        partialFees: 0,
        overdueFees: 0
    });
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedSemester, setSelectedSemester] = useState<number | "all">("all");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [selectedStatus, setSelectedStatus] = useState<string>("all");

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
                            setError("Fees and payments are only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching fees and payments data from API...');
                
                // Fetch fees and payments
                const response = await fetch('/api/students/fees', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Fees and payments data received successfully');
                    
                    setFees(data.fees || []);
                    setPayments(data.payments || []);
                    setSummary(data.summary || {
                        totalDue: 0,
                        totalPaid: 0,
                        totalBalance: 0,
                        paidFees: 0,
                        unpaidFees: 0,
                        partialFees: 0,
                        overdueFees: 0
                    });
                    setError(null);
                    
                    console.log(`Loaded ${data.fees?.length || 0} fees and ${data.payments?.length || 0} payments`);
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
                        setError('Access denied. Fees and payments are only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no fees/payments found - return empty data
                        setFees([]);
                        setPayments([]);
                        setSummary({
                            totalDue: 0,
                            totalPaid: 0,
                            totalBalance: 0,
                            paidFees: 0,
                            unpaidFees: 0,
                            partialFees: 0,
                            overdueFees: 0
                        });
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load fees and payments: ${errorText}`);
                    }
                    
                    // Set empty data on any error
                    setFees([]);
                    setPayments([]);
                    setSummary({
                        totalDue: 0,
                        totalPaid: 0,
                        totalBalance: 0,
                        paidFees: 0,
                        unpaidFees: 0,
                        partialFees: 0,
                        overdueFees: 0
                    });
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load fees and payments data";
                setError(errorMessage);
                setFees([]);
                setPayments([]);
                setSummary({
                    totalDue: 0,
                    totalPaid: 0,
                    totalBalance: 0,
                    paidFees: 0,
                    unpaidFees: 0,
                    partialFees: 0,
                    overdueFees: 0
                });
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Get unique values for filters
    const semesters = Array.from(new Set(fees.map(f => f.semester))).sort();
    const categories = Array.from(new Set(fees.map(f => f.category))).sort();
    const statuses = Array.from(new Set(fees.map(f => f.status))).sort();

    // Filter fees
    const filteredFees = fees.filter(fee => {
        const semesterMatch = selectedSemester === "all" || fee.semester === selectedSemester;
        const categoryMatch = selectedCategory === "all" || fee.category === selectedCategory;
        const statusMatch = selectedStatus === "all" || fee.status === selectedStatus;
        return semesterMatch && categoryMatch && statusMatch;
    });

    const totalPages = Math.ceil(filteredFees.length / ITEMS_PER_PAGE);
    const pagedFees = filteredFees.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Filter payments for current fees
    const filteredPayments = payments.filter(payment => 
        fees.some(fee => fee.id === payment.feeId)
    );

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Fees & Payments</h1>
                        <p className="text-gray-600 mt-1">Manage your university fees and payment history</p>
                    </div>
                    {!loading && fees.length > 0 && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {fees.length} Fees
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
                {!loading && fees.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <SummaryCard 
                            title="Total Due" 
                            amount={summary.totalDue} 
                            type="total" 
                            icon={DollarSign} 
                        />
                        <SummaryCard 
                            title="Amount Paid" 
                            amount={summary.totalPaid} 
                            type="paid" 
                            icon={CheckCircle2} 
                        />
                        <SummaryCard 
                            title="Balance" 
                            amount={summary.totalBalance} 
                            type="balance" 
                            icon={Banknote} 
                        />
                        <SummaryCard 
                            title="Overdue" 
                            amount={summary.totalBalance > 0 ? summary.totalBalance : 0} 
                            type="overdue" 
                            icon={AlertCircle} 
                        />
                    </div>
                )}

                {/* Statistics */}
                {!loading && fees.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{summary.paidFees}</div>
                                <div className="text-sm text-gray-600">Paid Fees</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">{summary.unpaidFees}</div>
                                <div className="text-sm text-gray-600">Unpaid Fees</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-yellow-600">{summary.partialFees}</div>
                                <div className="text-sm text-gray-600">Partial Payments</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-red-600">{summary.overdueFees}</div>
                                <div className="text-sm text-gray-600">Overdue Fees</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                {!loading && fees.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <label className="font-medium text-gray-700">Filter by:</label>
                            </div>
                            <select
                                value={selectedSemester}
                                onChange={(e) => {
                                    setSelectedSemester(e.target.value === "all" ? "all" : Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="all">All Semesters</option>
                                {semesters.map((sem) => (
                                    <option key={sem} value={sem}>
                                        Semester {sem}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedCategory}
                                onChange={(e) => {
                                    setSelectedCategory(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="all">All Categories</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedStatus}
                                onChange={(e) => {
                                    setSelectedStatus(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="all">All Statuses</option>
                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </option>
                                ))}
                            </select>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                                {filteredFees.length} fees
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Fees Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <DollarSign className="w-5 h-5 text-indigo-600" />
                            Fee Structure
                        </h2>
                    </div>

                    {loading ? (
                        <div className="p-6 space-y-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
                                    <Skeleton className="h-5 w-48" />
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-8 w-24" />
                                </div>
                            ))}
                        </div>
                    ) : fees.length === 0 ? (
                        <div className="text-center py-12">
                            <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Fees</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No fees found. This could be because no fees have been assigned to you yet.
                            </p>
                        </div>
                    ) : pagedFees.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Fees Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No fees match your current filters. Try adjusting your selection.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="text-left py-4 px-6 font-semibold text-gray-700">Description</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-700">Category</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-700">Semester</th>
                                            <th className="text-right py-4 px-6 font-semibold text-gray-700">Amount</th>
                                            <th className="text-right py-4 px-6 font-semibold text-gray-700">Paid/Balance</th>
                                            <th className="text-center py-4 px-6 font-semibold text-gray-700">Due Date</th>
                                            <th className="text-center py-4 px-6 font-semibold text-gray-700">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {pagedFees.map((fee) => (
                                            <tr key={fee.id} className="hover:bg-gray-50 transition-colors duration-150">
                                                <td className="py-4 px-6">
                                                    <div className="font-medium text-gray-900">{fee.description}</div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <CategoryBadge category={fee.category} />
                                                </td>
                                                <td className="py-4 px-6">
                                                    <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                                                        Sem {fee.semester}
                                                    </Badge>
                                                    <div className="text-sm text-gray-500 mt-1">{fee.academicYear}</div>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <div className="font-semibold text-gray-900">${fee.amount.toFixed(2)}</div>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <div className="font-medium text-green-600">${fee.paidAmount.toFixed(2)}</div>
                                                    <div className="text-sm text-red-600">${fee.balance.toFixed(2)} balance</div>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <div className="flex items-center justify-center gap-2 text-gray-600">
                                                        <Calendar size={14} />
                                                        {new Date(fee.dueDate).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric'
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <StatusBadge status={fee.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="border-t border-gray-200 px-6 py-4">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-600">
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredFees.length)} of {filteredFees.length} fees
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

                {/* Payment History */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <Receipt className="w-5 h-5 text-indigo-600" />
                            Payment History
                        </h2>
                    </div>

                    {loading ? (
                        <div className="p-6 space-y-4">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-6 w-24" />
                                </div>
                            ))}
                        </div>
                    ) : payments.length === 0 ? (
                        <div className="text-center py-12">
                            <Receipt className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Payment History</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No payment history found. Your payment records will appear here after making payments.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="text-left py-4 px-6 font-semibold text-gray-700">Payment Date</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-700">Description</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-700">Method</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-700">Reference</th>
                                        <th className="text-right py-4 px-6 font-semibold text-gray-700">Amount</th>
                                        <th className="text-center py-4 px-6 font-semibold text-gray-700">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredPayments.map((payment) => {
                                        const fee = fees.find(f => f.id === payment.feeId);
                                        return (
                                            <tr key={payment.id} className="hover:bg-gray-50 transition-colors duration-150">
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Calendar size={14} />
                                                        {new Date(payment.paymentDate).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric'
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="font-medium text-gray-900">{fee?.description || "Unknown Fee"}</div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <PaymentMethodBadge method={payment.method} />
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="font-mono text-sm text-gray-600">{payment.referenceNumber}</div>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <div className="font-semibold text-green-600">${payment.amountPaid.toFixed(2)}</div>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    {payment.receiptUrl ? (
                                                        <Link
                                                            href={payment.receiptUrl}
                                                            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200"
                                                        >
                                                            <FileText size={16} />
                                                            View Receipt
                                                        </Link>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">No Receipt</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Important Notice */}
                {!loading && fees.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold text-blue-900 mb-1">Important Payment Information</h3>
                                <p className="text-blue-700 text-sm">
                                    All fees must be paid by the due date to avoid late penalties. Partial payments are accepted 
                                    but must be completed before the semester ends. Contact the finance office for payment plans 
                                    or if you have any questions about your fees.
                                </p>
                                <div className="flex gap-4 mt-4">
                                    <button className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
                                        <CreditCard size={20} />
                                        Make Payment
                                    </button>
                                    <button className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 font-medium transition-all duration-200">
                                        <Download size={20} />
                                        Export Statement
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}