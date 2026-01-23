"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import FileUpload from "@/components/custom/file-upload";
import { CollegeSelector } from "@/components/custom/college-selector";
import {
  IconInfoCircle,
  IconUser,
  IconCertificate,
  IconCreditCard,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconBuildingBank,
  IconWallet,
  IconShieldCheck,
  IconAlertCircle
} from "@tabler/icons-react";

type FormData = {
  name: string;
  email: string;
  phone: string;
  nid: string;
  school: string;
  examId: string;
  transcript: File | null;
  certificates: File | null;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  college: string;
  motivation: string;
  paymentMethod: string;
  paymentRef: string;
  cardNumber: string;
  cardExpiry: string;
  cardCVC: string;
  cardName: string;
  bankName: string;
  accountNumber: string;
  paymentReceipt: File | null;
  termsAccepted: boolean;
};

type PaymentMethod = "credit_card" | "bank_transfer" | "mobile_money";

type StepConfig = {
  title: string;
  icon: React.ReactNode;
  description: string;
  content: React.ReactNode;
};

export default function MultiStepForm() {
  const isApplicationOpen = true;
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    nid: "",
    school: "",
    examId: "",
    transcript: null,
    certificates: null,
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    college: "",
    motivation: "",
    paymentMethod: "",
    paymentRef: "",
    cardNumber: "",
    cardExpiry: "",
    cardCVC: "",
    cardName: "",
    bankName: "",
    accountNumber: "",
    paymentReceipt: null,
    termsAccepted: false,
  });
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("credit_card");

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const steps: StepConfig[] = [
    {
      title: "Personal Information",
      icon: <IconUser size={20} />,
      description: "Tell us about yourself",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-medium">
                Full Name *
              </Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address *
              </Label>
              <Input
                id="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                type="email"
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="phone" className="text-sm font-medium">
                Phone Number *
              </Label>
              <Input
                id="phone"
                placeholder="+252 XXX XXX XXX"
                value={formData.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="nid" className="text-sm font-medium">
                National ID *
              </Label>
              <Input
                id="nid"
                placeholder="National ID number"
                value={formData.nid}
                onChange={(e) => updateField("nid", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Academic Information",
      icon: <IconCertificate size={20} />,
      description: "Your educational background",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="school" className="text-sm font-medium">
                High School Name *
              </Label>
              <Input
                id="school"
                placeholder="Name of your high school"
                value={formData.school}
                onChange={(e) => updateField("school", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="examId" className="text-sm font-medium">
                Exam ID *
              </Label>
              <Input
                id="examId"
                placeholder="High school exam identification"
                value={formData.examId}
                onChange={(e) => updateField("examId", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Label className="text-sm font-medium">Academic Transcript *</Label>
              <FileUpload
                label="Upload Transcript"
                accept=".pdf,.jpg,.png,.doc,.docx"
                onChange={(file) => updateField("transcript", file)}
              />
              <div className="flex items-center gap-2 text-sm">
                {formData.transcript ? (
                  <span className="text-green-600 font-medium flex items-center gap-1">
                    <IconCheck size={16} />
                    Uploaded: {formData.transcript.name}
                  </span>
                ) : (
                  <span className="text-gray-500 flex items-center gap-1">
                    <IconAlertCircle size={16} />
                    PDF, JPG, PNG, DOC up to 10MB
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-medium">Other Certificates</Label>
              <FileUpload
                label="Upload Certificates"
                accept=".pdf,.jpg,.png,.doc,.docx"
                onChange={(file) => updateField("certificates", file)}
              />
              <div className="flex items-center gap-2 text-sm">
                {formData.certificates ? (
                  <span className="text-green-600 font-medium flex items-center gap-1">
                    <IconCheck size={16} />
                    Uploaded: {formData.certificates.name}
                  </span>
                ) : (
                  <span className="text-gray-500">
                    Optional: Awards, achievements, etc.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Parent/Guardian Information",
      icon: <IconUser size={20} />,
      description: "Emergency contact details",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="parentName" className="text-sm font-medium">
                Parent/Guardian Name *
              </Label>
              <Input
                id="parentName"
                placeholder="Full name of parent or guardian"
                value={formData.parentName}
                onChange={(e) => updateField("parentName", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="parentPhone" className="text-sm font-medium">
                Parent Phone *
              </Label>
              <Input
                id="parentPhone"
                placeholder="Parent's phone number"
                value={formData.parentPhone}
                onChange={(e) => updateField("parentPhone", e.target.value)}
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2 space-y-3">
              <Label htmlFor="parentEmail" className="text-sm font-medium">
                Parent Email (Optional)
              </Label>
              <Input
                id="parentEmail"
                placeholder="parent.email@example.com"
                value={formData.parentEmail}
                onChange={(e) => updateField("parentEmail", e.target.value)}
                type="email"
                className="focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Program Selection",
      icon: <IconInfoCircle size={20} />,
      description: "Choose your desired program",
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            <Label className="text-sm font-medium">Select Your Preferred College *</Label>
            <CollegeSelector 
              onSelect={(c) => updateField("college", c)} 
              value={formData.college} 
            />
          </div>
          
          <div className="space-y-4">
            <Label htmlFor="motivation" className="text-sm font-medium">
              Motivation Letter *
            </Label>
            <Textarea
              id="motivation"
              placeholder="Describe your interest in this program, your career goals, and why you believe you're a good fit..."
              value={formData.motivation}
              onChange={(e) => updateField("motivation", e.target.value)}
              rows={6}
              className="resize-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <IconInfoCircle size={16} />
              Minimum 200 characters recommended
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Payment Information",
      icon: <IconCreditCard size={20} />,
      description: "Pay your application fee",
      content: (
        <div className="space-y-8">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Application Fee Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Application Fee</span>
                <span className="font-semibold">$50.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processing Fee</span>
                <span className="font-semibold">$2.50</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-green-600">$52.50</span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Label className="text-sm font-medium">Payment Method *</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PaymentOption
                method="credit_card"
                title="Credit/Debit Card"
                icon={<IconCreditCard size={24} />}
                description="Pay securely with your card"
                selected={selectedPayment === "credit_card"}
                onSelect={setSelectedPayment}
              />
              <PaymentOption
                method="bank_transfer"
                title="Bank Transfer"
                icon={<IconBuildingBank size={24} />}
                description="Transfer directly to our bank"
                selected={selectedPayment === "bank_transfer"}
                onSelect={setSelectedPayment}
              />
              <PaymentOption
                method="mobile_money"
                title="Mobile Money"
                icon={<IconWallet size={24} />}
                description="Pay via mobile wallet"
                selected={selectedPayment === "mobile_money"}
                onSelect={setSelectedPayment}
              />
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              {selectedPayment === "credit_card" && (
                <CreditCardForm formData={formData} updateField={updateField} />
              )}
              {selectedPayment === "bank_transfer" && (
                <BankTransferForm formData={formData} updateField={updateField} />
              )}
              {selectedPayment === "mobile_money" && (
                <MobileMoneyForm formData={formData} updateField={updateField} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="terms"
                  checked={formData.termsAccepted}
                  onCheckedChange={(checked) => updateField("termsAccepted", checked as boolean)}
                />
                <Label htmlFor="terms" className="text-sm leading-relaxed">
                  I certify that all information provided is accurate and complete. I agree to the{" "}
                  <a
                    href="/terms-and-conditions.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline font-medium hover:text-blue-700"
                  >
                    terms and conditions
                  </a>
                  {" "}and understand that providing false information may result in application rejection.
                </Label>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  const next = () => {
    setStep((s) => Math.min(s + 1, steps.length));
  };

  const prev = () => {
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = () => {
    alert("Application submitted successfully! You will receive a confirmation email shortly.");
    console.log("formData", formData);
  };

  if (!isApplicationOpen) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Applications Closed</h1>
        <p className="text-lg text-gray-700">We are not accepting applications at this time. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-600">
            Step {step} of {steps.length}
          </span>
          <span className="text-sm font-medium text-blue-600">
            {Math.round((step / steps.length) * 100)}% Complete
          </span>
        </div>
        <Progress value={(step / steps.length) * 100} className="h-2" />
      </div>

      <Card className="border shadow-lg">
        <CardHeader className="pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              {steps[step - 1].icon}
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {steps[step - 1].title}
              </CardTitle>
              <CardDescription className="text-gray-600 text-base">
                {steps[step - 1].description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-8 space-y-8">
          {steps[step - 1].content}

          <div className="flex justify-between pt-8 border-t">
            <div>
              {step > 1 && (
                <Button onClick={prev} variant="outline" className="flex items-center gap-2">
                  <IconArrowLeft size={16} />
                  Back
                </Button>
              )}
            </div>
            <div>
              {step < steps.length ? (
                <Button onClick={next} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                  Continue
                  <IconArrowRight size={16} />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  disabled={!formData.termsAccepted}
                >
                  <IconShieldCheck size={16} />
                  Submit Application
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step Indicators */}
      <div className="flex justify-center mt-8 space-x-3">
        {steps.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index + 1 === step 
                ? 'bg-blue-600 scale-125' 
                : index + 1 < step 
                ? 'bg-green-500' 
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// Payment Option Component
function PaymentOption({ 
  method, 
  title, 
  icon, 
  description, 
  selected, 
  onSelect 
}: {
  method: PaymentMethod;
  title: string;
  icon: React.ReactNode;
  description: string;
  selected: boolean;
  onSelect: (method: PaymentMethod) => void;
}) {
  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        selected 
          ? 'border-blue-500 ring-2 ring-blue-500 ring-opacity-20' 
          : 'border-gray-200'
      }`}
      onClick={() => onSelect(method)}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 rounded-lg ${
            selected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
          }`}>
            {icon}
          </div>
          <span className="font-semibold text-gray-800">{title}</span>
        </div>
        <p className="text-sm text-gray-600">{description}</p>
      </CardContent>
    </Card>
  );
}

// Credit Card Form Component
function CreditCardForm({ 
  formData, 
  updateField 
}: { 
  formData: FormData; 
  updateField: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <h4 className="font-semibold text-gray-800 text-lg">Credit/Debit Card Details</h4>
      <div className="space-y-4">
        <div className="space-y-3">
          <Label htmlFor="cardName" className="text-sm font-medium">Cardholder Name</Label>
          <Input
            id="cardName"
            placeholder="Name on card"
            value={formData.cardName}
            onChange={(e) => updateField("cardName", e.target.value)}
            className="focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-3">
          <Label htmlFor="cardNumber" className="text-sm font-medium">Card Number</Label>
          <Input
            id="cardNumber"
            placeholder="1234 5678 9012 3456"
            value={formData.cardNumber}
            onChange={(e) => updateField("cardNumber", e.target.value)}
            className="focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <Label htmlFor="cardExpiry" className="text-sm font-medium">Expiry Date</Label>
            <Input
              id="cardExpiry"
              placeholder="MM/YY"
              value={formData.cardExpiry}
              onChange={(e) => updateField("cardExpiry", e.target.value)}
              className="focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-3">
            <Label htmlFor="cardCVC" className="text-sm font-medium">CVC</Label>
            <Input
              id="cardCVC"
              placeholder="123"
              value={formData.cardCVC}
              onChange={(e) => updateField("cardCVC", e.target.value)}
              className="focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Bank Transfer Form Component
function BankTransferForm({ 
  formData, 
  updateField 
}: { 
  formData: FormData; 
  updateField: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <h4 className="font-semibold text-gray-800 text-lg">Bank Transfer Details</h4>
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4 text-sm">
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Bank Name:</span>
              <span className="font-semibold">Dahabshiil Bank</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Account Name:</span>
              <span className="font-semibold">University of Hargeisa</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Account Number:</span>
              <span className="font-semibold">1234567890</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">SWIFT Code:</span>
              <span className="font-semibold">DHBSOMXXX</span>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-4">
        <div className="space-y-3">
          <Label htmlFor="bankName" className="text-sm font-medium">Your Bank Name</Label>
          <Input
            id="bankName"
            placeholder="Name of your bank"
            value={formData.bankName}
            onChange={(e) => updateField("bankName", e.target.value)}
            className="focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-3">
          <Label htmlFor="paymentRef" className="text-sm font-medium">Transaction Reference</Label>
          <Input
            id="paymentRef"
            placeholder="Bank transfer reference number"
            value={formData.paymentRef}
            onChange={(e) => updateField("paymentRef", e.target.value)}
            className="focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-4">
          <Label className="text-sm font-medium">Upload Transfer Receipt</Label>
          <FileUpload
            label="Upload Receipt"
            accept=".pdf,.jpg,.png"
            onChange={(file) => updateField("paymentReceipt", file)}
          />
          {formData.paymentReceipt && (
            <p className="text-sm text-green-700 flex items-center gap-1">
              <IconCheck size={16} /> Uploaded: {formData.paymentReceipt.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Mobile Money Form Component
function MobileMoneyForm({ 
  formData, 
  updateField 
}: { 
  formData: FormData; 
  updateField: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <h4 className="font-semibold text-gray-800 text-lg">Mobile Money Payment</h4>
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4 text-sm">
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Provider:</span>
              <span className="font-semibold">eDahab</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Number:</span>
              <span className="font-semibold">+252 63 123 4567</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Name:</span>
              <span className="font-semibold">University of Hargeisa</span>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-4">
        <div className="space-y-3">
          <Label htmlFor="mobilePaymentRef" className="text-sm font-medium">Transaction ID</Label>
          <Input
            id="mobilePaymentRef"
            placeholder="Mobile money transaction ID"
            value={formData.paymentRef}
            onChange={(e) => updateField("paymentRef", e.target.value)}
            className="focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-4">
          <Label className="text-sm font-medium">Upload Payment Screenshot</Label>
          <FileUpload
            label="Upload Screenshot"
            accept=".jpg,.png"
            onChange={(file) => updateField("paymentReceipt", file)}
          />
          {formData.paymentReceipt && (
            <p className="text-sm text-green-700 flex items-center gap-1">
              <IconCheck size={16} /> Uploaded: {formData.paymentReceipt.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}