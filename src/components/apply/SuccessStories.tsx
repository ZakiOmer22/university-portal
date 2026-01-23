import { FaQuoteLeft, FaStar } from "react-icons/fa";

export default function SuccessStories() {
    const stories = [
        {
            name: "Ahmed Mohamed",
            program: "Computer Science",
            quote: "The application process was smooth and the support team was incredibly helpful throughout my journey.",
            rating: 5,
            year: "2023"
        },
        {
            name: "Aisha Hassan",
            program: "Business Administration",
            quote: "I received my admission decision within a week and the online system made everything so convenient.",
            rating: 5,
            year: "2022"
        },
        {
            name: "Omar Ali",
            program: "Engineering",
            quote: "The step-by-step guidance made applying straightforward. Highly recommended for all prospective students.",
            rating: 4,
            year: "2023"
        }
    ];

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaQuoteLeft className="text-purple-500" /> Student Success Stories
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stories.map((story, index) => (
                    <div key={index} className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-100">
                        <div className="flex items-center gap-1 mb-3">
                            {[...Array(story.rating)].map((_, i) => (
                                <FaStar key={i} className="text-yellow-400 text-sm" />
                            ))}
                        </div>
                        <p className="text-gray-700 italic mb-4">&quot;{story.quote}&quot;</p>
                        <div className="border-t pt-3">
                            <h4 className="font-semibold text-gray-800">{story.name}</h4>
                            <p className="text-sm text-gray-600">{story.program} • {story.year}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}