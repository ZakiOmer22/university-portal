import { FaMoneyBillWave, FaCreditCard, FaUniversity } from "react-icons/fa";

export default function FeeStructure() {
    const fees = [
        {
            type: "Application Fee",
            amount: "$50",
            description: "Non-refundable application processing fee",
            deadline: "Upon submission"
        },
        {
            type: "Registration Fee",
            amount: "$100",
            description: "One-time registration fee after acceptance",
            deadline: "Within 2 weeks of acceptance"
        },
        {
            type: "Tuition Deposit",
            amount: "$200",
            description: "Secures your spot in the program",
            deadline: "Before semester starts"
        }
    ];

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FaMoneyBillWave className="text-green-500" /> Fee Structure
            </h2>
            <div className="space-y-4">
                {fees.map((fee, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-green-50 to-blue-50">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-800">{fee.type}</h3>
                            <span className="text-lg font-bold text-green-600">{fee.amount}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{fee.description}</p>
                        <p className="text-xs text-gray-500">Deadline: {fee.deadline}</p>
                    </div>
                ))}
                
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 text-center">
                        💡 <strong>Financial aid available</strong> for eligible students
                    </p>
                </div>
            </div>
        </div>
    );
}