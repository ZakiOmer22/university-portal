import { FaFilePdf, FaIdCard, FaCertificate, FaImage } from "react-icons/fa";

export default function RequiredDocuments() {
    const documents = [
        {
            icon: <FaIdCard className="text-blue-500" />,
            name: "National ID/Passport",
            format: "PDF, JPG, PNG",
            required: true,
            description: "Clear copy of your national ID or passport"
        },
        {
            icon: <FaCertificate className="text-green-500" />,
            name: "High School Certificate",
            format: "PDF",
            required: true,
            description: "Official high school completion certificate"
        },
        {
            icon: <FaFilePdf className="text-orange-500" />,
            name: "Academic Transcripts",
            format: "PDF",
            required: true,
            description: "Complete academic records from high school"
        },
        {
            icon: <FaImage className="text-purple-500" />,
            name: "Passport Photo",
            format: "JPG, PNG",
            required: true,
            description: "Recent passport-sized photograph"
        },
        {
            icon: <FaFilePdf className="text-red-500" />,
            name: "Recommendation Letters",
            format: "PDF",
            required: false,
            description: "Optional: Academic or professional references"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaFilePdf className="text-red-500" /> Required Documents
            </h2>
            <div className="space-y-4">
                {documents.map((doc, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-blue-50 transition-colors">
                        <div className="text-2xl mt-1">{doc.icon}</div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-800">{doc.name}</h3>
                                {doc.required && (
                                    <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">Required</span>
                                )}
                            </div>
                            <p className="text-gray-600 text-sm">{doc.description}</p>
                            <p className="text-gray-500 text-xs mt-1">Format: {doc.format}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}