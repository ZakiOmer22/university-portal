import { FaBook, FaExclamationTriangle, FaClock, FaEdit, FaCopy, FaCheckCircle } from "react-icons/fa";

export default function CollegeRules() {
    const rules = [
        {
            icon: <FaBook className="text-blue-500" />,
            title: "Application Limits",
            description: "Maximum of 3 college applications per admission cycle",
            details: "Choose your programs carefully to maximize your chances"
        },
        {
            icon: <FaClock className="text-orange-500" />,
            title: "Submission Deadlines",
            description: "All documents must be submitted before the deadline",
            details: "Late submissions will not be considered for the current cycle"
        },
        {
            icon: <FaEdit className="text-purple-500" />,
            title: "Application Finality",
            description: "Submitted applications cannot be modified",
            details: "Review all information carefully before final submission"
        },
        {
            icon: <FaCopy className="text-red-500" />,
            title: "Duplicate Prevention",
            description: "Duplicate applications will be automatically rejected",
            details: "Each applicant can submit only one application per program"
        },
        {
            icon: <FaCheckCircle className="text-green-500" />,
            title: "Document Authenticity",
            description: "All submitted documents must be authentic and verifiable",
            details: "Forged documents will lead to immediate disqualification"
        },
        {
            icon: <FaExclamationTriangle className="text-yellow-500" />,
            title: "Academic Integrity",
            description: "Applications must reflect genuine academic interests",
            details: "Random program selection may affect admission chances"
        }
    ];

    const importantNotes = [
        "Application fee is non-refundable once paid",
        "Admission decisions are final and cannot be appealed",
        "False information leads to immediate application cancellation",
        "International students must provide additional documentation"
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaBook className="text-blue-500" /> Application Rules & Guidelines
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
                {rules.map((rule, index) => (
                    <div key={index} className="p-5 border-2 border-gray-100 rounded-xl hover:shadow-md transition-all bg-white">
                        <div className="flex items-start gap-4">
                            <div className="text-2xl p-2 bg-blue-50 rounded-lg">
                                {rule.icon}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 text-lg mb-2">{rule.title}</h3>
                                <p className="text-gray-700 mb-2">{rule.description}</p>
                                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{rule.details}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Important Notes Section */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h3 className="font-bold text-lg text-yellow-800 mb-4 flex items-center gap-2">
                    <FaExclamationTriangle className="text-yellow-600" />
                    Important Notes
                </h3>
                <ul className="space-y-2">
                    {importantNotes.map((note, index) => (
                        <li key={index} className="flex items-start gap-3 text-yellow-700">
                            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span>{note}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Application Timeline Reminder */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-blue-800 text-sm text-center">
                    ⏰ <strong>Deadline Reminder:</strong> Applications close on December 31, 2024. Submit early to avoid last-minute issues.
                </p>
            </div>
        </div>
    );
}