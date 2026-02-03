// app/eal/contact/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  FaArrowLeft, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaClock, 
  FaGlobe,
  FaLinkedin,
  FaTwitter,
  FaGithub,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationCircle,
  FaUser,
  FaTag,
  FaComment,
  FaShieldAlt
} from "react-icons/fa";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    category: "general"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const contactCategories = [
    { id: "general", label: "General Inquiry", icon: FaEnvelope },
    { id: "technical", label: "Technical Support", icon: FaGithub },
    { id: "partnership", label: "Partnership", icon: FaUser },
    { id: "feedback", label: "Feedback", icon: FaComment }
  ];

  const socialLinks = [
    { platform: "LinkedIn", url: "#", icon: FaLinkedin, color: "from-blue-600 to-blue-700" },
    { platform: "Twitter", url: "#", icon: FaTwitter, color: "from-cyan-500 to-blue-500" },
    { platform: "GitHub", url: "#", icon: FaGithub, color: "from-gray-700 to-gray-900" }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo purposes, we'll simulate success
      setSubmitStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "", category: "general" });
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitStatus("idle"), 5000);
    } catch (error) {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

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
                <div className="text-sm text-gray-600">Contact Us</div>
              </div>
            </Link>

            <div className="flex items-center gap-6">
              <Link
                href="/eal/about"
                className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors font-medium"
              >
                About Us
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors font-medium"
              >
                <FaArrowLeft className="w-4 h-4" />
                Back to Portal
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-16 px-6 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-purple-50/30 to-blue-50/20"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_1px_1px,rgba(99,102,241,0.1)_1px,transparent_0)] bg-[size:40px_40px]"></div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <FaEnvelope className="w-4 h-4" />
              We&apos;re Here to Help
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Get in Touch with
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600">
                eALIF Team
              </span>
            </h1>
            
            <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Have questions about our platform, need technical support, or want to explore partnership opportunities? 
              Our team is ready to assist you with any inquiries.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Information Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-8">
                {/* Contact Cards */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h3>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-indigo-100 to-indigo-200 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaEnvelope className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1">Email</h4>
                        <a 
                          href="mailto:team@ealif.edu.so" 
                          className="text-indigo-600 hover:text-indigo-700 transition-colors"
                        >
                          team@ealif.edu.so
                        </a>
                        <p className="text-sm text-gray-500 mt-1">Response within 24 hours</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-100 to-purple-200 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaPhone className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1">Phone</h4>
                        <a 
                          href="tel:+252631234567" 
                          className="text-gray-900 hover:text-purple-600 transition-colors"
                        >
                          +252 63 123 4567
                        </a>
                        <p className="text-sm text-gray-500 mt-1">Mon-Fri, 9AM-5PM</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-100 to-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaMapMarkerAlt className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1">Location</h4>
                        <p className="text-gray-600">University of Hargeisa Campus</p>
                        <p className="text-sm text-gray-500 mt-1">Hargeisa, Somaliland</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-100 to-green-200 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaClock className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1">Business Hours</h4>
                        <p className="text-gray-600">Sunday - Thursday</p>
                        <p className="text-sm text-gray-500">8:00 AM - 5:00 PM</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Media */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Connect With Us</h3>
                  
                  <div className="space-y-4">
                    {socialLinks.map((social, idx) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={idx}
                          href={social.url}
                          className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300 group"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <div className={`w-10 h-10 bg-gradient-to-r ${social.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{social.platform}</div>
                            <div className="text-sm text-gray-500">Follow for updates</div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </div>

                {/* Security Assurance */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 border border-green-200">
                  <div className="flex items-center gap-3 mb-4">
                    <FaShieldAlt className="w-6 h-6 text-green-600" />
                    <h4 className="font-bold text-gray-900">Secure & Private</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Your information is protected with end-to-end encryption. We never share your data with third parties.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 shadow-lg">
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Send Us a Message</h2>
                  <p className="text-gray-600">
                    Fill out the form below and we&apos;ll get back to you as soon as possible.
                  </p>
                </div>

                {/* Submit Status Messages */}
                {submitStatus === "success" && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FaCheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <div className="font-medium text-green-800">Message sent successfully!</div>
                        <div className="text-sm text-green-700">We&apos;ll get back to you within 24 hours.</div>
                      </div>
                    </div>
                  </div>
                )}

                {submitStatus === "error" && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-50 border border-red-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FaExclamationCircle className="w-5 h-5 text-red-600" />
                      <div>
                        <div className="font-medium text-red-800">Something went wrong</div>
                        <div className="text-sm text-red-700">Please try again or contact us directly.</div>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-3">
                      What can we help you with?
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {contactCategories.map((category) => {
                        const Icon = category.icon;
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, category: category.id }))}
                            className={`p-4 rounded-xl border transition-all duration-300 flex flex-col items-center gap-2 ${
                              formData.category === category.id
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-500 shadow-lg'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300 hover:shadow-md'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{category.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaUser className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="pl-10 w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="Enter your full name"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaEnvelope className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="pl-10 w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-900 mb-2">
                      Subject *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaTag className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="pl-10 w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        placeholder="What is this regarding?"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-900 mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                      placeholder="Please provide detailed information about your inquiry..."
                    />
                    <div className="mt-2 text-sm text-gray-500">
                      Please include any relevant details that will help us assist you better.
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-xl hover:shadow-indigo-500/25 transition-all duration-300 flex items-center justify-center gap-3 ${
                        isSubmitting ? 'opacity-80 cursor-not-allowed' : 'hover:scale-[1.02]'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Sending Message...
                        </>
                      ) : (
                        <>
                          <FaPaperPlane className="w-5 h-5" />
                          Send Message
                        </>
                      )}
                    </button>
                    
                    <div className="mt-4 text-center text-sm text-gray-500">
                      By submitting, you agree to our{" "}
                      <Link href="/privacy" className="text-indigo-600 hover:text-indigo-700 font-medium">
                        Privacy Policy
                      </Link>
                    </div>
                  </div>
                </form>
              </div>

              {/* FAQ Section */}
              <div className="mt-12 bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h3>
                
                <div className="space-y-4">
                  {[
                    {
                      q: "How long does it take to get a response?",
                      a: "We typically respond within 24 hours during business days. Technical support requests may take up to 48 hours."
                    },
                    {
                      q: "Do you offer technical support for the portal?",
                      a: "Yes, we provide comprehensive technical support for all features of the university portal. Contact our technical support team for assistance."
                    },
                    {
                      q: "Can I request new features for the portal?",
                      a: "Absolutely! We welcome feature requests and feedback. Please submit detailed suggestions through our feedback category."
                    },
                    {
                      q: "Are there any partnership opportunities?",
                      a: "Yes, we're open to collaborating with educational institutions and technology partners. Contact our partnership team for discussions."
                    }
                  ].map((faq, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="font-medium text-gray-900 mb-1">{faq.q}</div>
                      <div className="text-sm text-gray-600">{faq.a}</div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-center text-gray-600">
                    Can&apos;t find your answer?{" "}
                    <button 
                      onClick={() => setFormData(prev => ({ ...prev, category: "general" }))}
                      className="text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Contact us directly
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map & Location Section */}
      <section className="py-16 px-6 bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Visit Our Campus Office</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Located at the heart of University of Hargeisa campus
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Map Placeholder */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-200">
              <div className="h-64 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                <div className="text-center">
                  <FaMapMarkerAlt className="w-16 h-16 text-indigo-400 mx-auto mb-4" />
                  <div className="text-gray-700 font-medium">University of Hargeisa Campus</div>
                  <div className="text-gray-500">Hargeisa, Somaliland</div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-2">Getting Here</h3>
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    Located in the Technology Innovation Center
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    Building 3, 2nd Floor
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Adjacent to Computer Science Department
                  </li>
                </ul>
              </div>
            </div>
            
            {/* Office Hours & Info */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-lg">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Office Hours</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">Sunday - Thursday</span>
                    <span className="text-gray-600">8:00 AM - 5:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">Friday</span>
                    <span className="text-gray-600">Closed</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">Saturday</span>
                    <span className="text-gray-600">By Appointment Only</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white">
                <h3 className="text-xl font-bold mb-4">Emergency Support</h3>
                <p className="text-indigo-100 mb-4">
                  For critical system issues or emergency technical support outside business hours:
                </p>
                <div className="flex items-center gap-3">
                  <FaPhone className="w-6 h-6" />
                  <div>
                    <div className="font-bold text-lg">+252 63 987 6543</div>
                    <div className="text-sm text-indigo-200">24/7 Emergency Line</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-center text-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[size:40px_40px]"></div>
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Transform Education Together?</h2>
              <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
                Join us in revolutionizing university education through technology
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link 
                  href="/eal/about" 
                  className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-gray-100 transition-all hover:scale-105"
                >
                  Learn About Our Work
                </Link>
                <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}