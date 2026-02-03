"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, MapPin, Calendar, User, BookOpen, GraduationCap, IdCard, RefreshCw, CreditCard, Shield, Barcode, QrCode } from "lucide-react";
import { getDownloadURL, getStorage, ref } from "firebase/storage";
import { app } from "@/lib/firebaseClient";

interface Student {
    id: string;
    fullName: string;
    email: string;
    studentId: string;
    universityId: string;
    department: string;
    program: string;
    academicYear: string;
    enrollmentDate: string;
    gpa: number;
    standing: string;
    attendancePercentage: number;
    semesterProgress: number;
    phone?: string;
    address?: string;
    dob?: string;
    profilePicture?: string;
}
// Cache for profile images
const profileImageCache = new Map<string, string>();

export default function StudentIDCard({ student }: { student: Student }) {
    const [isFlipped, setIsFlipped] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
    // Function to get download URL from Firebase Storage
    const getProfileImageUrl = async (storagePathOrGsUrl: string, userId?: string): Promise<string | null> => {
        try {
            if (!storagePathOrGsUrl) return null;

            const cacheKey = userId ? `${userId}:${storagePathOrGsUrl}` : storagePathOrGsUrl;

            if (profileImageCache.has(cacheKey)) {
                return profileImageCache.get(cacheKey) || null;
            }

            const storage = getStorage(app);

            let path = storagePathOrGsUrl;
            if (storagePathOrGsUrl.startsWith('gs://')) {
                const match = storagePathOrGsUrl.match(/gs:\/\/[^\/]+\/(.+)/);
                if (match) {
                    path = match[1];
                }
            }

            const storageRef = ref(storage, path);
            const downloadURL = await getDownloadURL(storageRef);

            profileImageCache.set(cacheKey, downloadURL);
            return downloadURL;
        } catch (error) {
            console.error("Error getting profile image URL:", error);
            return null;
        }
    };
    const handleFlip = () => {
        if (isAnimating) return;

        setIsAnimating(true);
        setIsFlipped(!isFlipped);

        setTimeout(() => {
            setIsAnimating(false);
        }, 600);
    };
    // Load profile image
    useEffect(() => {
        const loadImage = async () => {
            if (!student) return;

            const profileImage = student.profilePicture;
            if (profileImage) {
                try {
                    const url = await getProfileImageUrl(profileImage, student.id);
                    if (url) {
                        setProfileImageUrl(url);
                    }
                } catch (error) {
                    console.error("Failed to load profile image:", error);
                }
            }
        };

        loadImage();
    }, [student]);

    const barcodeNumber = student.studentId.padEnd(16, '0').slice(0, 16);

    return (
        <div className="relative w-full h-[350px] group">
            {/* 3D Container */}
            <div className="relative w-full h-full transition-all duration-600 transform-style-3d">
                {/* Flip Button */}
                <button
                    onClick={handleFlip}
                    disabled={isAnimating}
                    className="absolute -top-10 right-0 z-30 flex items-center gap-2 px-3 py-1.5 bg-white text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all shadow-md border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <RefreshCw className={`w-4 h-4 transition-transform duration-300 ${isAnimating ? 'animate-spin' : ''}`} />
                    {isFlipped ? 'Show Front' : 'Show Back'}
                </button>

                {/* Card */}
                <div className={`absolute inset-0 w-full h-full transition-transform duration-600 ${isFlipped ? 'rotate-y-180' : ''} transform-style-3d`}>
                    {/* FRONT SIDE - IMPROVED DESIGN */}
                    <div className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden shadow-2xl border border-white/30">
                        {/* Front Background */}
                        <div className="relative h-full bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600">
                            {/* Decorative Elements */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-yellow-300"></div>
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-yellow-300"></div>

                            {/* Background Pattern */}
                            <div className="absolute inset-0 opacity-5">
                                <div className="absolute top-4 left-4 w-32 h-32 bg-white rounded-full"></div>
                                <div className="absolute bottom-4 right-4 w-24 h-24 bg-white rounded-full"></div>
                            </div>

                            {/* Content Grid */}
                            <div className="relative h-full p-6 grid grid-cols-3 gap-4">
                                {/* Left Column - University Info */}
                                <div className="col-span-2 space-y-4">
                                    {/* University Logo & Name */}
                                    <div className="flex items-center gap-3">
                                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 shadow-lg">
                                            <img
                                                src="/uoh.png"
                                                alt="University Logo"
                                                className="w-10 h-10"
                                                loading="lazy"
                                            />
                                        </div>
                                        <div>
                                            <div className="text-xs font-semibold text-white/90 tracking-wider">UNIVERSITY OF</div>
                                            <div className="text-lg font-bold text-white">HARGEISA</div>
                                        </div>
                                    </div>

                                    {/* Student Name - Large and Clear */}
                                    <div className="mt-4">
                                        <div className="text-xs text-white/80 tracking-wider mb-1">STUDENT NAME</div>
                                        <h2 className="text-xl font-bold text-white leading-tight">
                                            {student.fullName}
                                        </h2>
                                    </div>

                                    {/* Program Info */}
                                    <div className="mt-3">
                                        <div className="text-xs text-white/80 tracking-wider mb-1">PROGRAM</div>
                                        <p className="text-sm font-medium text-white/90 leading-snug">
                                            {student.program}
                                        </p>
                                    </div>

                                    {/* Department & Year */}
                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <div className="text-xs text-white/80 tracking-wider mb-1">DEPARTMENT</div>
                                            <div className="flex items-center gap-2">
                                                <BookOpen className="w-3 h-3 text-blue-200" />
                                                <span className="text-sm font-medium text-white">{student.department}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-white/80 tracking-wider mb-1">YEAR</div>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-3 h-3 text-blue-200" />
                                                <span className="text-sm font-medium text-white">{student.academicYear}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Photo & ID Info */}
                                <div className="space-y-4">
                                    {/* Student Photo Container */}
                                    <div className="relative left-15">
                                        <div className="absolute -inset-1 bg-gradient-to-r from-white/30 to-transparent rounded-xl blur-sm"></div>
                                        <div className="relative border-4 border-white/90 rounded-xl overflow-hidden w-24 h-28 shadow-2xl">
                                            {profileImageUrl ? (
                                                <Image
                                                    src={profileImageUrl}
                                                    alt="Student Profile"
                                                    width={96}
                                                    height={96}
                                                    className="w-full h-full object-cover"
                                                    unoptimized={true}
                                                    priority={true}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                                                    <span className="text-white text-3xl font-bold">
                                                        {student?.fullName?.charAt(0) || 'N/A'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* ID Number - Prominent Display */}
                                    <div className="mt-2">
                                        <div className="text-xs text-white/80 tracking-wider mb-1">STUDENT ID</div>
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <div className="font-mono font-bold text-white text-lg tracking-wider text-center">
                                                {student.studentId}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Type Badge */}
                                    <div className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm rounded-full py-1 px-3">
                                        <CreditCard className="w-3 h-3 text-white" />
                                        <span className="text-xs font-medium text-white">OFFICIAL ID CARD</span>
                                    </div>
                                </div>

                                {/* Footer - Contactless & Valid Info */}
                                <div className="col-span-3 mt-4 pt-3 border-t border-white/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-1">
                                                <div className="w-4 h-4 rounded-full border border-white/80 flex items-center justify-center">
                                                    <div className="w-2 h-2 bg-white/80 rounded-full"></div>
                                                </div>
                                                <span className="text-xs text-white/80">CONTACTLESS</span>
                                            </div>
                                            <div className="text-xs text-white/60">|</div>
                                            <div className="text-xs text-white/80">VALID: 09/2027</div>
                                        </div>
                                        <div className="text-xs text-white/60">
                                            ISSUED: {new Date().toLocaleDateString('en-US', {
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Security Chip */}
                            <div className="absolute bottom-48 left-114">
                                <div className="relative">
                                    <div className="w-15 h-10 bg-gradient-to-r from-yellow-300 to-yellow-400 rounded-md shadow-lg"></div>
                                    <div className="absolute inset-1 bg-gradient-to-r from-yellow-200 to-yellow-300 rounded-sm shadow-inner flex items-center justify-center">
                                        <div className="grid grid-cols-2 gap-0.5">
                                            {[...Array(8)].map((_, i) => (
                                                <div key={i} className="w-1 h-1 bg-yellow-600 rounded-full"></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BACK SIDE - IMPROVED DESIGN */}
                    <div className="absolute inset-0 backface-hidden rotate-y-200 rounded-2xl overflow-hidden shadow-2xl">
                        {/* Back Background */}
                        <div className="relative h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700">
                            {/* Magnetic Strip */}
                            <div className="absolute top-6 left-0 right-0 h-10 bg-gradient-to-r from-black via-gray-800 to-black"></div>

                            {/* Warning Strip */}
                            <div className="absolute top-16 left-0 right-0 h-3 bg-gradient-to-r from-yellow-500/30 via-red-500/30 to-yellow-500/30"></div>

                            {/* Content Layout */}
                            <div className="relative h-full p-6 grid grid-cols-2 gap-6">
                                {/* Left Column - Security Info */}
                                <div className="space-y-6">
                                    {/* Security Notice */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                        <div className="flex items-center justify-center gap-3 mb-3">
                                            <Shield className="w-5 h-5 text-yellow-400" />
                                            <span className="text-sm font-bold text-white">SECURITY FEATURES</span>
                                            <Shield className="w-5 h-5 text-yellow-400" />
                                        </div>
                                        <ul className="space-y-2">
                                            <li className="flex items-center gap-2 text-xs text-gray-300">
                                                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                                                Embedded Security Chip
                                            </li>
                                            <li className="flex items-center gap-2 text-xs text-gray-300">
                                                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                                                Holographic Overlay
                                            </li>
                                            <li className="flex items-center gap-2 text-xs text-gray-300">
                                                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                                                UV Reactive Printing
                                            </li>
                                            <li className="flex items-center gap-2 text-xs text-gray-300">
                                                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                                                Micro-text Verification
                                            </li>
                                        </ul>
                                    </div>
                                    {/* Signature Area */}
                                    <div className="mt-2">
                                        <div className="text-xs text-gray-400 mb-2">AUTHORIZED SIGNATURE</div>
                                        <div className="h-8 bg-gradient-to-r from-white/5 via-white/10 to-white/5 rounded flex items-center justify-center">
                                            <div className="text-xs text-gray-500 italic">
                                                {student.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                                            </div>
                                        </div>
                                        <div className="text-xs text-gray-400 mt-2">UNIVERISTY SIGNATURE</div>
                                    </div>
                                </div>
                                {/* Right Column - Barcode & Info */}
                                <div className="space-y-1">
                                    {/* Barcode Area */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">

                                        {/* QR Code Area */}
                                        <div className="text-center mb-2">
                                            <div className="text-xs text-gray-400 mb-1">SCAN FOR DIGITAL VERIFICATION</div>
                                            <div className="inline-block bg-white/10 p-3 rounded-lg">
                                                <div className="w-20 h-20 bg-gradient-to-br from-gray-700 to-gray-600 rounded flex items-center justify-center">
                                                    <QrCode className="w-10 h-10 text-gray-400" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-center mt-2">
                                            <span className="font-mono text-xs text-gray-400 tracking-widest">
                                                {barcodeNumber.match(/.{1,4}/g)?.join(' ')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="col-span-2 pt-4 border-t border-white/10">
                                    <div className="text-center">
                                        <div className="text-[10px] text-gray-500 mt-0">
                                            Card #: UH-{student.studentId} • Issued: {new Date().toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: '2-digit',
                                                day: '2-digit'
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Glow Effect */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

            <style jsx global>{`
                .transform-style-3d {
                    transform-style: preserve-3d;
                }
                .rotate-y-180 {
                    transform: rotateY(180deg);
                }
                .backface-hidden {
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                }
            `}</style>
        </div>
    );
}