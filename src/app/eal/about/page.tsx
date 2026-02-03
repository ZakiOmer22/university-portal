// app/eal/about/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    FaRocket,
    FaUsers,
    FaLightbulb,
    FaShieldAlt,
    FaCode,
    FaChartLine,
    FaHeart,
    FaAward,
    FaGraduationCap,
    FaGlobe,
    FaCogs,
    FaClock,
    FaCheckCircle,
    FaStar,
    FaQuoteLeft,
    FaLinkedin,
    FaTwitter,
    FaGithub,
    FaEnvelope,
    FaMapMarkerAlt,
    FaPhone,
    FaCalendarAlt,
    FaArrowLeft
} from "react-icons/fa";

export default function AboutPage() {
    const [activeTab, setActiveTab] = useState("mission");

    const teamMembers = [
        {
            name: "Dr. Ahmed Ali",
            role: "Project Lead & Technical Director",
            bio: "PhD in Computer Science with 15+ years in educational technology. Leads the technical vision and architecture.",
            image: "/team/ahmed.jpg",
            skills: ["System Architecture", "AI/ML", "Security"],
            social: { linkedin: "#", twitter: "#", github: "#" }
        },
        {
            name: "Fatima Hassan",
            role: "UI/UX Design Lead",
            bio: "Specialized in educational interface design with a focus on accessibility and user experience.",
            image: "/team/fatima.jpg",
            skills: ["UI/UX Design", "Accessibility", "Prototyping"],
            social: { linkedin: "#", twitter: "#", dribbble: "#" }
        },
        {
            name: "Mohamed Omar",
            role: "Backend Development Lead",
            bio: "Expert in scalable backend systems and database architecture. Ensures system reliability and performance.",
            image: "/team/mohamed.jpg",
            skills: ["Node.js", "PostgreSQL", "Cloud Infrastructure"],
            social: { linkedin: "#", twitter: "#", github: "#" }
        },
        {
            name: "Amina Yusuf",
            role: "Frontend Development Lead",
            bio: "Specializes in modern frontend frameworks and creating responsive, performant user interfaces.",
            image: "/team/amina.jpg",
            skills: ["React", "TypeScript", "Performance"],
            social: { linkedin: "#", twitter: "#", github: "#" }
        },
        {
            name: "Khalid Abdi",
            role: "DevOps & Security Engineer",
            bio: "Focuses on system security, deployment automation, and ensuring platform reliability.",
            image: "/team/khalid.jpg",
            skills: ["DevOps", "Security", "CI/CD"],
            social: { linkedin: "#", twitter: "#", github: "#" }
        },
        {
            name: "Safia Mohamed",
            role: "Quality Assurance Lead",
            bio: "Ensures the highest quality standards through comprehensive testing and user feedback integration.",
            image: "/team/safia.jpg",
            skills: ["Testing", "QA Automation", "User Research"],
            social: { linkedin: "#", twitter: "#" }
        }
    ];

    const milestones = [
        {
            year: "2021",
            title: "Project Inception",
            description: "Initial research and planning phase for a modern university portal"
        },
        {
            year: "2022",
            title: "First Prototype",
            description: "Developed MVP with core academic management features"
        },
        {
            year: "2023",
            title: "Beta Launch",
            description: "Beta testing with 5,000+ students and faculty members"
        },
        {
            year: "2024",
            title: "Full Launch",
            description: "Official launch with AI features and mobile applications"
        }
    ];

    const values = [
        {
            icon: FaUsers,
            title: "Student-Centric",
            description: "Every feature designed with student needs and experience in mind",
            color: "from-blue-500 to-cyan-600"
        },
        {
            icon: FaShieldAlt,
            title: "Security First",
            description: "Enterprise-grade security protecting all academic data",
            color: "from-green-500 to-emerald-600"
        },
        {
            icon: FaLightbulb,
            title: "Innovation",
            description: "Continuously evolving with cutting-edge educational technology",
            color: "from-purple-500 to-pink-600"
        },
        {
            icon: FaHeart,
            title: "Accessibility",
            description: "Ensuring equal access for all students regardless of ability",
            color: "from-orange-500 to-red-600"
        }
    ];

    const technologies = [
        { name: "Next.js", category: "Frontend", color: "bg-gray-800" },
        { name: "TypeScript", category: "Language", color: "bg-blue-600" },
        { name: "Tailwind CSS", category: "Styling", color: "bg-cyan-500" },
        { name: "Node.js", category: "Backend", color: "bg-green-600" },
        { name: "PostgreSQL", category: "Database", color: "bg-blue-700" },
        { name: "Firebase", category: "Auth/Storage", color: "bg-yellow-500" },
        { name: "Docker", category: "DevOps", color: "bg-blue-500" },
        { name: "AWS", category: "Cloud", color: "bg-orange-500" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-gray-100">
            {/* Navigation Bar */}
            <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="w-10 h-10 bg-gradient-to-r flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Image
                                    src="/favicon.ico"
                                    alt="eALIF Team Logo"
                                    width={120}
                                    height={120}
                                    className="transition-all duration-500 group-hover:brightness-125 brightness-100"
                                />
                            </div>
                            <div>
                                <div className="font-bold text-xl text-gray-900">eALIF Team</div>
                                <div className="text-sm text-gray-600">Powered by eALIF Suite University Portal</div>
                            </div>
                        </Link>

                        <div className="flex items-center gap-6">
                            <Link
                                href="/"
                                className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors font-medium"
                            >
                                <FaArrowLeft className="w-4 h-4" />
                                Back to Portal
                            </Link>
                            <button className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all hover:scale-105">
                                Contact Us
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative py-20 px-6 overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-purple-50/30 to-pink-50/20"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_1px_1px,rgba(99,102,241,0.1)_1px,transparent_0)] bg-[size:40px_40px]"></div>

                <div className="relative z-10 max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
                                <FaRocket className="w-4 h-4" />
                                Pioneering EdTech Since 2021
                            </div>

                            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                                Building the Future of
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                                    University Education
                                </span>
                            </h1>

                            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                                eALIF Team is a dedicated group of technologists, educators, and innovators committed
                                to transforming university experiences through cutting-edge digital solutions. We build
                                the tools that power modern education.
                            </p>

                            <div className="flex flex-wrap gap-4">
                                <button className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-indigo-500/25 transition-all hover:scale-105">
                                    Meet Our Team
                                </button>
                                <button className="px-8 py-3 bg-white text-gray-800 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-all">
                                    View Our Work
                                </button>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative w-full max-w-lg mx-auto">
                                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-3xl"></div>
                                <div className="relative bg-gradient-to-br from-white to-indigo-50/50 rounded-3xl p-8 shadow-2xl border border-white/50 backdrop-blur-sm">
                                    <div className="text-center mb-8">
                                        <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center">
                                            <FaGraduationCap className="w-12 h-12 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900">Our Impact</h3>
                                        <p className="text-gray-600">Transforming education for thousands</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="bg-indigo-50 rounded-2xl p-4 text-center">
                                            <div className="text-3xl font-bold text-indigo-700 mb-1">25,000+</div>
                                            <div className="text-sm text-gray-600">Active Users</div>
                                        </div>
                                        <div className="bg-purple-50 rounded-2xl p-4 text-center">
                                            <div className="text-3xl font-bold text-purple-700 mb-1">50+</div>
                                            <div className="text-sm text-gray-600">Features</div>
                                        </div>
                                        <div className="bg-pink-50 rounded-2xl p-4 text-center">
                                            <div className="text-3xl font-bold text-pink-700 mb-1">99.9%</div>
                                            <div className="text-sm text-gray-600">Uptime</div>
                                        </div>
                                        <div className="bg-blue-50 rounded-2xl p-4 text-center">
                                            <div className="text-3xl font-bold text-blue-700 mb-1">4.8/5</div>
                                            <div className="text-sm text-gray-600">Rating</div>
                                        </div>
                                    </div>

                                    <div className="text-center">
                                        <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                                            <FaGlobe className="w-4 h-4" />
                                            Serving University of Hargeisa since 2021
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision Tabs */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Purpose</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Driving educational innovation through technology
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="flex justify-center mb-12">
                        <div className="inline-flex bg-white p-1 rounded-2xl border border-gray-200">
                            {[
                                { id: "mission", label: "Our Mission", icon: FaRocket },
                                { id: "vision", label: "Our Vision", icon: FaLightbulb },
                                { id: "values", label: "Our Values", icon: FaHeart }
                            ].map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-3 px-8 py-4 rounded-xl transition-all duration-300 ${activeTab === tab.id
                                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-semibold">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Tab Content */}
                    <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-200 shadow-lg">
                        {activeTab === "mission" && (
                            <div className="animate-in fade-in duration-500">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                                        <FaRocket className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-gray-900">Our Mission</h3>
                                </div>
                                <p className="text-lg text-gray-600 leading-relaxed mb-6">
                                    To revolutionize university education by creating intuitive, powerful, and accessible
                                    digital platforms that enhance learning, streamline administration, and foster community
                                    engagement.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="p-6 bg-indigo-50 rounded-2xl">
                                        <h4 className="font-bold text-gray-900 mb-2">Empower Students</h4>
                                        <p className="text-gray-600">Provide tools that enhance learning and academic success</p>
                                    </div>
                                    <div className="p-6 bg-purple-50 rounded-2xl">
                                        <h4 className="font-bold text-gray-900 mb-2">Support Faculty</h4>
                                        <p className="text-gray-600">Simplify teaching and administrative tasks</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "vision" && (
                            <div className="animate-in fade-in duration-500">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center">
                                        <FaLightbulb className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-gray-900">Our Vision</h3>
                                </div>
                                <p className="text-lg text-gray-600 leading-relaxed mb-6">
                                    To be the leading innovator in educational technology across Africa, setting new standards
                                    for digital learning experiences and university management systems.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="text-center p-4">
                                        <div className="text-3xl font-bold text-indigo-600 mb-2">2025</div>
                                        <div className="text-gray-600">Expand to 10+ universities</div>
                                    </div>
                                    <div className="text-center p-4">
                                        <div className="text-3xl font-bold text-purple-600 mb-2">2027</div>
                                        <div className="text-gray-600">AI-powered personalized learning</div>
                                    </div>
                                    <div className="text-center p-4">
                                        <div className="text-3xl font-bold text-pink-600 mb-2">2030</div>
                                        <div className="text-gray-600">Global education platform</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "values" && (
                            <div className="animate-in fade-in duration-500">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-600 rounded-2xl flex items-center justify-center">
                                        <FaHeart className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-gray-900">Our Values</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {values.map((value, idx) => {
                                        const Icon = value.icon;
                                        return (
                                            <div key={idx} className="p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 hover:shadow-xl transition-all duration-300 group">
                                                <div className={`w-14 h-14 mb-4 bg-gradient-to-r ${value.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                                    <Icon className="w-7 h-7 text-white" />
                                                </div>
                                                <h4 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h4>
                                                <p className="text-gray-600">{value.description}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Passionate professionals dedicated to educational innovation
                        </p>
                    </div>

                    {/* Updated Team Members Array */}
                    {(() => {
                        const teamMembers = [
                            {
                                name: "Zacki Abdulkadir Omer",
                                role: "Lead Platform / AI Engine Developer",
                                bio: "Architect of our AI-powered educational platform. Specializes in machine learning, system architecture, and scalable AI solutions for education.",
                                skills: ["AI/ML", "System Architecture", "Python", "TensorFlow"],
                                social: { linkedin: "#", github: "#" }
                            },
                            {
                                name: "Abdulkadir Ibrahim Abdi",
                                role: "Lead UI/UX & Designer Unit",
                                bio: "Crafts intuitive and beautiful user experiences. Focuses on accessibility, user psychology, and creating engaging educational interfaces.",
                                skills: ["UI/UX Design", "Figma", "Prototyping", "Accessibility"],
                                social: { linkedin: "#", dribbble: "#" }
                            },
                            {
                                name: "Abdul Raxeem Khadar Abdul Raxman",
                                role: "Lead Research Unit",
                                bio: "Drives innovation through research in educational technology. Bridges academic research with practical application in our platform.",
                                skills: ["Research", "Data Analysis", "Academic Writing", "Pedagogy"],
                                social: { linkedin: "#", twitter: "#" }
                            },
                            {
                                name: "Abdulmajid Ali Ahmed",
                                role: "Lead Mobile Developer",
                                bio: "Builds seamless mobile experiences across iOS and Android. Expert in cross-platform development and mobile performance optimization.",
                                skills: ["React Native", "Flutter", "Mobile Security", "Performance"],
                                social: { linkedin: "#", github: "#" }
                            },
                            {
                                name: "Arafat Osman Aden",
                                role: "Marketing Unit Lead",
                                bio: "Strategic communicator who connects our technology with users. Specializes in educational technology marketing and user engagement.",
                                skills: ["Digital Marketing", "Content Strategy", "SEO", "Analytics"],
                                social: { linkedin: "#", twitter: "#" }
                            },
                            {
                                name: "Ridwan Mahamed",
                                role: "Lead IoT Development",
                                bio: "Pioneers IoT solutions for smart campus infrastructure. Integrates physical campus infrastructure with our digital platform.",
                                skills: ["IoT", "Embedded Systems", "Arduino", "Sensor Networks"],
                                social: { linkedin: "#", github: "#" }
                            }
                        ];

                        return (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {teamMembers.map((member, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-white rounded-3xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 group"
                                    >
                                        <div className="flex flex-col items-center text-center mb-6">
                                            {/* Avatar */}
                                            <div className="w-24 h-24 mb-4 rounded-full bg-gradient-to-r from-indigo-200 to-purple-200 p-1 group-hover:scale-110 transition-transform duration-300">
                                                <div className="w-full h-full rounded-full bg-white overflow-hidden">
                                                    <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                                        <span className="text-3xl font-bold text-indigo-600">
                                                            {member.name.charAt(0)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                                            <p className="text-indigo-600 font-medium mb-3">{member.role}</p>
                                            <p className="text-gray-600 text-sm mb-4">{member.bio}</p>

                                            {/* Skills */}
                                            <div className="flex flex-wrap gap-2 justify-center mb-4">
                                                {member.skills.map((skill, skillIdx) => (
                                                    <span key={skillIdx} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Social Links */}
                                            <div className="flex gap-3">
                                                {Object.entries(member.social).map(([platform, url]) => {
                                                    const Icon = platform === 'linkedin' ? FaLinkedin :
                                                        platform === 'twitter' ? FaTwitter :
                                                            platform === 'github' ? FaGithub :
                                                                platform === 'dribbble' ? FaTwitter : FaEnvelope;
                                                    return (
                                                        <a
                                                            key={platform}
                                                            href={url}
                                                            className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors"
                                                            aria-label={`${platform} profile`}
                                                        >
                                                            <Icon className="w-4 h-4" />
                                                        </a>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })()}
                </div>
            </section>

            {/* Technology Stack */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Technology Stack</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Modern, scalable, and reliable technologies powering our platform
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                        {technologies.map((tech, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 ${tech.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                        <FaCode className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{tech.name}</div>
                                        <div className="text-sm text-gray-500">{tech.category}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Milestones */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white">
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold mb-2">Our Journey</h3>
                            <p className="text-indigo-100">Key milestones in our development journey</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {milestones.map((milestone, idx) => (
                                <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                                    <div className="text-3xl font-bold mb-2">{milestone.year}</div>
                                    <h4 className="font-bold text-lg mb-2">{milestone.title}</h4>
                                    <p className="text-indigo-100 text-sm">{milestone.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact CTA */}
            <section className="py-16 px-6 bg-gradient-to-b from-white to-gray-50">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl border border-gray-200">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get In Touch</h2>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                Have questions or want to collaborate? We&apos;d love to hear from you
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="p-6 bg-indigo-50 rounded-2xl text-center">
                                <FaMapMarkerAlt className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
                                <h4 className="font-bold text-gray-900 mb-2">Location</h4>
                                <p className="text-gray-600">University of Hargeisa Campus</p>
                            </div>
                            <div className="p-6 bg-purple-50 rounded-2xl text-center">
                                <FaEnvelope className="w-8 h-8 text-purple-600 mx-auto mb-4" />
                                <h4 className="font-bold text-gray-900 mb-2">Email</h4>
                                <p className="text-gray-600">team@ealif.edu.so</p>
                            </div>
                            <div className="p-6 bg-pink-50 rounded-2xl text-center">
                                <FaPhone className="w-8 h-8 text-pink-600 mx-auto mb-4" />
                                <h4 className="font-bold text-gray-900 mb-2">Phone</h4>
                                <p className="text-gray-600">+252 63 123 4567</p>
                            </div>
                        </div>

                        <div className="text-center">
                            <button className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-xl hover:shadow-indigo-500/25 transition-all hover:scale-105">
                                Send Message
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}