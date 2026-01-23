import { FaLaptop, FaFlask, FaChartBar, FaStethoscope, FaBalanceScale, FaBook } from "react-icons/fa";

export default function ProgramHighlights() {
    const programs = [
        {
            icon: <FaLaptop className="text-blue-500" />,
            name: "Computer Science",
            duration: "4 years",
            highlights: ["AI & Machine Learning", "Software Engineering", "Cybersecurity"],
            demand: "High"
        },
        {
            icon: <FaFlask className="text-green-500" />,
            name: "Engineering",
            duration: "4-5 years",
            highlights: ["Civil Engineering", "Electrical Engineering", "Mechanical Engineering"],
            demand: "Very High"
        },
        {
            icon: <FaChartBar className="text-purple-500" />,
            name: "Business Administration",
            duration: "4 years",
            highlights: ["Finance", "Marketing", "Entrepreneurship"],
            demand: "High"
        },
        {
            icon: <FaStethoscope className="text-red-500" />,
            name: "Medicine",
            duration: "6 years",
            highlights: ["General Medicine", "Surgery", "Pediatrics"],
            demand: "Very High"
        },
        {
            icon: <FaBalanceScale className="text-orange-500" />,
            name: "Law",
            duration: "4 years",
            highlights: ["Corporate Law", "International Law", "Human Rights"],
            demand: "Medium"
        },
        {
            icon: <FaBook className="text-teal-500" />,
            name: "Education",
            duration: "4 years",
            highlights: ["Primary Education", "Secondary Education", "Special Education"],
            demand: "Medium"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaBook className="text-purple-500" /> Program Highlights
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
                {programs.map((program, index) => (
                    <div key={index} className="p-4 border-2 border-purple-100 rounded-xl hover:shadow-md transition-all">
                        <div className="flex items-start gap-3 mb-3">
                            <div className="text-2xl p-2 bg-purple-100 rounded-lg">
                                {program.icon}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">{program.name}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-sm text-gray-600">{program.duration}</span>
                                    <span className={`text-xs px-2 py-1 rounded-full ${
                                        program.demand === 'Very High' ? 'bg-red-100 text-red-700' :
                                        program.demand === 'High' ? 'bg-orange-100 text-orange-700' :
                                        'bg-green-100 text-green-700'
                                    }`}>
                                        {program.demand} Demand
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-1">
                            {program.highlights.map((highlight, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                                    {highlight}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}