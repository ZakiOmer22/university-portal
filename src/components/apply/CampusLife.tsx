import { FaHome, FaUtensils, FaBook, FaHeart, FaUsers, FaTree } from "react-icons/fa";

export default function CampusLife() {
    const facilities = [
        {
            icon: <FaHome className="text-blue-500" />,
            title: "Student Housing",
            description: "Safe and comfortable on-campus accommodation",
            details: "24/7 security, Wi-Fi, laundry facilities"
        },
        {
            icon: <FaUtensils className="text-green-500" />,
            title: "Dining Services",
            description: "Multiple dining halls with diverse meal options",
            details: "Halal food, vegetarian options, international cuisine"
        },
        {
            icon: <FaBook className="text-purple-500" />,
            title: "Library & Study Spaces",
            description: "24/7 access to extensive academic resources",
            details: "500,000+ books, digital resources, group study rooms"
        },
        {
            icon: <FaHeart className="text-red-500" />,
            title: "Health Services",
            description: "On-campus medical clinic and counseling",
            details: "Free basic healthcare, mental health support"
        },
        {
            icon: <FaUsers className="text-orange-500" />,
            title: "Student Clubs",
            description: "50+ student organizations and clubs",
            details: "Sports, arts, culture, academic societies"
        },
        {
            icon: <FaTree className="text-teal-500" />,
            title: "Recreation Facilities",
            description: "Sports complex and recreational areas",
            details: "Gym, swimming pool, football fields, basketball courts"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaHome className="text-blue-500" /> Campus Life & Facilities
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
                {facilities.map((facility, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-xl hover:bg-blue-50 transition-colors">
                        <div className="flex items-start gap-3">
                            <div className="text-xl mt-1 text-blue-600">
                                {facility.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800 mb-1">{facility.title}</h3>
                                <p className="text-sm text-gray-600 mb-1">{facility.description}</p>
                                <p className="text-xs text-gray-500">{facility.details}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}