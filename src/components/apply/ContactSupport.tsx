import { FaPhone, FaEnvelope, FaClock, FaWhatsapp } from "react-icons/fa";

export default function ContactSupport() {
    const contacts = [
        {
            icon: <FaPhone className="text-blue-500" />,
            method: "Phone Support",
            details: "+252 (0) 123 456 789",
            availability: "Mon-Fri, 8AM-6PM"
        },
        {
            icon: <FaEnvelope className="text-green-500" />,
            method: "Email Support",
            details: "admissions@university.edu",
            availability: "24/7 Response within 24h"
        },
        {
            icon: <FaWhatsapp className="text-green-400" />,
            method: "WhatsApp",
            details: "+252 (0) 123 456 789",
            availability: "Quick responses"
        }
    ];

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FaClock className="text-blue-500" /> Need Help?
            </h2>
            <div className="space-y-3">
                {contacts.map((contact, index) => (
                    <div key={index} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="text-xl">{contact.icon}</div>
                            <div>
                                <h3 className="font-semibold text-sm text-gray-800">{contact.method}</h3>
                                <p className="text-sm text-gray-600">{contact.details}</p>
                                <p className="text-xs text-gray-500">{contact.availability}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}