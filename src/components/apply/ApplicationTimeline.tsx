import { FaCalendarAlt, FaCheckCircle, FaClock, FaFileAlt } from "react-icons/fa";

export default function ApplicationTimeline() {
    const steps = [
        {
            icon: <FaFileAlt className="text-blue-500" />,
            title: "Application Submission",
            description: "Complete and submit your online application form",
            duration: "15-30 minutes",
            status: "current"
        },
        {
            icon: <FaClock className="text-orange-500" />,
            title: "Document Review",
            description: "Our team reviews your submitted documents",
            duration: "3-5 business days",
            status: "upcoming"
        },
        {
            icon: <FaCheckCircle className="text-green-500" />,
            title: "Admission Decision",
            description: "Receive your admission decision via email",
            duration: "7-10 business days",
            status: "upcoming"
        },
        {
            icon: <FaCalendarAlt className="text-purple-500" />,
            title: "Enrollment",
            description: "Complete enrollment and start your journey",
            duration: "Within 2 weeks",
            status: "upcoming"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaCalendarAlt className="text-blue-500" /> Application Timeline
            </h2>
            <div className="space-y-6">
                {steps.map((step, index) => (
                    <div key={index} className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                step.status === 'current' ? 'bg-blue-100 border-2 border-blue-500' :
                                step.status === 'upcoming' ? 'bg-gray-100 border-2 border-gray-300' :
                                'bg-green-100 border-2 border-green-500'
                            }`}>
                                {step.icon}
                            </div>
                            {index < steps.length - 1 && (
                                <div className="w-0.5 h-16 bg-gray-300 mt-2"></div>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-800">{step.title}</h3>
                            <p className="text-gray-600 mb-1">{step.description}</p>
                            <p className="text-sm text-gray-500">Duration: {step.duration}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}