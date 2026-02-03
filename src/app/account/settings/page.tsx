"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { 
  KeyRound, 
  ShieldCheck, 
  Smartphone, 
  Mail, 
  User, 
  Phone, 
  MapPin,
  Save,
  X,
  Edit3,
  Bell,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Upload,
  LogOut,
  Shield,
  Globe,
  Battery,
  RefreshCw,
  Check,
  Sparkles
} from "lucide-react";

interface AccountSettingsData {
  username: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
  twoFactor: {
    authenticator: boolean;
    sms: boolean;
    email: boolean;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'contacts';
    activityStatus: boolean;
    searchVisibility: boolean;
  };
  profilePicture?: string;
}

export default function AccountSettings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<AccountSettingsData | null>(null);
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false
  });
  const [saving, setSaving] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    loadUserData();
    loadActiveSessions();
  }, []);

  const loadUserData = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/auth/login");
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      
      const loadedProfile: AccountSettingsData = {
        username: userData.username || userData.fullName?.toLowerCase().replace(/\s+/g, '_') || "user",
        email: userData.email || "",
        name: userData.fullName || userData.name || "",
        phone: userData.phone || "",
        address: userData.address || "",
        profilePicture: userData.profilePicture,
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
        twoFactor: {
          authenticator: userData.twoFactor?.authenticator || false,
          sms: userData.twoFactor?.sms || true,
          email: userData.twoFactor?.email || false,
        },
        notifications: {
          email: userData.notifications?.email ?? true,
          push: userData.notifications?.push ?? false,
          sms: userData.notifications?.sms ?? true,
        },
        privacy: {
          profileVisibility: userData.privacy?.profileVisibility || 'private',
          activityStatus: userData.privacy?.activityStatus ?? true,
          searchVisibility: userData.privacy?.searchVisibility ?? true,
        }
      };
      
      setForm(loadedProfile);
    } catch (e) {
      console.error("Failed to parse user data", e);
      toast.error("Failed to load user data");
      router.push("/auth/login");
    } finally {
      setLoading(false);
    }
  };

  const loadActiveSessions = () => {
    // Simulate fetching active sessions
    setSessionCount(Math.floor(Math.random() * 3) + 1);
  };

  const onChange = <K extends keyof AccountSettingsData>(field: K, value: AccountSettingsData[K]) => {
    if (!form) return;
    
    if (field === 'newPassword') {
      const strength = calculatePasswordStrength(value as string);
      setPasswordStrength(strength);
    }
    
    setForm({ ...form, [field]: value });
  };

  const on2FAChange = (method: keyof AccountSettingsData["twoFactor"], value: boolean) => {
    if (!form) return;
    setForm({ 
      ...form, 
      twoFactor: { ...form.twoFactor, [method]: value } 
    });
  };

  const onNotificationChange = (method: keyof AccountSettingsData["notifications"], value: boolean) => {
    if (!form) return;
    setForm({ 
      ...form, 
      notifications: { ...form.notifications, [method]: value } 
    });
  };

  const onPrivacyChange = (
    field: keyof AccountSettingsData["privacy"],
    value: AccountSettingsData["privacy"][typeof field]
  ) => {
    if (!form) return;
    setForm({
      ...form,
      privacy: { ...form.privacy, [field]: value }
    });
  };

  const calculatePasswordStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };

  const getPasswordStrengthColor = (strength: number) => {
    if (strength < 50) return "bg-red-500";
    if (strength < 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const validateForm = (): boolean => {
    if (!form) return false;

    // Basic validation for required fields
    if (!form.name.trim()) {
      toast.error("Full name is required");
      return false;
    }

    if (!form.email.trim()) {
      toast.error("Email is required");
      return false;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    // Password validation if changing password
    if (form.newPassword || form.confirmNewPassword || form.oldPassword) {
      if (!form.oldPassword) {
        toast.error("Current password is required to change password");
        return false;
      }

      if (!form.newPassword) {
        toast.error("New password is required");
        return false;
      }

      if (form.newPassword.length < 8) {
        toast.error("Password must be at least 8 characters long");
        return false;
      }

      if (form.newPassword !== form.confirmNewPassword) {
        toast.error("New passwords do not match");
        return false;
      }
    }

    return true;
  };

  const saveChanges = async () => {
    if (!form || !validateForm()) return;
    
    setSaving(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        toast.error("User session expired");
        router.push("/auth/login");
        return;
      }

      const currentUser = JSON.parse(storedUser);
      
      const updatedUser = {
        ...currentUser,
        fullName: form.name,
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        twoFactor: form.twoFactor,
        notifications: form.notifications,
        privacy: form.privacy,
        ...(form.newPassword && { 
          password: form.newPassword,
          passwordLastChanged: new Date().toISOString()
        })
      };
      
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      const userSettings = {
        twoFactor: form.twoFactor,
        notifications: form.notifications,
        privacy: form.privacy,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(`user_settings_${currentUser.userId || currentUser.id}`, JSON.stringify(userSettings));
      
      toast.success("Settings saved successfully!");
      setEditMode(false);
      
      setForm(prev => prev ? {
        ...prev,
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: ""
      } : null);
      
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditMode(false);
    loadUserData();
  };

  const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && form) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should be less than 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const profilePicture = e.target?.result as string;
        setForm({ ...form, profilePicture });
        
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          userData.profilePicture = profilePicture;
          localStorage.setItem("user", JSON.stringify(userData));
        }
        
        toast.success("Profile picture updated!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoutAllSessions = () => {
    toast.success("All other sessions have been logged out");
    setSessionCount(1);
  };

  if (loading) {
    return <AccountSettingsSkeleton />;
  }

  if (!form) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-500">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p>No profile data found.</p>
          <Button 
            onClick={() => router.push("/auth/login")}
            className="mt-4"
          >
            Return to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-4 md:p-6 space-y-8">
        {/* Enhanced Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-indigo-600/10 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                  Account Settings
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Manage your account security and preferences
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            {!editMode ? (
              <Button 
                onClick={() => setEditMode(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Settings
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={cancelEdit}
                  className="border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                  disabled={saving}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  onClick={saveChanges}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Main Content with Enhanced Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="border-slate-200 dark:border-slate-700 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">Account Security</span>
                    <Badge variant={form.twoFactor.authenticator ? "default" : "secondary"}>
                      {form.twoFactor.authenticator ? "High" : "Medium"}
                    </Badge>
                  </div>
                  <Progress 
                    value={form.twoFactor.authenticator ? 100 : 50} 
                    className="h-2"
                  />
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Active Sessions</span>
                    <Badge variant="outline">{sessionCount}</Badge>
                  </div>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout All
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Logout All Sessions?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will log you out from all devices except this one. You&apos;ll need to log in again on other devices.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLogoutAllSessions}>
                          Confirm
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-1 rounded-xl">
                <TabsTrigger value="profile" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="security" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Security
                </TabsTrigger>
                <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="privacy" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700">
                  <Globe className="w-4 h-4 mr-2" />
                  Privacy
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-6">
                <Card className="border-slate-200 dark:border-slate-700 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-blue-600" />
                      Profile Information
                    </CardTitle>
                    <CardDescription>
                      Update your personal information and profile settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Enhanced Avatar Section */}
                    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-xl border">
                      <div className="relative group">
                        <Avatar className="h-32 w-32 border-4 border-white dark:border-slate-700 shadow-2xl">
                          <AvatarImage 
                            src={form.profilePicture || "/default-avatar.png"} 
                            alt={form.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="text-3xl bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                            {form.name?.[0]?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        {editMode && (
                          <label className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <Upload className="w-6 h-6 text-white" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleProfilePictureChange}
                            />
                          </label>
                        )}
                      </div>
                      <div className="text-center sm:text-left">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          {form.name || "No name set"}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400 mt-1">
                          {form.email || "No email set"}
                        </p>
                        <div className="flex items-center gap-2 mt-3">
                          <Badge variant="secondary" className="bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 dark:from-blue-900 dark:to-purple-900 dark:text-blue-300">
                            @{form.username}
                          </Badge>
                          <Badge variant="outline" className="border-green-200 text-green-700 dark:text-green-300">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Form Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { 
                          label: "Full Name *", 
                          icon: User, 
                          value: form.name, 
                          field: "name",
                          placeholder: "Enter your full name"
                        },
                        { 
                          label: "Email *", 
                          icon: Mail, 
                          value: form.email, 
                          field: "email",
                          placeholder: "Enter your email",
                          type: "email"
                        },
                        { 
                          label: "Phone", 
                          icon: Phone, 
                          value: form.phone, 
                          field: "phone",
                          placeholder: "Enter your phone number",
                          type: "tel"
                        },
                        { 
                          label: "Address", 
                          icon: MapPin, 
                          value: form.address, 
                          field: "address",
                          placeholder: "Enter your address",
                          span: "md:col-span-2"
                        }
                      ].map((field) => (
                        <div key={field.field} className={field.span || ""}>
                          <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                            {field.label}
                          </Label>
                          <div className="relative">
                            <field.icon className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                              type={field.type || "text"}
                              value={field.value}
                              disabled={!editMode}
                              onChange={(e) => onChange(field.field as keyof AccountSettingsData, e.target.value)}
                              className="pl-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                              placeholder={field.placeholder}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                {/* Password Change Card */}
                <Card className="border-slate-200 dark:border-slate-700 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-blue-600" />
                      Password & Security
                    </CardTitle>
                    <CardDescription>
                      Update your password and enhance account security
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {["old", "new", "confirm"].map((type) => {
                      const labels = {
                        old: "Current Password",
                        new: "New Password",
                        confirm: "Confirm New Password"
                      };
                      const placeholders = {
                        old: "Enter current password",
                        new: "Enter new password",
                        confirm: "Confirm new password"
                      };
                      const field = type as keyof typeof showPasswords;
                      
                      return (
                        <div key={type} className="space-y-2">
                          <Label>{labels[field]}</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                              type={showPasswords[field] ? "text" : "password"}
                              placeholder={placeholders[field]}
                              disabled={!editMode}
                              value={form[field === "old" ? "oldPassword" : field === "new" ? "newPassword" : "confirmNewPassword"]}
                              onChange={(e) => onChange(field === "old" ? "oldPassword" : field === "new" ? "newPassword" : "confirmNewPassword", e.target.value)}
                              className="pl-10 pr-12 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                              onClick={() => togglePasswordVisibility(field)}
                              disabled={!editMode}
                            >
                              {showPasswords[field] ? (
                                <EyeOff className="h-4 w-4 text-slate-400" />
                              ) : (
                                <Eye className="h-4 w-4 text-slate-400" />
                              )}
                            </Button>
                          </div>
                          
                          {field === "new" && form.newPassword && (
                            <div className="space-y-2">
                              <Progress 
                                value={passwordStrength} 
                                className={`h-2 ${getPasswordStrengthColor(passwordStrength)}`}
                              />
                              <div className="flex justify-between text-xs text-slate-500">
                                <span>Weak</span>
                                <span>Strong</span>
                              </div>
                            </div>
                          )}
                          
                          {field === "confirm" && form.confirmNewPassword && form.newPassword && (
                            <div className={`flex items-center gap-2 text-sm ${
                              form.newPassword === form.confirmNewPassword 
                                ? 'text-green-600' 
                                : 'text-red-600'
                            }`}>
                              {form.newPassword === form.confirmNewPassword ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <AlertCircle className="w-4 h-4" />
                              )}
                              <span>
                                {form.newPassword === form.confirmNewPassword 
                                  ? 'Passwords match' 
                                  : 'Passwords do not match'
                                }
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>

                {/* Enhanced Two-Factor Authentication */}
                <Card className="border-slate-200 dark:border-slate-700 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-blue-600" />
                      Two-Factor Authentication
                    </CardTitle>
                    <CardDescription>
                      Add an extra layer of security to your account
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      {
                        method: "authenticator",
                        title: "Authenticator App",
                        description: "Use apps like Google Authenticator or Authy",
                        icon: Smartphone,
                        color: "blue",
                        recommended: true
                      },
                      {
                        method: "sms",
                        title: "SMS Verification",
                        description: "Receive codes via text message",
                        icon: Smartphone,
                        color: "green"
                      },
                      {
                        method: "email",
                        title: "Email Verification",
                        description: "Receive codes via email",
                        icon: Mail,
                        color: "purple"
                      }
                    ].map((item) => (
                      <div 
                        key={item.method}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                          form.twoFactor[item.method as keyof typeof form.twoFactor]
                            ? "border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-900/20"
                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-lg bg-${item.color}-100 dark:bg-${item.color}-900`}>
                            <item.icon className={`w-5 h-5 text-${item.color}-600 dark:text-${item.color}-400`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {item.title}
                              </p>
                              {item.recommended && (
                                <Badge variant="default" className="text-xs">
                                  Recommended
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={form.twoFactor[item.method as keyof typeof form.twoFactor]}
                          onCheckedChange={(v) => on2FAChange(item.method as keyof typeof form.twoFactor, v)}
                          disabled={!editMode}
                        />
                      </div>
                    ))}
                  </CardContent>
                  <CardFooter className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-b-xl border-t">
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Battery className="w-4 h-4" />
                      <span>
                        {form.twoFactor.authenticator 
                          ? "High security level enabled" 
                          : "Enable 2FA for better security"
                        }
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6">
                <Card className="border-slate-200 dark:border-slate-700 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-blue-600" />
                      Notification Preferences
                    </CardTitle>
                    <CardDescription>
                      Choose how you want to receive notifications
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      {
                        method: "email",
                        title: "Email Notifications",
                        description: "Receive updates, alerts, and newsletters via email",
                        icon: Mail,
                        color: "orange"
                      },
                      {
                        method: "push",
                        title: "Push Notifications",
                        description: "Get instant browser notifications for important updates",
                        icon: Bell,
                        color: "blue"
                      },
                      {
                        method: "sms",
                        title: "SMS Alerts",
                        description: "Receive critical alerts via text message",
                        icon: Smartphone,
                        color: "green"
                      }
                    ].map((item) => (
                      <div 
                        key={item.method}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-lg bg-${item.color}-100 dark:bg-${item.color}-900`}>
                            <item.icon className={`w-5 h-5 text-${item.color}-600 dark:text-${item.color}-400`} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {item.title}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={form.notifications[item.method as keyof typeof form.notifications]}
                          onCheckedChange={(v) => onNotificationChange(item.method as keyof typeof form.notifications, v)}
                          disabled={!editMode}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Privacy Tab */}
              <TabsContent value="privacy" className="space-y-6">
                <Card className="border-slate-200 dark:border-slate-700 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="w-5 h-5 text-blue-600" />
                      Privacy Settings
                    </CardTitle>
                    <CardDescription>
                      Control your privacy and visibility settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                          Profile Visibility
                        </Label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {[
                            { value: "public", label: "Public", desc: "Anyone can see your profile" },
                            { value: "private", label: "Private", desc: "Only you can see your profile" },
                            { value: "contacts", label: "Contacts Only", desc: "Only your contacts can see" }
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => editMode && onPrivacyChange("profileVisibility", option.value as 'public' | 'private' | 'contacts')}
                              className={`p-4 rounded-xl border text-left transition-all ${
                                form.privacy.profileVisibility === option.value
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                  : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              } ${!editMode ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                              disabled={!editMode}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`w-4 h-4 rounded-full border-2 ${
                                  form.privacy.profileVisibility === option.value
                                    ? "border-blue-500 bg-blue-500"
                                    : "border-slate-300 dark:border-slate-600"
                                }`} />
                                <span className="font-medium text-slate-900 dark:text-white">
                                  {option.label}
                                </span>
                              </div>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {option.desc}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              Show Activity Status
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Let others see when you&apos;re active
                            </p>
                          </div>
                          <Switch
                            checked={form.privacy.activityStatus}
                            onCheckedChange={(v) => onPrivacyChange("activityStatus", v)}
                            disabled={!editMode}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              Search Visibility
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Allow your profile to appear in search results
                            </p>
                          </div>
                          <Switch
                            checked={form.privacy.searchVisibility}
                            onCheckedChange={(v) => onPrivacyChange("searchVisibility", v)}
                            disabled={!editMode}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </main>
  );
}

function AccountSettingsSkeleton() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-6 space-y-8">
        <Skeleton className="h-8 w-64" />
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </TabsList>
          
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-20 w-20 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}