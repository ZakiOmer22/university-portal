import { useState } from "react";
import { FaChevronDown, FaChevronUp, FaQuestionCircle } from "react-icons/fa";

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const faqs = [
        {
            question: "What is the application deadline?",
            answer: "The main application deadline is December 31, 2024. However, we recommend applying early as some programs have limited seats."
        },
        {
            question: "Can I apply to multiple programs?",
            answer: "Yes, you can apply to up to 3 different programs. Each application will be reviewed separately."
        },
        {
            question: "Is there an application fee?",
            answer: "Yes, there is a $50 non-refundable application fee that covers the processing of your application."
        },
        {
            question: "How long does the admission decision take?",
            answer: "Most applicants receive a decision within 2-3 weeks after submitting a complete application."
        },
        {
            question: "What documents do I need to submit?",
            answer: "You'll need your high school transcripts, national ID, passport photos, and any additional certificates or recommendation letters."
        },
        {
            question: "Can international students apply?",
            answer: "Yes, we welcome international students. Additional documents like passport copies and visa information may be required."
        },
        {
            question: "Is financial aid available?",
            answer: "Yes, we offer various scholarships and financial aid packages based on academic merit and financial need."
        },
        {
            question: "Can I defer my admission?",
            answer: "Yes, admitted students can request to defer their admission for up to one academic year."
        }
    ];

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaQuestionCircle className="text-blue-500" /> Frequently Asked Questions
            </h2>
            <div className="space-y-4">
                {faqs.map((faq, index) => (
                    <div key={index} className="border border-gray-200 rounded-xl overflow-hidden">
                        <button
                            className="w-full p-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                            onClick={() => toggleFAQ(index)}
                        >
                            <span className="font-semibold text-gray-800">{faq.question}</span>
                            {openIndex === index ? (
                                <FaChevronUp className="text-gray-500" />
                            ) : (
                                <FaChevronDown className="text-gray-500" />
                            )}
                        </button>
                        {openIndex === index && (
                            <div className="p-4 bg-gray-50 border-t border-gray-200">
                                <p className="text-gray-700">{faq.answer}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}