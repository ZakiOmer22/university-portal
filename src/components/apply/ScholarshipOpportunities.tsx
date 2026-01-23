import { FaGraduationCap, FaAward, FaMoneyBillWave, FaUsers } from "react-icons/fa";

export default function ScholarshipOpportunities() {
    const scholarships = [
        {
            icon: <FaAward className="text-yellow-500" />,
            name: "Academic Excellence Scholarship",
            amount: "Up to 100% tuition",
            eligibility: "Top 5% of high school graduates",
            deadline: "March 31, 2025"
        },
        {
            icon: <FaMoneyBillWave className="text-green-500" />,
            name: "Need-Based Financial Aid",
            amount: "25-75% tuition",
            eligibility: "Demonstrated financial need",
            deadline: "Rolling"
        },
        {
            icon: <FaUsers className="text-blue-500" />,
            name: "Leadership Scholarship",
            amount: "50% tuition",
            eligibility: "Proven leadership experience",
            deadline: "April 15, 2025"
        },
        {
            icon: <FaGraduationCap className="text-purple-500" />,
            name: "STEM Excellence Award",
            amount: "75% tuition",
            eligibility: "Outstanding STEM background",
            deadline: "March 15, 2025"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaMoneyBillWave className="text-green-500" /> Scholarship Opportunities
            </h2>
            <div className="space-y-4">
                {scholarships.map((scholarship, index) => (
                    <div key={index} className="p-4 border-2 border-green-100 rounded-xl bg-gradient-to-r from-green-50 to-white hover:shadow-md transition-all">
                        <div className="flex items-start gap-4">
                            <div className="text-2xl p-2 bg-green-100 rounded-lg">
                                {scholarship.icon}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-800">{scholarship.name}</h3>
                                    <span className="font-bold text-green-600">{scholarship.amount}</span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{scholarship.eligibility}</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">Deadline: {scholarship.deadline}</span>
                                    <button className="text-xs bg-green-500 text-white px-3 py-1 rounded-full hover:bg-green-600 transition-colors">
                                        Apply Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700 text-center">
                    💡 <strong>Tip:</strong> You can apply for multiple scholarships simultaneously
                </p>
            </div>
        </div>
    );
}