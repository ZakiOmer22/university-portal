/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import html2canvas from 'html2canvas';
import {
  CreditCard,
  Calendar,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Printer,
  Share2,
  Copy,
  QrCode,
  Verified,
  ShieldCheck,
  Building,
  GraduationCap,
  User,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Eye,
  Loader2,
  Sparkles,
  IdCard,
  Smartphone,
  Scan,
  Lock,
  Globe,
  Shield,
  Key,
  Fingerprint,
  Check,
  Clock4,
  CalendarDays,
  Receipt,
  Wallet,
  PiggyBank,
  FileText,
  Calculator,
  BarChart3,
  Settings,
  Bell,
  Award,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  CreditCardIcon,
  SmartphoneIcon,
  Barcode,
  Cpu,
  Activity,
  Radio,
  Wifi,
  SparklesIcon
} from "lucide-react";

interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  profilePicture?: string;
  studentId: string;
  program: string;
  semester: number;
  department: string;
  joinDate: string;
  userId: string;
}

interface PaymentStatus {
  semester: string;
  tuition: number;
  paid: number;
  balance: number;
  dueDate: string;
  status: "paid" | "pending" | "overdue" | "partially-paid";
  lastPaymentDate?: string;
  nextPaymentDue?: string;
  paymentPlan?: string;
  scholarship?: number;
  libraryAccess: boolean;
  examEligibility: boolean;
  hostelAccess: boolean;
  campusAccess: boolean;
}

interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: "tuition" | "library" | "hostel" | "other" | "payment";
  status: "success" | "failed" | "pending";
  receiptNumber: string;
  method: string;
}

export default function StudentFinanceIDCard() {
  const router = useRouter();
  const idCardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [cardView, setCardView] = useState<"front" | "back">("front");
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const [showCardEffects, setShowCardEffects] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTab, setActiveTab] = useState<"idcard" | "payments" | "transactions" | "status">("idcard");
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  // Mock data - In a real app, this would come from an API
  const [profile, setProfile] = useState<StudentProfile>({
    id: "1",
    fullName: "Ahmed Mohamed Hassan",
    email: "ahmed.mohamed@uoh.edu.so",
    phone: "+252 63 123 4567",
    address: "Hargeisa, Somaliland",
    profilePicture: "/default-avatar.png",
    studentId: "UOH-STU-2024-00123",
    program: "Computer Science",
    semester: 3,
    department: "Faculty of Computing & Informatics",
    joinDate: "2023-09-01",
    userId: "UOH-2023-CS-123"
  });

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>({
    semester: "Spring 2024",
    tuition: 5000,
    paid: 3500,
    balance: 1500,
    dueDate: "2024-03-31",
    status: "partially-paid",
    lastPaymentDate: "2024-02-15",
    nextPaymentDue: "2024-03-15",
    paymentPlan: "Installment Plan",
    scholarship: 1000,
    libraryAccess: true,
    examEligibility: true,
    hostelAccess: false,
    campusAccess: true
  });

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "1",
      description: "Tuition Fee - Installment 1",
      amount: 1500,
      date: "2024-01-15",
      type: "tuition",
      status: "success",
      receiptNumber: "REC-2024-001",
      method: "Bank Transfer"
    },
    {
      id: "2",
      description: "Library Membership",
      amount: 100,
      date: "2024-01-20",
      type: "library",
      status: "success",
      receiptNumber: "REC-2024-002",
      method: "Mobile Payment"
    },
    {
      id: "3",
      description: "Tuition Fee - Installment 2",
      amount: 2000,
      date: "2024-02-15",
      type: "tuition",
      status: "success",
      receiptNumber: "REC-2024-003",
      method: "Credit Card"
    },
    {
      id: "4",
      description: "Hostel Deposit",
      amount: 500,
      date: "2024-02-20",
      type: "hostel",
      status: "pending",
      receiptNumber: "REC-2024-004",
      method: "Bank Transfer"
    },
    {
      id: "5",
      description: "Late Payment Fee",
      amount: 50,
      date: "2024-02-25",
      type: "other",
      status: "failed",
      receiptNumber: "REC-2024-005",
      method: "Mobile Payment"
    }
  ]);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const getPaymentStatusColor = (status: PaymentStatus["status"]) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800";
      case "pending": return "bg-blue-100 text-blue-800";
      case "overdue": return "bg-red-100 text-red-800";
      case "partially-paid": return "bg-amber-100 text-amber-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusIcon = (status: PaymentStatus["status"]) => {
    switch (status) {
      case "paid": return <CheckCircle size={16} className="text-green-600" />;
      case "pending": return <Clock size={16} className="text-blue-600" />;
      case "overdue": return <XCircle size={16} className="text-red-600" />;
      case "partially-paid": return <AlertCircle size={16} className="text-amber-600" />;
      default: return <Clock size={16} className="text-gray-600" />;
    }
  };

  const getAccessStatusIcon = (hasAccess: boolean) => {
    return hasAccess ? (
      <CheckCircle size={14} className="text-green-500" />
    ) : (
      <XCircle size={14} className="text-red-500" />
    );
  };

  const downloadIDCard = async () => {
    if (idCardRef.current === null) return;
    
    setIsDownloading(true);
    try {
      // Create a clone of the card element
      const originalCard = idCardRef.current;
      const clone = originalCard.cloneNode(true) as HTMLDivElement;
      
      // Remove gradient classes and set inline styles
      clone.classList.remove('bg-gradient-to-br');
      clone.classList.remove('bg-gradient-to-r');
      
      // Set card background
      if (cardView === "front") {
        clone.style.background = paymentStatus.status === "paid" 
          ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)'
          : paymentStatus.status === "overdue"
          ? 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 50%, #7f1d1d 100%)'
          : 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)';
      } else {
        clone.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)';
      }
      
      clone.style.border = '1px solid rgba(255, 255, 255, 0.3)';
      
      // Position off-screen
      clone.style.position = 'fixed';
      clone.style.top = '-10000px';
      clone.style.left = '-10000px';
      clone.style.zIndex = '-10000';
      document.body.appendChild(clone);
      
      const canvas = await html2canvas(clone, {
        backgroundColor: null,
        scale: 4,
        useCORS: true,
        allowTaint: false,
        logging: false,
        foreignObjectRendering: false,
        imageTimeout: 15000,
      });

      document.body.removeChild(clone);

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `${profile.fullName.replace(/\s+/g, '_')}_Finance_ID.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading ID card:', err);
      alert('Error downloading ID card. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    });
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!showCardEffects) return;
    
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateY = ((x - centerX) / centerX) * 5;
    const rotateX = ((centerY - y) / centerY) * 5;
    
    setCardTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setCardTilt({ x: 0, y: 0 });
  };

  const flipCard = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCardView(cardView === "front" ? "back" : "front");
      setIsAnimating(false);
    }, 300);
  };

  const handleMakePayment = () => {
    if (!paymentAmount || isNaN(Number(paymentAmount))) {
      alert("Please enter a valid amount");
      return;
    }
    
    const amount = Number(paymentAmount);
    if (amount <= 0) {
      alert("Payment amount must be greater than 0");
      return;
    }

    // Update payment status
    setPaymentStatus(prev => {
      const newBalance = Math.max(0, prev.balance - amount);
      const newPaid = prev.paid + amount;
      const newStatus = newBalance === 0 ? "paid" : newBalance < prev.balance ? "partially-paid" : prev.status;
      
      return {
        ...prev,
        paid: newPaid,
        balance: newBalance,
        status: newStatus,
        lastPaymentDate: new Date().toISOString().split('T')[0]
      };
    });

    // Add transaction
    const newTransaction: Transaction = {
      id: (transactions.length + 1).toString(),
      description: "Online Payment - Tuition",
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      type: "tuition",
      status: "success",
      receiptNumber: `REC-${new Date().getFullYear()}-${String(transactions.length + 1).padStart(3, '0')}`,
      method: "Online Payment"
    };

    setTransactions(prev => [newTransaction, ...prev]);
    alert(`Payment of $${amount} submitted successfully!\nReceipt: ${newTransaction.receiptNumber}`);
    setShowPaymentModal(false);
    setPaymentAmount("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-1/3" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Finance ID Card</h1>
            <p className="text-gray-600 mt-2">Your digital ID showing payment status and campus access privileges</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="hidden md:flex"
            >
              <Printer size={16} className="mr-2" />
              Print
            </Button>
            <Button
              onClick={() => setShowPaymentModal(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              <CreditCard size={16} className="mr-2" />
              Make Payment
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - ID Card Preview */}
          <div className="lg:col-span-2">
            <Card className="p-6 rounded-3xl shadow-2xl border-0 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
              <div className="flex flex-col items-center">
                <div className="relative mb-8">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div 
                          ref={idCardRef}
                          onMouseMove={handleCardMouseMove}
                          onMouseLeave={handleCardMouseLeave}
                          onClick={flipCard}
                          style={{
                            transform: showCardEffects 
                              ? `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg) scale(${1 + Math.abs(cardTilt.x + cardTilt.y) * 0.01})`
                              : 'none',
                            transition: showCardEffects ? 'transform 0.1s ease-out' : 'none',
                          }}
                          className={`cursor-pointer transition-all duration-300 ${isAnimating ? 'animate-flip' : ''}`}
                        >
                          {cardView === "front" ? (
                            <div className="relative w-[450px] h-[280px]">
                              <FinanceIDCardFront profile={profile} paymentStatus={paymentStatus} />
                            </div>
                          ) : (
                            <div className="relative w-[450px] h-[280px]">
                              <FinanceIDCardBack profile={profile} paymentStatus={paymentStatus} />
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Click to flip card</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  
                  {/* Status Badge */}
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className={`
                      ${paymentStatus.status === "paid" ? "bg-gradient-to-r from-green-500 to-emerald-600" :
                        paymentStatus.status === "overdue" ? "bg-gradient-to-r from-red-500 to-rose-600" :
                        paymentStatus.status === "partially-paid" ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                        "bg-gradient-to-r from-blue-500 to-cyan-500"}
                      text-white border-0 shadow-lg animate-pulse
                    `}>
                      {paymentStatus.status === "paid" ? "FULLY PAID" :
                       paymentStatus.status === "overdue" ? "PAYMENT OVERDUE" :
                       paymentStatus.status === "partially-paid" ? "PARTIALLY PAID" :
                       "PENDING PAYMENT"}
                    </Badge>
                  </div>
                </div>

                {/* Card Controls */}
                <div className="flex flex-wrap justify-center gap-4 mb-6">
                  <Button
                    onClick={downloadIDCard}
                    disabled={isDownloading}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={16} className="mr-2" />
                        Download Card
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={flipCard}
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    <IdCard size={16} className="mr-2" />
                    Flip Card
                  </Button>
                  
                  <Button
                    onClick={() => copyToClipboard(profile.studentId)}
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    {copySuccess ? <Check size={16} className="mr-2" /> : <Copy size={16} className="mr-2" />}
                    {copySuccess ? "Copied!" : "Copy ID"}
                  </Button>
                </div>

                {/* Card View Indicator */}
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${cardView === "front" ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
                    <span className="text-white/70">Front</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${cardView === "back" ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
                    <span className="text-white/70">Back</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <Card className="p-4 border border-blue-200 hover:border-blue-300 transition-all">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-2">
                    <Scan size={20} className="text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Quick Scan</h4>
                  <p className="text-gray-600 text-xs">Show QR for access</p>
                </div>
              </Card>
              
              <Card className="p-4 border border-green-200 hover:border-green-300 transition-all">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mb-2">
                    <Lock size={20} className="text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Secure</h4>
                  <p className="text-gray-600 text-xs">Encrypted & Protected</p>
                </div>
              </Card>
              
              <Card className="p-4 border border-purple-200 hover:border-purple-300 transition-all">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-2">
                    <Smartphone size={20} className="text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Mobile</h4>
                  <p className="text-gray-600 text-xs">Add to digital wallet</p>
                </div>
              </Card>
              
              <Card className="p-4 border border-amber-200 hover:border-amber-300 transition-all">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mb-2">
                    <Globe size={20} className="text-amber-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">24/7 Access</h4>
                  <p className="text-gray-600 text-xs">Always available</p>
                </div>
              </Card>
            </div>
          </div>

          {/* Right Column - Payment Info & Actions */}
          <div className="space-y-6">
            {/* Payment Status Card */}
            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Status</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Semester</span>
                  <span className="font-semibold">{paymentStatus.semester}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Tuition</span>
                  <span className="font-semibold">${paymentStatus.tuition.toFixed(2)}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Paid Amount</span>
                  <span className="font-semibold text-green-600">${paymentStatus.paid.toFixed(2)}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Balance Due</span>
                  <span className={`font-bold ${
                    paymentStatus.balance > 0 ? "text-red-600" : "text-green-600"
                  }`}>
                    ${paymentStatus.balance.toFixed(2)}
                  </span>
                </div>
                
                <Separator />
                
                <div className="pt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Payment Progress</span>
                    <span>{Math.round((paymentStatus.paid / paymentStatus.tuition) * 100)}%</span>
                  </div>
                  <Progress value={(paymentStatus.paid / paymentStatus.tuition) * 100} className="h-2" />
                </div>
                
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2">
                    {getPaymentStatusIcon(paymentStatus.status)}
                    <span className="font-medium">Status: </span>
                    <Badge className={getPaymentStatusColor(paymentStatus.status)}>
                      {paymentStatus.status.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    {paymentStatus.status === "paid" ? (
                      <span className="text-green-600">✓ All fees cleared for this semester</span>
                    ) : paymentStatus.status === "overdue" ? (
                      <span className="text-red-600">⚠ Payment overdue! Please pay immediately</span>
                    ) : paymentStatus.status === "partially-paid" ? (
                      <span className="text-amber-600">ℹ Partial payment received</span>
                    ) : (
                      <span className="text-blue-600">⏳ Awaiting payment</span>
                    )}
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setShowPaymentModal(true)}
                className="w-full mt-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <CreditCard size={16} className="mr-2" />
                Make Payment
              </Button>
            </Card>

            {/* Campus Access Card */}
            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Campus Access</h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Building size={16} className="text-gray-600" />
                    <span>Campus Access</span>
                  </div>
                  {getAccessStatusIcon(paymentStatus.campusAccess)}
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-gray-600" />
                    <span>Library Access</span>
                  </div>
                  {getAccessStatusIcon(paymentStatus.libraryAccess)}
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-gray-600" />
                    <span>Exam Eligibility</span>
                  </div>
                  {getAccessStatusIcon(paymentStatus.examEligibility)}
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Building size={16} className="text-gray-600" />
                    <span>Hostel Access</span>
                  </div>
                  {getAccessStatusIcon(paymentStatus.hostelAccess)}
                </div>
              </div>
              
              <div className="mt-4 text-sm text-gray-600">
                <p>Access privileges are based on your payment status. Some features may be restricted if payments are overdue.</p>
              </div>
            </Card>

            {/* Quick Info */}
            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Info</h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Student ID</span>
                  <span className="font-mono font-semibold">{profile.studentId}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Program</span>
                  <span className="font-semibold">{profile.program}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Semester</span>
                  <span className="font-semibold">Semester {profile.semester}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Due Date</span>
                  <span className="font-semibold">{new Date(paymentStatus.dueDate).toLocaleDateString()}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Tabs Section */}
        <Card className="p-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid grid-cols-4 mb-6 bg-gray-100/50">
              <TabsTrigger value="idcard" className="data-[state=active]:bg-white">
                <IdCard size={16} className="mr-2" />
                ID Card
              </TabsTrigger>
              <TabsTrigger value="payments" className="data-[state=active]:bg-white">
                <CreditCard size={16} className="mr-2" />
                Payments
              </TabsTrigger>
              <TabsTrigger value="transactions" className="data-[state=active]:bg-white">
                <Receipt size={16} className="mr-2" />
                Transactions
              </TabsTrigger>
              <TabsTrigger value="status" className="data-[state=active]:bg-white">
                <BarChart3 size={16} className="mr-2" />
                Status
              </TabsTrigger>
            </TabsList>

            {/* ID Card Info Tab */}
            <TabsContent value="idcard" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6 border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-4">How to Use Your Finance ID</h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check size={12} className="text-blue-600" />
                      </div>
                      <span>Present QR code at campus gates</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check size={12} className="text-blue-600" />
                      </div>
                      <span>Show to library staff for access</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check size={12} className="text-blue-600" />
                      </div>
                      <span>Display during exams for verification</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check size={12} className="text-blue-600" />
                      </div>
                      <span>Use for hostel check-in if applicable</span>
                    </li>
                  </ul>
                </Card>

                <Card className="p-6 border border-green-200">
                  <h3 className="font-semibold text-gray-900 mb-4">ID Card Benefits</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <ShieldCheck size={20} className="text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Secure Verification</p>
                        <p className="text-sm text-gray-600">Tamper-proof digital verification</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Smartphone size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Mobile Access</p>
                        <p className="text-sm text-gray-600">Always available on your phone</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* Payments Tab */}
            <TabsContent value="payments" className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Description</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((transaction) => (
                        <tr key={transaction.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            {new Date(transaction.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">{transaction.description}</div>
                            <div className="text-sm text-gray-600">{transaction.method}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className={`font-bold ${
                              transaction.type === "payment" ? "text-green-600" : "text-gray-900"
                            }`}>
                              ${transaction.amount.toFixed(2)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={
                              transaction.status === "success" ? "bg-green-100 text-green-800" :
                              transaction.status === "failed" ? "bg-red-100 text-red-800" :
                              "bg-blue-100 text-blue-800"
                            }>
                              {transaction.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => alert(`Downloading receipt: ${transaction.receiptNumber}`)}
                            >
                              <Download size={14} className="mr-1" />
                              Download
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </TabsContent>

            {/* Status Tab */}
            <TabsContent value="status" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6 border border-purple-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Payment Impact</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">Library Access</span>
                        <span className={paymentStatus.libraryAccess ? "text-green-600" : "text-red-600"}>
                          {paymentStatus.libraryAccess ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <Progress value={paymentStatus.libraryAccess ? 100 : 0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">Exam Eligibility</span>
                        <span className={paymentStatus.examEligibility ? "text-green-600" : "text-red-600"}>
                          {paymentStatus.examEligibility ? "Eligible" : "Not Eligible"}
                        </span>
                      </div>
                      <Progress value={paymentStatus.examEligibility ? 100 : 0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">Campus Access</span>
                        <span className={paymentStatus.campusAccess ? "text-green-600" : "text-red-600"}>
                          {paymentStatus.campusAccess ? "Granted" : "Restricted"}
                        </span>
                      </div>
                      <Progress value={paymentStatus.campusAccess ? 100 : 0} className="h-2" />
                    </div>
                  </div>
                </Card>

                <Card className="p-6 border border-amber-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Payment Deadlines</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar size={16} className="text-amber-600" />
                        <span className="font-medium">Next Payment Due</span>
                      </div>
                      <div className="text-2xl font-bold text-amber-700">
                        {paymentStatus.nextPaymentDue ? new Date(paymentStatus.nextPaymentDue).toLocaleDateString() : "N/A"}
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <CalendarDays size={16} className="text-blue-600" />
                        <span className="font-medium">Final Due Date</span>
                      </div>
                      <div className="text-xl font-bold text-blue-700">
                        {new Date(paymentStatus.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Make Payment</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPaymentModal(false)}
              >
                ×
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Payment Amount ($)
                </label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder={`Enter amount (Balance: $${paymentStatus.balance.toFixed(2)})`}
                  min="1"
                  max={paymentStatus.balance}
                  step="0.01"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Balance due: ${paymentStatus.balance.toFixed(2)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Payment Method
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500">
                  <option value="card">Credit/Debit Card</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="mobile">Mobile Wallet (eDahab/Zaad)</option>
                  <option value="cash">Cash at Finance Office</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  onClick={handleMakePayment}
                  disabled={!paymentAmount || Number(paymentAmount) <= 0}
                >
                  Submit Payment
                </Button>
              </div>

              <p className="text-sm text-gray-500 text-center mt-4">
                Note: Payments may take 1-2 business days to reflect in your account.
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// Finance ID Card Front Component
function FinanceIDCardFront({ profile, paymentStatus }: { profile: StudentProfile; paymentStatus: PaymentStatus }) {
  const paymentProgress = (paymentStatus.paid / paymentStatus.tuition) * 100;
  
  return (
    <div 
      className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl p-6"
      style={{
        background: paymentStatus.status === "paid" 
          ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)'
          : paymentStatus.status === "overdue"
          ? 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 50%, #7f1d1d 100%)'
          : 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)'
      }}
    >
      {/* Holographic Strip */}
      <div 
        className="absolute top-0 left-0 right-0 h-2"
        style={{
          background: paymentStatus.status === "paid"
            ? 'linear-gradient(to right, transparent, #22c55e, transparent)'
            : paymentStatus.status === "overdue"
            ? 'linear-gradient(to right, transparent, #ef4444, transparent)'
            : 'linear-gradient(to right, transparent, #3b82f6, transparent)'
        }}
      />
      
      {/* University Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)'
            }}
          >
            <div className="text-white font-bold text-xs text-center">
              <div>UOH</div>
              <div className="text-[8px]">FINANCE</div>
            </div>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">
              UNIVERSITY OF<br />HARGEISA
            </h2>
            <p className="text-white/60 text-xs tracking-widest">FINANCE ID CARD</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-xs text-white/40 tracking-widest">VALID THROUGH</div>
          <div className="text-sm font-bold text-white tracking-wider">
            {paymentStatus.dueDate.split('-')[1]}/{paymentStatus.dueDate.split('-')[0].slice(2)}
          </div>
        </div>
      </div>
      
      {/* Profile Section */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative">
          <div 
            className="w-16 h-16 rounded-xl border-2 border-white/40 overflow-hidden shadow-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2), transparent)'
            }}
          >
            <img
              src={profile.profilePicture || "/default-avatar.png"}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <div 
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center shadow-lg"
            style={{
              background: paymentStatus.status === "paid"
                ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)'
                : paymentStatus.status === "overdue"
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
            }}
          >
            {paymentStatus.status === "paid" ? (
              <Check size={12} className="text-white" />
            ) : paymentStatus.status === "overdue" ? (
              <XCircle size={12} className="text-white" />
            ) : (
              <AlertCircle size={12} className="text-white" />
            )}
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-1 leading-tight uppercase">
            {profile.fullName.split(' ')[0] || "STUDENT"}
          </h3>
          <h3 className="text-lg font-bold text-white mb-2 leading-tight uppercase">
            {profile.fullName.split(' ').slice(1).join(' ') || "NAME"}
          </h3>
          <div className="flex items-center gap-2">
            <div 
              className="px-2 py-1 rounded-full text-xs font-bold text-white tracking-wider"
              style={{
                background: 'linear-gradient(to right, #2563eb, #0891b2)'
              }}
            >
              {profile.program.toUpperCase()}
            </div>
            <div className="text-white/60 text-xs">
              SEM {profile.semester}
            </div>
          </div>
        </div>
      </div>
      
      {/* Payment Status Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-white/50 mb-1">
          <span>PAYMENT STATUS</span>
          <span>{Math.round(paymentProgress)}% PAID</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full"
            style={{
              width: `${paymentProgress}%`,
              background: paymentStatus.status === "paid"
                ? 'linear-gradient(to right, #22c55e, #16a34a)'
                : paymentStatus.status === "overdue"
                ? 'linear-gradient(to right, #ef4444, #dc2626)'
                : 'linear-gradient(to right, #3b82f6, #2563eb)'
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-white/70 mt-1">
          <span>${paymentStatus.paid.toFixed(2)} PAID</span>
          <span>${paymentStatus.balance.toFixed(2)} DUE</span>
        </div>
      </div>
      
      {/* ID Number */}
      <div className="mb-2">
        <div className="text-white/50 text-xs mb-1 tracking-widest">STUDENT ID</div>
        <div className="text-lg font-mono font-bold text-white tracking-wider">
          {profile.studentId}
        </div>
      </div>
      
      {/* QR Code */}
      <div className="absolute bottom-4 right-4">
        <div className="relative">
          <div className="bg-white p-2 rounded-xl shadow-lg">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #7c3aed 100%)'
              }}
            >
              <QrCode size={28} className="text-white" />
            </div>
          </div>
          <div 
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full animate-pulse shadow-md"
            style={{
              backgroundColor: paymentStatus.status === "paid" ? '#22c55e' : 
                              paymentStatus.status === "overdue" ? '#ef4444' : '#fbbf24'
            }}
          />
        </div>
      </div>
      
      {/* Status Indicator */}
      <div className="absolute bottom-4 left-4">
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full animate-pulse"
            style={{
              backgroundColor: paymentStatus.status === "paid" ? '#22c55e' : 
                              paymentStatus.status === "overdue" ? '#ef4444' : '#3b82f6'
            }}
          />
          <span className="text-xs text-white/70 tracking-widest">
            {paymentStatus.status === "paid" ? "ACTIVE • FULL ACCESS" :
             paymentStatus.status === "overdue" ? "RESTRICTED • PAYMENT DUE" :
             "ACTIVE • LIMITED ACCESS"}
          </span>
        </div>
      </div>
    </div>
  );
}

// Finance ID Card Back Component
function FinanceIDCardBack({ profile, paymentStatus }: { profile: StudentProfile; paymentStatus: PaymentStatus }) {
  return (
    <div 
      className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl p-6"
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)'
      }}
    >
      {/* Magnetic Strip */}
      <div 
        className="absolute top-4 left-0 right-0 h-6"
        style={{
          background: 'linear-gradient(to right, #000000, #1f2937, #000000)'
        }}
      >
        <div 
          className="h-full w-full"
          style={{
            background: 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.05), transparent)'
          }}
        />
      </div>
      
      {/* Access Privileges */}
      <div className="mt-12 mb-4">
        <div className="text-white/40 text-xs mb-2 tracking-widest">ACCESS PRIVILEGES</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Building size={12} className="text-white/60" />
              <span className="text-white text-xs">Campus</span>
            </div>
            <div className="text-xs font-bold text-green-400">
              {paymentStatus.campusAccess ? "GRANTED" : "DENIED"}
            </div>
          </div>
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={12} className="text-white/60" />
              <span className="text-white text-xs">Library</span>
            </div>
            <div className="text-xs font-bold text-green-400">
              {paymentStatus.libraryAccess ? "GRANTED" : "DENIED"}
            </div>
          </div>
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <FileText size={12} className="text-white/60" />
              <span className="text-white text-xs">Exams</span>
            </div>
            <div className="text-xs font-bold text-green-400">
              {paymentStatus.examEligibility ? "ELIGIBLE" : "NOT ELIGIBLE"}
            </div>
          </div>
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Building size={12} className="text-white/60" />
              <span className="text-white text-xs">Hostel</span>
            </div>
            <div className="text-xs font-bold text-green-400">
              {paymentStatus.hostelAccess ? "GRANTED" : "DENIED"}
            </div>
          </div>
        </div>
      </div>
      
      {/* Payment Info */}
      <div className="mb-4">
        <div className="text-white/40 text-xs mb-1 tracking-widest">PAYMENT INFORMATION</div>
        <div className="text-white text-sm">
          <div className="flex justify-between mb-1">
            <span>Semester:</span>
            <span className="font-bold">{paymentStatus.semester}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Status:</span>
            <span className={`font-bold ${
              paymentStatus.status === "paid" ? "text-green-400" :
              paymentStatus.status === "overdue" ? "text-red-400" :
              "text-amber-400"
            }`}>
              {paymentStatus.status.toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Due Date:</span>
            <span className="font-bold">
              {new Date(paymentStatus.dueDate).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
              }).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
      
      {/* Barcode */}
      <div className="mb-2">
        <div 
          className="h-8 rounded flex items-center justify-center p-1"
          style={{
            background: 'linear-gradient(to right, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.1))'
          }}
        >
          <div className="flex items-end space-x-[1px] h-6">
            {[...Array(25)].map((_, i) => (
              <div
                key={i}
                className="w-[2px] bg-white"
                style={{ 
                  height: `${6 + Math.random() * 12}px`,
                  opacity: 0.7 + Math.random() * 0.3
                }}
              />
            ))}
          </div>
          <div className="absolute bottom-1 text-white/30 text-[6px] tracking-wider ml-2">
            {profile.studentId}
          </div>
        </div>
      </div>
      
      {/* Contact Info */}
      <div className="absolute bottom-4 right-4 text-right">
        <div className="text-white/40 text-xs tracking-widest">FINANCE OFFICE</div>
        <div className="text-white text-xs">finance@uoh.edu.so</div>
        <div className="text-white/60 text-xs mt-1 tracking-widest">+252 63 000 0000</div>
      </div>
      
      {/* Verification Seal */}
      <div className="absolute top-4 right-4">
        <div className="relative">
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.1))',
              border: '1px solid rgba(34, 197, 94, 0.3)'
            }}
          >
            <Verified size={14} className="text-green-400" />
          </div>
        </div>
      </div>
    </div>
  );
}