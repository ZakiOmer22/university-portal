/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useState, useEffect, useRef, type ComponentType, type SVGProps } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import html2canvas from 'html2canvas';
import {
  User, Mail, Phone, MapPin, Users, Shield, Clock,
  Download, Edit, Camera, QrCode, BookOpen, GraduationCap,
  Calendar, IdCard, School, Award, BookText, Building,
  CreditCard, BarChart3, Settings, ShieldCheck, Copy,
  Eye, EyeOff, Share2, CheckCircle, Loader2, Lock, Globe,
  Scan, Smartphone, Zap, Star, Crown, Sparkles, Check, Verified,
  Printer, SmartphoneIcon, CreditCardIcon, Barcode, Fingerprint,
  Shield as ShieldIcon, Key, Radio, Wifi, Cpu, Activity
} from "lucide-react";

interface Student {
  id: string;
  name: string;
  grade?: string;
  studentId: string;
  program: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  semester: string;
}

interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  profilePicture?: string;
  role: "student" | "parent" | "teacher" | "admin";
  userId: string;
  joinDate: string;
  lastLogin: string;
  studentId?: string;
  program?: string;
  semester?: number;
  creditLeft?: number;
  linkedStudents?: Student[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  department?: string;
  courses?: Course[];
  employeeId?: string;
  adminLevel?: "super" | "academic" | "financial";
  permissions?: string[];
  badges?: string[];
}

export default function ProfilePage() {
  const router = useRouter();
  const idCardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showQR, setShowQR] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [cardView, setCardView] = useState<"front" | "back">("front");
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const [showCardEffects, setShowCardEffects] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<"png" | "pdf">("png");

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<ProfileData | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "idcard" | "profile" | "academic" | "emergency" | "status" | "settings"
  >("idcard");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ProfileData | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      console.log("Stored user from localStorage:", storedUser); // Debug log
      
      if (!storedUser) {
        router.push("/auth/login");
        return;
      }
      try {
        const userData = JSON.parse(storedUser);
        console.log("Parsed user data:", userData); // Debug log
        
        setUser(userData);

        // Try to extract actual user data from the stored object
        const loadedProfile = generateProfileDataFromStored(userData);
        console.log("Generated profile:", loadedProfile); // Debug log
        
        setProfile(loadedProfile);
        setForm(loadedProfile);
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        // Try alternative parsing or show demo data
        const demoProfile = generateDemoProfileData();
        setUser(demoProfile);
        setProfile(demoProfile);
        setForm(demoProfile);
      } finally {
        setLoading(false);
      }
    }
  }, [router]);

  // Function to extract data from the stored user object
    function generateProfileDataFromStored(storedData: unknown): ProfileData {
      console.log("Raw stored data structure:", storedData);
      
      // Narrow unknown to a record so we can safely access keys
      const sd = storedData as Record<string, unknown>;
      const actualUserData = (sd?.user ?? sd?.data ?? sd) as Record<string, unknown>;
      
      // Extract fields with fallbacks (use type assertions to specific primitives)
      const fullName = (actualUserData["name"] as string) || (actualUserData["fullName"] as string) || (actualUserData["username"] as string) || "User Name";
      const email = (actualUserData["email"] as string) || "user@university.edu";
      const phone = (actualUserData["phone"] as string) || (actualUserData["phoneNumber"] as string) || "+252 63 123 4567";
      const address = (actualUserData["address"] as string) || (actualUserData["location"] as string) || "Hargeisa, Somaliland";
      const role = ((actualUserData["role"] as string) || (actualUserData["type"] as string) || "student") as "student" | "parent" | "teacher" | "admin";
      
      // Generate realistic data based on role
      const baseProfile: ProfileData = {
        fullName,
        email,
        phone,
        address,
        profilePicture: (actualUserData["profilePicture"] as string) || (actualUserData["avatar"] as string) || "/default-avatar.png",
        role,
        userId: (actualUserData["id"] as string) || (actualUserData["userId"] as string) || `UOH-${Date.now().toString().slice(-6)}`,
        joinDate: (actualUserData["createdAt"] as string) || (actualUserData["joinDate"] as string) || new Date().toISOString(),
        lastLogin: (actualUserData["lastLogin"] as string) || (actualUserData["updatedAt"] as string) || new Date().toISOString(),
        badges: ["Active Member", "Verified"]
      };
  
      // Add role-specific data
      switch (role) {
        case "student":
          return {
            ...baseProfile,
            studentId: (actualUserData["studentId"] as string) || `STU-${Date.now().toString().slice(-6)}`,
            program: (actualUserData["program"] as string) || (actualUserData["major"] as string) || "Computer Science",
            semester: (actualUserData["semester"] as number) || (actualUserData["year"] as number) || 3,
            creditLeft: (actualUserData["credits"] as number) || (actualUserData["creditHours"] as number) || 12,
            badges: [...(baseProfile.badges || []), "Current Student"]
          };
        case "parent":
          return {
            ...baseProfile,
            linkedStudents: (actualUserData["children"] as Student[] | undefined) || (actualUserData["students"] as Student[] | undefined) || [
              { id: "s1", name: "Ahmed Mohamed", grade: "Grade 10", studentId: "STU-2024-001", program: "Science Program" },
              { id: "s2", name: "Aisha Mohamed", grade: "Grade 8", studentId: "STU-2024-002", program: "Arts Program" }
            ],
            emergencyContactName: (actualUserData["emergencyContact"] as string) || "Mohamed Ali",
            emergencyContactPhone: (actualUserData["emergencyPhone"] as string) || "+252 63 987 6543",
            badges: [...(baseProfile.badges || []), "Verified Parent"]
          };
        case "teacher":
          return {
            ...baseProfile,
            department: (actualUserData["department"] as string) || (actualUserData["faculty"] as string) || "Computer Science Department",
            employeeId: (actualUserData["employeeId"] as string) || (actualUserData["staffId"] as string) || `EMP-TCH-${Date.now().toString().slice(-6)}`,
            courses: (actualUserData["courses"] as Course[] | undefined) || (actualUserData["subjects"] as Course[] | undefined) || [
              { id: "c1", name: "Introduction to Programming", code: "CS101", semester: "Fall 2024" },
              { id: "c2", name: "Data Structures", code: "CS201", semester: "Spring 2024" }
            ],
            badges: [...(baseProfile.badges || []), "Faculty Member"]
          };
        case "admin":
          return {
            ...baseProfile,
            adminLevel: (actualUserData["adminLevel"] as "super" | "academic" | "financial") || "academic",
            permissions: (actualUserData["permissions"] as string[] | undefined) || (actualUserData["roles"] as string[] | undefined) || ["user_management", "academic_records"],
            employeeId: (actualUserData["employeeId"] as string) || (actualUserData["staffId"] as string) || `EMP-ADM-${Date.now().toString().slice(-6)}`,
            badges: [...(baseProfile.badges || []), "Administrator"]
          };
        default:
          return baseProfile;
      }
    }

  // Function to generate demo data if no user is found
  function generateDemoProfileData(): ProfileData {
    const demoName = "Demo User";
    const demoEmail = "demo@university.edu";
    
    return {
      fullName: demoName,
      email: demoEmail,
      phone: "+252 63 000 0000",
      address: "Hargeisa, Somaliland",
      profilePicture: "/default-avatar.png",
      role: "student",
      userId: "DEMO-001",
      joinDate: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      studentId: "STU-DEMO-001",
      program: "Computer Science",
      semester: 3,
      creditLeft: 12,
      badges: ["Demo Account", "Active"]
    };
  }

  const onChange = (field: keyof ProfileData, value: string) => {
    if (!form) return;
    setForm({ ...form, [field]: value });
  };

  const onProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const saveChanges = () => {
    if (form) {
      setProfile(form);
      setEditMode(false);
      setUploadPreview(null);
      // Save the updated profile to localStorage
      localStorage.setItem("userProfile", JSON.stringify(form));
    }
  };

  const cancelEdit = () => {
    setForm(profile);
    setEditMode(false);
    setUploadPreview(null);
  };

  const downloadIDCard = async () => {
    if (idCardRef.current === null) return;
    
    setIsDownloading(true);
    try {
      // Create a clone of the card element to avoid modifying the original
      const originalCard = idCardRef.current;
      const clone = originalCard.cloneNode(true) as HTMLDivElement;
      
      // Remove any problematic CSS classes that might contain oklch
      clone.classList.remove('bg-gradient-to-br');
      clone.classList.remove('bg-gradient-to-r');
      clone.classList.remove('bg-gradient-to-tr');
      
      // Set inline styles with standard CSS colors
      clone.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)';
      clone.style.border = '1px solid rgba(255, 255, 255, 0.3)';
      
      // Apply similar fixes to child elements
      const allElements = clone.querySelectorAll('*');
      allElements.forEach((el: Element) => {
        if (el instanceof HTMLElement) {
          // Remove gradient classes
          el.classList.remove('bg-gradient-to-br');
          el.classList.remove('bg-gradient-to-r');
          el.classList.remove('bg-gradient-to-tr');
          el.classList.remove('bg-gradient-to-b');
          
          // Check for specific problematic elements
          const computedStyle = window.getComputedStyle(el);
          const bg = computedStyle.background || computedStyle.backgroundColor;
          
          if (bg && bg.includes('oklch')) {
            // Replace with standard colors
            if (el.classList.contains('from-blue-600') || el.classList.contains('to-cyan-600')) {
              el.style.background = 'linear-gradient(to right, #2563eb, #0891b2)';
            } else if (el.classList.contains('from-purple-600') || el.classList.contains('to-pink-600')) {
              el.style.background = 'linear-gradient(to right, #9333ea, #db2777)';
            } else if (el.classList.contains('from-green-600') || el.classList.contains('to-emerald-600')) {
              el.style.background = 'linear-gradient(to right, #16a34a, #059669)';
            } else if (el.classList.contains('from-amber-600') || el.classList.contains('to-orange-600')) {
              el.style.background = 'linear-gradient(to right, #d97706, #ea580c)';
            } else if (el.classList.contains('from-blue-500') || el.classList.contains('to-purple-700')) {
              el.style.background = 'linear-gradient(to bottom right, #3b82f6, #7c3aed)';
            } else if (el.classList.contains('from-green-500') || el.classList.contains('to-emerald-600')) {
              el.style.background = 'linear-gradient(to bottom right, #22c55e, #059669)';
            } else {
              el.style.background = 'transparent';
            }
          }
        }
      });
      
      // Position the clone off-screen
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

      // Remove the clone
      document.body.removeChild(clone);

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `${profile?.fullName.replace(/\s+/g, '_')}_Digital_ID.${downloadFormat}`;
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

  const shareCard = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.fullName}'s Digital University ID`,
          text: 'Check out my official digital university ID card from University of Hargeisa!',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Sharing cancelled:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      });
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case "student": return "bg-gradient-to-r from-blue-500 to-blue-600";
      case "parent": return "bg-gradient-to-r from-green-500 to-green-600";
      case "teacher": return "bg-gradient-to-r from-purple-500 to-purple-600";
      case "admin": return "bg-gradient-to-r from-red-500 to-red-600";
      default: return "bg-gradient-to-r from-gray-500 to-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile || !form) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Shield size={24} className="text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Required</h2>
            <p className="text-gray-600 mb-6">No profile data found. Please log in again.</p>
            <Button onClick={() => router.push("/auth/login")} className="w-full">
              Go to Login
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Virtual ID Card Hero Section */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 blur-3xl rounded-3xl" />
          
          <Card className="relative p-8 rounded-3xl shadow-2xl border-0 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* ID Card Preview - Large & Centered */}
              <div className="lg:w-1/2 flex flex-col items-center justify-center">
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
                            <div className="relative w-[400px] h-[250px]">
                              <PremiumIDCardFront profile={profile} showQR={showQR} showEffects={showCardEffects} />
                            </div>
                          ) : (
                            <div className="relative w-[400px] h-[250px]">
                              <PremiumIDCardBack profile={profile} />
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Click to flip card</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  
                  {/* Floating badges */}
                  <div className="absolute -top-4 -right-4 z-10">
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg animate-pulse">
                      <Sparkles size={12} className="mr-1" />
                      DIGITAL
                    </Badge>
                  </div>
                  <div className="absolute -bottom-4 -left-4 z-10">
                    <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0 shadow-lg">
                      <ShieldCheck size={12} className="mr-1" />
                      SECURE
                    </Badge>
                  </div>
                </div>

                {/* Card View Indicator */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${cardView === "front" ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
                    <span className="text-sm text-white/70">Front</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${cardView === "back" ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
                    <span className="text-sm text-white/70">Back</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={flipCard}
                    className="text-white/70 hover:text-white"
                  >
                    Flip Card
                  </Button>
                </div>
              </div>

              {/* Card Controls & Info */}
              <div className="lg:w-1/2">
                <div className="mb-6">
                  <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <IdCard className="text-cyan-400" size={32} />
                    Digital University ID
                  </h1>
                  <p className="text-white/70">
                    Your official digital identification for the University of Hargeisa
                  </p>
                </div>

                {/* Action Buttons - MADE MORE VISIBLE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                  <Button
                    onClick={downloadIDCard}
                    disabled={isDownloading}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white h-12 text-base gap-3 shadow-lg border-2 border-white/30"
                    size="lg"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        <span className="font-bold">DOWNLOADING...</span>
                      </>
                    ) : (
                      <>
                        <Download size={20} />
                        <span className="font-bold">DOWNLOAD HD</span>
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={shareCard}
                    variant="default"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white h-12 text-base gap-3 shadow-lg border-2 border-white/30"
                    size="lg"
                  >
                    <Share2 size={20} />
                    <span className="font-bold">SHARE CARD</span>
                  </Button>
                  
                  <Button
                    onClick={() => copyToClipboard(getIDNumber(profile))}
                    variant="default"
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-12 text-base gap-3 shadow-lg border-2 border-white/30"
                    size="lg"
                  >
                    {copySuccess ? <CheckCircle size={20} /> : <Copy size={20} />}
                    <span className="font-bold">{copySuccess ? "COPIED!" : "COPY ID"}</span>
                  </Button>
                  
                  <Button
                    onClick={() => window.print()}
                    variant="default"
                    className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white h-12 text-base gap-3 shadow-lg border-2 border-white/30"
                    size="lg"
                  >
                    <Printer size={20} />
                    <span className="font-bold">PRINT</span>
                  </Button>
                </div>

                {/* Download Format Selector */}
                <div className="mb-6">
                  <Label className="text-white/80 mb-2 block text-lg font-semibold">Download Format</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={downloadFormat === "png" ? "default" : "outline"}
                      onClick={() => setDownloadFormat("png")}
                      size="sm"
                      className={downloadFormat === "png" ? "bg-white text-slate-900 font-bold" : "border-white/30 text-white bg-white/10 hover:bg-white/20"}
                    >
                      PNG (High Quality)
                    </Button>
                    <Button
                      variant={downloadFormat === "pdf" ? "default" : "outline"}
                      onClick={() => setDownloadFormat("pdf")}
                      size="sm"
                      className={downloadFormat === "pdf" ? "bg-white text-slate-900 font-bold" : "border-white/30 text-white bg-white/10 hover:bg-white/20"}
                    >
                      PDF (Printable)
                    </Button>
                  </div>
                </div>

                {/* Card Settings */}
                <Card className="bg-white/10 backdrop-blur-sm border-white/30 p-6 mb-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2 text-lg">
                    <Settings size={20} />
                    Card Settings
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="qr-toggle" className="text-white/90 flex items-center gap-2 font-medium">
                        <QrCode size={18} />
                        QR Code Display
                      </Label>
                      <Switch
                        id="qr-toggle"
                        checked={showQR}
                        onCheckedChange={setShowQR}
                        className="data-[state=checked]:bg-cyan-500 h-6 w-11"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="effects-toggle" className="text-white/90 flex items-center gap-2 font-medium">
                        <Sparkles size={18} />
                        3D Effects
                      </Label>
                      <Switch
                        id="effects-toggle"
                        checked={showCardEffects}
                        onCheckedChange={setShowCardEffects}
                        className="data-[state=checked]:bg-purple-500 h-6 w-11"
                      />
                    </div>
                  </div>
                </Card>

                {/* Card Status */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="bg-white/10 border-white/20 p-4 hover:bg-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500/30 rounded-lg flex items-center justify-center">
                        <CheckCircle size={20} className="text-green-300" />
                      </div>
                      <div>
                        <p className="text-white/70 text-sm">Status</p>
                        <p className="text-white font-bold">Active</p>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="bg-white/10 border-white/20 p-4 hover:bg-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500/30 rounded-lg flex items-center justify-center">
                        <Calendar size={20} className="text-blue-300" />
                      </div>
                      <div>
                        <p className="text-white/70 text-sm">Expires</p>
                        <p className="text-white font-bold">Dec 2025</p>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-white/10 border-white/20 p-4 hover:bg-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-500/30 rounded-lg flex items-center justify-center">
                        <Activity size={20} className="text-amber-300" />
                      </div>
                      <div>
                        <p className="text-white/70 text-sm">Last Used</p>
                        <p className="text-white font-bold">Today</p>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-white/10 border-white/20 p-4 hover:bg-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-500/30 rounded-lg flex items-center justify-center">
                        <ShieldIcon size={20} className="text-purple-300" />
                      </div>
                      <div>
                        <p className="text-white/70 text-sm">Level</p>
                        <p className="text-white font-bold">Premium</p>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* ID Card Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 border border-blue-200 hover:border-blue-300 transition-all hover:shadow-lg hover:scale-[1.02]">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mb-4">
                <Scan size={28} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Quick Scan Access</h3>
              <p className="text-gray-600 text-sm">Present QR code for instant verification</p>
            </div>
          </Card>
          
          <Card className="p-6 border border-green-200 hover:border-green-300 transition-all hover:shadow-lg hover:scale-[1.02]">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center mb-4">
                <Lock size={28} className="text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Secure & Encrypted</h3>
              <p className="text-gray-600 text-sm">Military-grade security protocols</p>
            </div>
          </Card>
          
          <Card className="p-6 border border-purple-200 hover:border-purple-300 transition-all hover:shadow-lg hover:scale-[1.02]">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center mb-4">
                <Smartphone size={28} className="text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Mobile Wallet</h3>
              <p className="text-gray-600 text-sm">Add to Apple Wallet/Google Pay</p>
            </div>
          </Card>
          
          <Card className="p-6 border border-amber-200 hover:border-amber-300 transition-all hover:shadow-lg hover:scale-[1.02]">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl flex items-center justify-center mb-4">
                <Globe size={28} className="text-amber-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Global Access</h3>
              <p className="text-gray-600 text-sm">Works anywhere, 24/7 access</p>
            </div>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Summary */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 rounded-2xl shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-gray-200">
                    <img
                      src={uploadPreview || profile.profilePicture || "/default-avatar.png"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/default-avatar.png";
                        e.currentTarget.onerror = null;
                      }}
                    />
                  </div>
                  {editMode && (
                    <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition-colors">
                      <Camera size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={onProfilePicChange}
                      />
                    </label>
                  )}
                </div>
                
                <h2 className="text-xl font-bold text-gray-900 mb-1">{profile.fullName}</h2>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium text-white ${getRoleColor(profile.role)} mb-3`}>
                  {getRoleIcon(profile.role)}
                  {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                </div>
                
                <div className="space-y-3 w-full">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail size={16} className="text-gray-500" />
                    <span className="text-sm text-gray-700">{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone size={16} className="text-gray-500" />
                    <span className="text-sm text-gray-700">{profile.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <MapPin size={16} className="text-gray-500" />
                    <span className="text-sm text-gray-700">{profile.address}</span>
                  </div>
                </div>
                
                <div className="mt-6 w-full">
                  {!editMode ? (
                    <Button
                      onClick={() => setEditMode(true)}
                      className="w-full"
                      variant="outline"
                    >
                      <Edit size={16} className="mr-2" />
                      Edit Profile
                    </Button>
                  ) : (
                    <div className="flex gap-2 w-full">
                      <Button variant="outline" onClick={cancelEdit} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={saveChanges} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                        Save Changes
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Badges Section */}
            <Card className="p-6 rounded-2xl shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Award size={20} className="text-amber-600" />
                Achievements & Badges
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.badges?.map((badge, index) => (
                  <Badge key={index} variant="secondary" className="bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700">
                    {badge}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column - Tabs Content */}
          <div className="lg:col-span-2">
            <Card className="p-6 rounded-2xl shadow-sm">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as never)} className="w-full">
                <TabsList className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6 bg-gray-100/50">
                  <TabsTrigger value="idcard" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <IdCard size={16} />
                    <span className="hidden sm:inline">ID Card</span>
                  </TabsTrigger>
                  <TabsTrigger value="profile" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <User size={16} />
                    <span className="hidden sm:inline">Profile</span>
                  </TabsTrigger>
                  <TabsTrigger value="academic" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <BookOpen size={16} />
                    <span className="hidden sm:inline">Academic</span>
                  </TabsTrigger>
                  <TabsTrigger value="emergency" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <Shield size={16} />
                    <span className="hidden sm:inline">Emergency</span>
                  </TabsTrigger>
                  <TabsTrigger value="status" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <Activity size={16} />
                    <span className="hidden sm:inline">Status</span>
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-white">
                    <Settings size={16} />
                    <span className="hidden sm:inline">Settings</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="idcard" className="space-y-6 mt-0">
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <IdCard size={40} className="text-indigo-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Digital Identity</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                      This digital ID card serves as your official identification across all University of Hargeisa facilities. 
                      Use it for campus access, library services, exams, events, and administrative processes.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                      <Card className="p-4 text-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <Building size={24} className="text-blue-600" />
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">Campus Access</h4>
                        <p className="text-gray-600 text-sm">Buildings, labs, and facilities</p>
                      </Card>
                      
                      <Card className="p-4 text-center">
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <BookText size={24} className="text-green-600" />
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">Library Services</h4>
                        <p className="text-gray-600 text-sm">Borrow books and resources</p>
                      </Card>
                      
                      <Card className="p-4 text-center">
                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <GraduationCap size={24} className="text-purple-600" />
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">Exams & Events</h4>
                        <p className="text-gray-600 text-sm">Verification for all activities</p>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="profile" className="space-y-6 mt-0">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <User className="text-indigo-600" />
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field
                      label="Full Name"
                      icon={User}
                      editMode={editMode}
                      value={form.fullName}
                      onChange={(v) => onChange("fullName", v)}
                    />
                    <Field
                      label="Email"
                      icon={Mail}
                      editMode={editMode}
                      type="email"
                      value={form.email}
                      onChange={(v) => onChange("email", v)}
                    />
                    <Field
                      label="Phone"
                      icon={Phone}
                      editMode={editMode}
                      value={form.phone}
                      onChange={(v) => onChange("phone", v)}
                    />
                    <Field
                      label="Address"
                      icon={MapPin}
                      editMode={editMode}
                      multiline
                      value={form.address}
                      onChange={(v) => onChange("address", v)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="academic" className="space-y-6 mt-0">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <BookOpen className="text-indigo-600" />
                    {getAcademicTitle(profile.role)}
                  </h2>
                  {renderAcademicContent(profile)}
                </TabsContent>

                <TabsContent value="emergency" className="space-y-6 mt-0">
                  <div className="max-w-2xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                      <Shield className="text-indigo-600" />
                      Emergency Contact
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Field
                        label="Emergency Contact Name"
                        editMode={editMode}
                        value={form.emergencyContactName || ""}
                        onChange={(v) => onChange("emergencyContactName", v)}
                      />
                      <Field
                        label="Emergency Contact Phone"
                        editMode={editMode}
                        value={form.emergencyContactPhone || ""}
                        onChange={(v) => onChange("emergencyContactPhone", v)}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="status" className="space-y-6 mt-0">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Activity className="text-indigo-600" />
                    Account Status
                  </h2>
                  {renderStatusContent(profile)}
                </TabsContent>

                <TabsContent value="settings" className="space-y-6 mt-0">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Settings className="text-indigo-600" />
                    Account Settings
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6 border border-gray-200 hover:border-indigo-200 transition-colors">
                      <h3 className="font-semibold text-gray-900 mb-2">Privacy Settings</h3>
                      <p className="text-gray-600 text-sm mb-4">Manage your privacy preferences and data sharing settings.</p>
                      <Button variant="outline" size="sm">Configure</Button>
                    </Card>
                    <Card className="p-6 border border-gray-200 hover:border-indigo-200 transition-colors">
                      <h3 className="font-semibold text-gray-900 mb-2">Notification Preferences</h3>
                      <p className="text-gray-600 text-sm mb-4">Control how and when you receive notifications.</p>
                      <Button variant="outline" size="sm">Configure</Button>
                    </Card>
                    <Card className="p-6 border border-gray-200 hover:border-indigo-200 transition-colors">
                      <h3 className="font-semibold text-gray-900 mb-2">Security Settings</h3>
                      <p className="text-gray-600 text-sm mb-4">Manage two-factor authentication and security alerts.</p>
                      <Button variant="outline" size="sm">Configure</Button>
                    </Card>
                    <Card className="p-6 border border-gray-200 hover:border-indigo-200 transition-colors">
                      <h3 className="font-semibold text-gray-900 mb-2">Data & Storage</h3>
                      <p className="text-gray-600 text-sm mb-4">Manage your data usage and storage preferences.</p>
                      <Button variant="outline" size="sm">Configure</Button>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Premium Front ID Card Component - FIXED for html2canvas
function PremiumIDCardFront({ profile, showQR, showEffects }: { profile: ProfileData; showQR: boolean; showEffects: boolean }) {
  const idNumber = getIDNumber(profile);
  const shortIdNumber = idNumber.length > 8 ? idNumber.slice(-8) : idNumber;
  
  return (
    <div 
      className="relative w-full h-full rounded-3xl overflow-hidden border border-white/30 shadow-2xl p-6"
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)'
      }}
    >
      {/* Holographic Strip */}
      <div 
        className="absolute top-0 left-0 right-0 h-2 animate-pulse"
        style={{
          background: 'linear-gradient(to right, transparent, rgba(34, 211, 238, 0.6), transparent)'
        }}
      />
      
      {/* University Logo & Header - PUSHED UP */}
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)'
            }}
          >
            <div className="text-white font-bold text-xs text-center">
              <div>UOH</div>
              <div className="text-[8px]">EST. 2000</div>
            </div>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight tracking-wide">
              UNIVERSITY OF<br />HARGEISA
            </h2>
            <p className="text-white/60 text-xs tracking-widest">DIGITAL ID CARD</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-xs text-white/40 tracking-widest">VALID THROUGH</div>
          <div className="text-sm font-bold text-white tracking-wider">12/2025</div>
        </div>
      </div>
      
      {/* Profile Section - PUSHED DOWN */}
      <div className="flex items-center gap-4 mb-8 mt-4">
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
              onError={(e) => {
                e.currentTarget.src = "/default-avatar.png";
                e.currentTarget.onerror = null;
              }}
            />
          </div>
          <div 
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #059669 100%)'
            }}
          >
            <Verified size={10} className="text-white" />
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-1 leading-tight tracking-wide uppercase">
            {profile.fullName.split(' ')[0] || "USER"}
          </h3>
          <h3 className="text-lg font-bold text-white mb-2 leading-tight tracking-wide uppercase">
            {profile.fullName.split(' ').slice(1).join(' ') || "NAME"}
          </h3>
          <div className="flex items-center gap-2">
            <div 
              className="px-2 py-1 rounded-full text-xs font-bold text-white tracking-wider"
              style={{
                background: 'linear-gradient(to right, #2563eb, #0891b2)'
              }}
            >
              {getRoleDisplay(profile.role)}
            </div>
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse delay-100" />
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse delay-200" />
            </div>
          </div>
        </div>
      </div>
      
      {/* ID Number - PUSHED DOWN FURTHER */}
      <div className="mb-6">
        <div className="text-white/50 text-xs mb-1 tracking-widest">ID NUMBER</div>
        <div className="text-xl font-mono font-bold text-white tracking-wider">
          {shortIdNumber}
        </div>
      </div>
      
      {/* Additional Info - ADDED BELOW ID NUMBER */}
      <div className="mb-2">
        <div className="text-white/50 text-xs mb-1 tracking-widest">PROGRAM</div>
        <div className="text-sm font-semibold text-white tracking-wide">
          {profile.program || "COMPUTER SCIENCE"}
        </div>
      </div>
      
      {/* QR Code - ADJUSTED POSITION */}
      {showQR && (
        <div className="absolute bottom-8 right-6">
          <div className="relative">
            <div className="bg-white p-2 rounded-xl shadow-lg">
              <div 
                className="w-14 h-14 rounded-lg flex items-center justify-center"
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
                backgroundColor: '#fbbf24'
              }}
            />
          </div>
        </div>
      )}
      
      {/* Security Features - PUSHED TO BOTTOM */}
      <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between">
        <div className="text-xs text-white/40 tracking-widest">SECURE • VERIFIED</div>
        <div className="flex gap-1">
          <ShieldCheck size={10} className="text-white/60" />
          <Fingerprint size={10} className="text-white/60" />
          <Key size={10} className="text-white/60" />
        </div>
      </div>
    </div>
  );
}

// Premium Back ID Card Component - FIXED for html2canvas
function PremiumIDCardBack({ profile }: { profile: ProfileData }) {
  return (
    <div 
      className="relative w-full h-full rounded-3xl overflow-hidden border border-white/30 shadow-2xl p-6"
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
          className="h-full w-full animate-pulse"
          style={{
            background: 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.05), transparent)'
          }}
        />
      </div>
      
      {/* Signature Strip */}
      <div className="mt-12 mb-4">
        <div className="text-white/40 text-xs mb-2 tracking-widest">AUTHORIZED SIGNATURE</div>
        <div 
          className="h-8 rounded flex items-center justify-center relative overflow-hidden"
          style={{
            background: 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.1), transparent)'
          }}
        >
          <div className="relative text-white/20 font-signature text-lg italic">
            {profile.fullName.split(' ').map(name => name[0]).join('') || "UN"}
          </div>
        </div>
        <div className="text-white/60 text-xs mt-1 text-right tracking-widest">UNIVERSITY REGISTRAR</div>
      </div>
      
      {/* Contact Info */}
      <div className="mb-4">
        <div className="text-white/40 text-xs mb-1 tracking-widest">EMERGENCY CONTACT</div>
        <div className="text-white text-sm font-mono">+252 63 000 0000</div>
        <div className="text-white/60 text-xs mt-1">SECURITY HOTLINE</div>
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
            {getIDNumber(profile)}
          </div>
        </div>
      </div>
      
      {/* University Info */}
      <div className="absolute bottom-4 right-4 text-right">
        <div className="text-white/40 text-xs tracking-widest">ISSUED BY</div>
        <div className="text-white text-sm font-semibold tracking-wide">UOH ID SYSTEM</div>
        <div className="text-white/60 text-xs mt-1 tracking-widest">
          {new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          }).toUpperCase()}
        </div>
      </div>
    </div>
  );
}

// Field Component
interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  editMode: boolean;
  type?: "text" | "email" | "tel";
  multiline?: boolean;
  icon?: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
}

function Field({ label, value, onChange, editMode, type = "text", multiline = false, icon: Icon }: FieldProps) {
  if (editMode) {
    if (multiline) {
      return (
        <div className="space-y-2">
          <label className="block font-medium text-gray-900 flex items-center gap-2">
            {Icon && <Icon size={18} className="text-indigo-600" />}
            {label}
          </label>
          <Textarea
            rows={3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
          />
        </div>
      );
    }
    return (
      <div className="space-y-2">
        <label className="block font-medium text-gray-900 flex items-center gap-2">
          {Icon && <Icon size={18} className="text-indigo-600" />}
          {label}
        </label>
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
        />
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl border border-gray-200 hover:border-indigo-200 transition-all duration-200 bg-gray-50/50 hover:bg-gray-50">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon size={20} className="text-indigo-600" />
          </div>
        )}
        <div className="flex-1">
          <p className="text-gray-600 font-medium text-sm">{label}</p>
          <p className="mt-1 text-gray-900 font-medium truncate">{value || "-"}</p>
        </div>
      </div>
    </div>
  );
}

// Helper Functions
function getRoleIcon(role: string) {
  switch (role) {
    case "student": return <GraduationCap size={16} />;
    case "parent": return <Users size={16} />;
    case "teacher": return <BookText size={16} />;
    case "admin": return <Settings size={16} />;
    default: return <User size={16} />;
  }
}

function getAcademicTitle(role: string) {
  switch (role) {
    case "student": return "Academic Information";
    case "parent": return "Linked Students";
    case "teacher": return "Teaching Information";
    case "admin": return "Administration Panel";
    default: return "Academic Information";
  }
}

function renderAcademicContent(profile: ProfileData) {
  switch (profile.role) {
    case "student":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 border border-blue-200 hover:border-blue-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <CreditCard className="text-blue-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Student ID</h3>
                <p className="text-blue-600 font-mono">{profile.studentId}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border border-green-200 hover:border-green-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <BookOpen className="text-green-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Program</h3>
                <p className="text-green-600">{profile.program}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border border-purple-200 hover:border-purple-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="text-purple-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Semester</h3>
                <p className="text-purple-600">Semester {profile.semester}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border border-orange-200 hover:border-orange-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Award className="text-orange-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Credits Left</h3>
                <p className="text-orange-600">{profile.creditLeft} credits</p>
              </div>
            </div>
          </Card>
        </div>
      );

    case "parent":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {profile.linkedStudents?.map((student) => (
            <Card key={student.id} className="p-6 hover:shadow-lg transition-all duration-200 border border-green-100">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{student.name}</h3>
                  <p className="text-gray-600">{student.grade}</p>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  {student.studentId}
                </Badge>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} />
                  <span>{student.program}</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" size="sm">
                View Academic Progress
              </Button>
            </Card>
          ))}
        </div>
      );

    case "teacher":
      return (
        <div className="space-y-6">
          <Card className="p-6 border border-purple-200 hover:border-purple-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Building className="text-purple-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Department</h3>
                <p className="text-purple-600">{profile.department}</p>
              </div>
            </div>
          </Card>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Assigned Courses</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile.courses?.map((course) => (
                <Card key={course.id} className="p-4 border border-gray-200 hover:border-purple-200 transition-all hover:shadow-md">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-gray-900">{course.name}</h4>
                    <Badge variant="secondary">{course.code}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">{course.semester}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      );

    case "admin":
      return (
        <div className="space-y-6">
          <Card className="p-6 border border-red-200 hover:border-red-300 transition-all hover:shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Settings className="text-red-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Admin Level</h3>
                <p className="text-red-600 capitalize">{profile.adminLevel} Administrator</p>
              </div>
            </div>
          </Card>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Permissions</h3>
            <div className="flex flex-wrap gap-2">
              {profile.permissions?.map((permission) => (
                <Badge key={permission} variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-200">
                  {permission.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      );

    default:
      return <p className="text-gray-600">No academic information available.</p>;
  }
}

function renderStatusContent(profile: ProfileData) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="p-6 border border-green-200 hover:border-green-300 transition-all hover:shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <CheckCircle className="text-green-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Account Status</h3>
            <p className="text-green-600 font-medium">Active</p>
          </div>
        </div>
        <p className="text-gray-600 text-sm mt-2">Your account is in good standing with full access to all features.</p>
      </Card>

      <Card className="p-6 border border-blue-200 hover:border-blue-300 transition-all hover:shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Calendar className="text-blue-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Member Since</h3>
            <p className="text-blue-600 font-medium">{new Date(profile.joinDate).toLocaleDateString()}</p>
          </div>
        </div>
        <p className="text-gray-600 text-sm mt-2">Thank you for being part of our educational community.</p>
      </Card>

      <Card className="p-6 border border-purple-200 hover:border-purple-300 transition-all hover:shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <Clock className="text-purple-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Last Login</h3>
            <p className="text-purple-600 font-medium">{new Date(profile.lastLogin).toLocaleString()}</p>
          </div>
        </div>
        <p className="text-gray-600 text-sm mt-2">Your most recent access to the system.</p>
      </Card>

      <Card className="p-6 border border-orange-200 hover:border-orange-300 transition-all hover:shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
            <User className="text-orange-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">User ID</h3>
            <p className="text-orange-600 font-mono">{profile.userId}</p>
          </div>
        </div>
        <p className="text-gray-600 text-sm mt-2">Your unique identifier in the system.</p>
      </Card>
    </div>
  );
}

function getRoleDisplay(role: string) {
  switch (role) {
    case "student": return "STUDENT";
    case "parent": return "PARENT/GUARDIAN";
    case "teacher": return "FACULTY MEMBER";
    case "admin": return "ADMINISTRATOR";
    default: return "MEMBER";
  }
}

function getIDNumber(profile: ProfileData) {
  switch (profile.role) {
    case "student": return profile.studentId || profile.userId;
    case "teacher": return profile.employeeId || profile.userId;
    case "admin": return profile.employeeId || profile.userId;
    case "parent": return profile.userId;
    default: return profile.userId;
  }
}