"use client";

import EligibilityInfo from "@/components/apply/EligibilityInfo";
import CollegeRules from "@/components/apply/CollegeRules";
import ChoosingTips from "@/components/apply/ChoosingTips";
import MultiStepForm from "@/components/apply/MultiStepForm";
import ApplicationTimeline from "@/components/apply/ApplicationTimeline";
import RequiredDocuments from "@/components/apply/RequiredDocuments";
import FeeStructure from "@/components/apply/FeeStructure";
import ContactSupport from "@/components/apply/ContactSupport";
import SuccessStories from "@/components/apply/SuccessStories";
import ScholarshipOpportunities from "@/components/apply/ScholarshipOpportunities";
import CampusLife from "@/components/apply/CampusLife";
import ProgramHighlights from "@/components/apply/ProgramHighlights";
import FAQSection from "@/components/apply/FAQSection";
import ImportantDates from "@/components/apply/ImportantDates";

export default function ApplyPage() {
    return (
        <main className="pt-20 pb-16 bg-gray-50 min-h-screen">
            {/* Hero Section */}
            <section className="mb-16 px-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        University of Hargeisa Application Portal
                    </h1>
                    <p className="text-lg text-gray-600 mb-8">
                        Begin your academic journey with one of Somalia&apos;s premier institutions of higher education
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-blue-600">95%</div>
                            <div className="text-sm text-gray-600">Acceptance</div>
                        </div>
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-green-600">50+</div>
                            <div className="text-sm text-gray-600">Programs</div>
                        </div>
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-purple-600">24/7</div>
                            <div className="text-sm text-gray-600">Support</div>
                        </div>
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-orange-600">100%</div>
                            <div className="text-sm text-gray-600">Online</div>
                        </div>
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-red-600">15K+</div>
                            <div className="text-sm text-gray-600">Students</div>
                        </div>
                        <div className="bg-white p-4 rounded border">
                            <div className="text-xl font-bold text-teal-600">40+</div>
                            <div className="text-sm text-gray-600">Countries</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Single Column Layout - Each Section Takes Full Width */}
            <div className="px-6 space-y-8 max-w-6xl mx-auto">
                
                {/* Application Timeline */}
                <section className="bg-white rounded-lg border p-8">
                    <ApplicationTimeline />
                </section>

                {/* Important Dates */}
                <section className="bg-white rounded-lg border p-8">
                    <ImportantDates />
                </section>

                {/* Required Documents */}
                <section className="bg-white rounded-lg border p-8">
                    <RequiredDocuments />
                </section>

                {/* Eligibility Information */}
                <section className="bg-white rounded-lg border p-8">
                    <EligibilityInfo />
                </section>

                {/* Program Highlights */}
                <section className="bg-white rounded-lg border p-8">
                    <ProgramHighlights />
                </section>

                {/* Scholarship Opportunities */}
                <section className="bg-white rounded-lg border p-8">
                    <ScholarshipOpportunities />
                </section>

                {/* College Rules */}
                <section className="bg-white rounded-lg border p-8">
                    <CollegeRules />
                </section>

                {/* Campus Life */}
                <section className="bg-white rounded-lg border p-8">
                    <CampusLife />
                </section>

                {/* Choosing Tips */}
                <section className="bg-white rounded-lg border p-8">
                    <ChoosingTips />
                </section>

                {/* Success Stories */}
                <section className="bg-white rounded-lg border p-8">
                    <SuccessStories />
                </section>

                {/* FAQ Section */}
                <section className="bg-white rounded-lg border p-8">
                    <FAQSection />
                </section>

                {/* Fee Structure */}
                <section className="bg-white rounded-lg border p-8">
                    <FeeStructure />
                </section>

                {/* Contact Support */}
                <section className="bg-white rounded-lg border p-8">
                    <ContactSupport />
                </section>

                {/* Application Form - Full Width at Bottom */}
                <section className="bg-white rounded-lg border p-8">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Application Form</h2>
                        <p className="text-gray-600">
                            Complete your application through our secure online portal
                        </p>
                    </div>
                    
                    <MultiStepForm />

                    <div className="mt-8 pt-8 border-t border-gray-200">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div>
                                <div className="font-medium text-gray-700">Secure Connection</div>
                                <div className="text-sm text-gray-500">SSL Encrypted</div>
                            </div>
                            <div>
                                <div className="font-medium text-gray-700">Average Time</div>
                                <div className="text-sm text-gray-500">15 Minutes</div>
                            </div>
                            <div>
                                <div className="font-medium text-gray-700">Data Protection</div>
                                <div className="text-sm text-gray-500">Fully Secure</div>
                            </div>
                            <div>
                                <div className="font-medium text-gray-700">Confirmation</div>
                                <div className="text-sm text-gray-500">Instant Email</div>
                            </div>
                        </div>
                    </div>
                </section>

            </div>
        </main>
    );
}