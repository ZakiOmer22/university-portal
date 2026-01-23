import { FaGraduationCap, FaHeart, FaShieldAlt, FaMapMarkerAlt, FaBuilding, FaDollarSign, FaUsers, FaChartLine } from "react-icons/fa";

export default function ChoosingTips() {
    const tips = [
        {
            icon: <FaHeart className="text-red-500" />,
            title: "Follow Your Passion",
            description: "Choose a field you genuinely love and can see yourself building a career in.",
            details: "Your passion will drive your motivation and success throughout your academic journey."
        },
        {
            icon: <FaShieldAlt className="text-blue-500" />,
            title: "Verify Accreditation",
            description: "Ensure the institution is accredited by relevant educational authorities.",
            details: "Accreditation guarantees quality education and degree recognition."
        },
        {
            icon: <FaMapMarkerAlt className="text-green-500" />,
            title: "Consider Location",
            description: "Choose a location that matches your lifestyle and career goals.",
            details: "Proximity to industry hubs can provide better internship and job opportunities."
        },
        {
            icon: <FaBuilding className="text-purple-500" />,
            title: "Evaluate Facilities",
            description: "Check libraries, labs, and technology infrastructure.",
            details: "Modern facilities enhance learning experience and practical skills development."
        },
        {
            icon: <FaDollarSign className="text-yellow-500" />,
            title: "Financial Planning",
            description: "Consider tuition fees, scholarships, and living expenses.",
            details: "Plan your finances to ensure you can complete your studies without interruption."
        },
        {
            icon: <FaUsers className="text-indigo-500" />,
            title: "Faculty Quality",
            description: "Research the qualifications and experience of teaching staff.",
            details: "Experienced faculty provide better mentorship and industry connections."
        },
        {
            icon: <FaChartLine className="text-teal-500" />,
            title: "Career Outcomes",
            description: "Check graduate employment rates and career support services.",
            details: "Strong career services can significantly impact your post-graduation success."
        },
        {
            icon: <FaGraduationCap className="text-orange-500" />,
            title: "Program Curriculum",
            description: "Review course structure and specialization options.",
            details: "A well-designed curriculum ensures comprehensive knowledge acquisition."
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaGraduationCap className="text-purple-500" /> Choosing the Right College & Program
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
                {tips.map((tip, index) => (
                    <div key={index} className="p-6 border-2 border-gray-100 rounded-xl hover:border-purple-200 hover:shadow-lg transition-all duration-300 bg-white">
                        <div className="flex items-start gap-4">
                            <div className="text-2xl p-3 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg">
                                {tip.icon}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg text-gray-800 mb-2">{tip.title}</h3>
                                <p className="text-gray-700 mb-2">{tip.description}</p>
                                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">{tip.details}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Quick Decision Guide */}
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <h3 className="font-bold text-lg text-blue-800 mb-3">Quick Decision Checklist</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Does the program align with my career goals?</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Can I afford the tuition and living costs?</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Is the institution properly accredited?</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Are there good internship opportunities?</span>
                    </div>
                </div>
            </div>
        </div>
    );
}