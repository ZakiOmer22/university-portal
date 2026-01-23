import { FaCalendarAlt, FaClock, FaExclamationTriangle } from "react-icons/fa";

export default function ImportantDates() {
    const dates = [
        {
            event: "Application Opens",
            date: "September 1, 2024",
            status: "current",
            description: "Online application portal becomes available"
        },
        {
            event: "Early Decision Deadline",
            date: "November 15, 2024",
            status: "upcoming",
            description: "Priority consideration for early applicants"
        },
        {
            event: "Regular Decision Deadline",
            date: "December 31, 2024",
            status: "upcoming",
            description: "Final deadline for all applications"
        },
        {
            event: "Document Submission Deadline",
            date: "January 15, 2025",
            status: "upcoming",
            description: "Last day to submit required documents"
        },
        {
            event: "Admission Decisions Released",
            date: "February 28, 2025",
            status: "upcoming",
            description: "All applicants notified of admission status"
        },
        {
            event: "Enrollment Confirmation",
            date: "March 31, 2025",
            status: "upcoming",
            description: "Deadline to confirm enrollment and pay deposit"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaCalendarAlt className="text-blue-500" /> Important Dates & Deadlines
            </h2>
            <div className="space-y-4">
                {dates.map((item, index) => (
                    <div key={index} className={`p-4 border-2 rounded-xl ${
                        item.status === 'current' 
                            ? 'border-blue-300 bg-blue-50' 
                            : 'border-gray-200 bg-white'
                    }`}>
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-800">{item.event}</h3>
                            <span className={`font-bold ${
                                item.status === 'current' ? 'text-blue-600' : 'text-gray-600'
                            }`}>
                                {item.date}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600">{item.description}</p>
                        {item.status === 'current' && (
                            <div className="flex items-center gap-1 mt-2">
                                <FaClock className="text-blue-500 text-sm" />
                                <span className="text-xs text-blue-600 font-medium">Active Period</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                    <FaExclamationTriangle className="text-yellow-600" />
                    <span className="font-semibold text-yellow-800">Deadline Notice</span>
                </div>
                <p className="text-sm text-yellow-700">
                    Applications submitted after the regular decision deadline will be considered on a space-available basis only.
                </p>
            </div>
        </div>
    );
}