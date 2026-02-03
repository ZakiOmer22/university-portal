// components/Footer.tsx
import { 
  FaFacebook, 
  FaTwitter, 
  FaLinkedin, 
  FaInstagram, 
  FaMapMarkerAlt, 
  FaEnvelope, 
  FaPhone, 
  FaGraduationCap, 
  FaCalendarAlt, 
  FaNewspaper,
  FaGooglePlay,
  FaAppStore,
  FaWindows,
  FaDownload,
  FaUsers,
  FaUserTie,
  FaChalkboardTeacher
} from "react-icons/fa";
import { SiMacos } from "react-icons/si";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  const [showDownloadPanel, setShowDownloadPanel] = useState(false);

  const downloadLinks = [
    {
      platform: "Android",
      icon: FaGooglePlay,
      color: "text-green-400",
      bgColor: "bg-green-500",
      url: "/downloads"
    },
    {
      platform: "iOS",
      icon: FaAppStore,
      color: "text-blue-400",
      bgColor: "bg-blue-500",
      url: "/downloads"
    },
    {
      platform: "Windows",
      icon: FaWindows,
      color: "text-cyan-400",
      bgColor: "bg-cyan-500",
      url: "/downloads"
    },
    {
      platform: "macOS",
      icon: SiMacos,
      color: "text-gray-300",
      bgColor: "bg-gray-600",
      url: "/downloads"
    }
  ];

  // New sections data
  const footerSections = [
    {
      title: "Student Life",
      icon: FaUsers,
      iconColor: "from-purple-500 to-pink-600",
      links: [
        { label: "Clubs & Organizations", href: "/student-life/clubs" },
        { label: "Housing & Dining", href: "/student-life/housing" },
        { label: "Health & Wellness", href: "/student-life/health" },
        { label: "Career Services", href: "/student-life/careers" },
      ]
    },
    {
      title: "Administration",
      icon: FaUserTie,
      iconColor: "from-blue-500 to-cyan-600",
      links: [
        { label: "University Leadership", href: "/administration/leadership" },
        { label: "Registrar's Office", href: "/administration/registrar" },
        { label: "Human Resources", href: "/administration/hr" },
        { label: "Finance Office", href: "/administration/finance" },
        { label: "Policies & Procedures", href: "/administration/policies" },
        { label: "Reports & Statistics", href: "/administration/reports" },
      ]
    },
    {
      title: "Faculty",
      icon: FaChalkboardTeacher,
      iconColor: "from-emerald-500 to-teal-600",
      links: [
        { label: "Faculty Directory", href: "/faculty/directory" },
        { label: "Office Hours", href: "/faculty/office-hours" },
        { label: "Faculty Resources", href: "/faculty/resources" },
        { label: "Course Management", href: "/faculty/courses" },
        { label: "Research Support", href: "/faculty/research" },
        { label: "Professional Development", href: "/faculty/development" },
      ]
    }
  ];

  return (
    <footer className="bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-950 text-white relative overflow-hidden">
      {/* Floating Download Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          {/* Download Panel */}
          {showDownloadPanel && (
            <div className="absolute bottom-16 right-0 w-72 bg-slate-800/95 backdrop-blur-lg rounded-2xl p-4 border border-white/10 shadow-2xl animate-in slide-in-from-bottom-5">
              <div className="text-center mb-3">
                <h3 className="font-bold text-white text-lg">Download Our App</h3>
                <p className="text-gray-300 text-sm">Access campus anywhere</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {downloadLinks.map(({ platform, icon: Icon, color, bgColor, url }) => (
                  <Link
                    key={platform}
                    href={url}
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 group"
                  >
                    <div className={`p-2 rounded-lg ${bgColor} group-hover:scale-110 transition-transform`}>
                      <Icon className="text-white text-sm" />
                    </div>
                    <span className="text-white text-sm font-medium">{platform}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-white/10">
                <Link
                  href="/downloads"
                  className="block w-full text-center text-sm text-indigo-300 hover:text-indigo-200 transition-colors"
                >
                  View all platforms →
                </Link>
              </div>
            </div>
          )}
          
          {/* Main Download Button */}
          <button
            onClick={() => setShowDownloadPanel(!showDownloadPanel)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 group"
            aria-label="Download apps"
          >
            <FaDownload className="text-xl text-white group-hover:animate-bounce" />
          </button>
        </div>
      </div>

      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[size:40px_40px]"></div>
      
      {/* Animated Orbs */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative z-10 pt-16 pb-8 px-6">
        <div className="max-w-12xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* About Section with Static Image */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white p-2 rounded-xl shadow-lg">
                <div className="w-15 h-15 relative">
                  <Image
                    src="/uoh.png"
                    alt="University of Hargeisa Logo"
                    width={120}
                    height={120}
                    className="object-contain"
                  />
                </div>
              </div>
              <h3 className="font-bold text-2xl bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                University of Hargeisa
              </h3>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed text-sm lg:text-base">
              Committed to academic excellence and community service in Somaliland and beyond. 
              Shaping future leaders through innovative education and research.
            </p>
            
            {/* Download Badge in About Section */}
            <div className="mb-6 p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="flex items-center gap-3 mb-2">
                <FaDownload className="text-purple-400" />
                <Link href="/downloads" className="text-white font-semibold hover:text-purple-300 transition-colors">
                  Get Our App
                </Link>
              </div>
              <div className="flex gap-2 flex-wrap">
                {downloadLinks.slice(0, 2).map(({ platform, icon: Icon, color, url }) => (
                  <Link
                    key={platform}
                    href={url}
                    className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-lg text-xs hover:bg-white/20 transition-colors"
                  >
                    <Icon className={color} />
                    <span>{platform}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              {[
                { icon: FaFacebook, color: "hover:text-blue-400", label: "Facebook" },
                { icon: FaTwitter, color: "hover:text-cyan-400", label: "Twitter" },
                { icon: FaLinkedin, color: "hover:text-blue-500", label: "LinkedIn" },
                { icon: FaInstagram, color: "hover:text-pink-400", label: "Instagram" }
              ].map(({ icon: Icon, color, label }, index) => (
                <a 
                  key={label}
                  href="#" 
                  className={`group p-3 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-110 hover:bg-white/10 ${color}`}
                  aria-label={label}
                >
                  <Icon className="text-xl" />
                </a>
              ))}
            </div>
          </div>

          {/* New Sections: Student Life, Administration, Faculty */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`bg-gradient-to-r ${section.iconColor} p-2 rounded-lg`}>
                  <section.icon className="text-lg text-white" />
                </div>
                <h3 className="font-bold text-lg text-white">{section.title}</h3>
              </div>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link 
                      href={link.href} 
                      className="group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 hover:translate-x-1 text-sm"
                    >
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact Info */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-2 rounded-lg">
                <FaMapMarkerAlt className="text-lg text-white" />
              </div>
              <h3 className="font-bold text-lg text-white">Contact Us</h3>
            </div>
            <address className="not-italic space-y-3 text-sm">
              {[
                { icon: FaMapMarkerAlt, text: "University of Hargeisa", color: "text-red-400" },
                { icon: FaMapMarkerAlt, text: "Hargeisa, Somaliland", color: "text-red-400" },
                { icon: FaEnvelope, text: "info@uoh.edu.so", color: "text-blue-400" },
                { icon: FaPhone, text: "+252 63 1234567", color: "text-green-400" }
              ].map(({ icon: Icon, text, color }, index) => (
                <div key={index} className="flex items-center gap-3 text-gray-300 group">
                  <Icon className={`text-base ${color} group-hover:scale-110 transition-transform duration-300`} />
                  <span className="group-hover:text-white transition-colors duration-300">{text}</span>
                </div>
              ))}
            </address>
            
            {/* Newsletter Signup */}
            <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-sm text-gray-300 mb-2">Stay Updated</p>
              <div className="flex gap-2 mb-3">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                />
                <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 text-sm font-medium">
                  Join
                </button>
              </div>
              {/* Download Links */}
              <div className="flex justify-center gap-3 pt-2 border-t border-white/10">
                {downloadLinks.slice(2, 4).map(({ platform, icon: Icon, color, url }) => (
                  <Link
                    key={platform}
                    href={url}
                    className={`p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors ${color}`}
                    title={`Download for ${platform}`}
                  >
                    <Icon className="text-sm" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section with Download Links */}
        <div className="text-center mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-sm">
            <div className="text-gray-400">
              &copy; {new Date().getFullYear()} University of Hargeisa. All rights reserved.
            </div>
            
            {/* Platform Downloads in Bottom Bar */}
            <div className="flex items-center gap-4">
              <span className="text-gray-400">Download:</span>
              <div className="flex gap-3">
                {downloadLinks.map(({ platform, icon: Icon, color, url }) => (
                  <Link
                    key={platform}
                    href={url}
                    className={`p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors ${color}`}
                    title={`Download for ${platform}`}
                  >
                    <Icon className="text-sm" />
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-6 text-gray-400">
              <Link href="/privacy" className="hover:text-white transition-colors duration-300">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors duration-300">Terms of Service</Link>
              <Link href="/sitemap" className="hover:text-white transition-colors duration-300">Sitemap</Link>
            </div>
          </div>
          
          {/* System Status */}
          <div className="flex items-center justify-center gap-2 text-gray-400 mt-4">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span><Link href="/service" className="hover:text-white transition-colors duration-300">System Status: Operational</Link></span>
          </div>
        </div>
      </div>
    </footer>
  );
}