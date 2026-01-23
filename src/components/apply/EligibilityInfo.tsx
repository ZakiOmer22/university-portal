import { FaCheckCircle, FaGraduationCap, FaAward, FaIdCard, FaFileAlt } from "react-icons/fa";

export default function EligibilityInfo() {
    const criteria = [
        {
            icon: <FaGraduationCap className="text-blue-500" />,
            requirement: "High School Completion",
            details: "Completion of high school or equivalent certificate with minimum requirements"
        },
        {
            icon: <FaAward className="text-green-500" />,
            requirement: "Minimum GPA",
            details: "Minimum GPA of 2.5 or equivalent grading system from recognized institution"
        },
        {
            icon: <FaIdCard className="text-orange-500" />,
            requirement: "Valid Identification",
            details: "Valid national ID, passport, or birth certificate for identity verification"
        },
        {
            icon: <FaFileAlt className="text-purple-500" />,
            requirement: "Academic Documents",
            details: "Official high school leaving certificate and complete academic transcripts"
        },
        {
            icon: <FaCheckCircle className="text-teal-500" />,
            requirement: "Additional Documents",
            details: "Optional: Recommendation letters, community service proof, or portfolio"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaCheckCircle className="text-green-500" /> Eligibility Criteria
            </h2>
            <div className="space-y-4">
                {criteria.map((item, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-all">
                        <div className="text-2xl mt-1">{item.icon}</div>
                        <div>
                            <h3 className="font-semibold text-gray-800 text-lg">{item.requirement}</h3>
                            <p className="text-gray-600">{item.details}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}