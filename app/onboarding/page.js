"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  User as UserIcon, 
  Camera, 
  ChevronRight, 
  ChevronLeft,
  X,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { cache } from "@/lib/cache";

export default function OnboardingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Load state from local storage or defaults
  const loadInitialState = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('skillswap_onboarding');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse onboarding state");
        }
      }
    }
    return {
      step: 1,
      formData: {
        name: session?.user?.name || "",
        username: "",
        bio: "",
        skillsOffered: [],
        skillsWanted: []
      }
    };
  };

  const initialState = loadInitialState();

  const [step, setStep] = useState(initialState.step);
  const [formData, setFormData] = useState(initialState.formData);
  const [newSkillOffered, setNewSkillOffered] = useState("");
  const [newSkillWanted, setNewSkillWanted] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync to local storage
  useEffect(() => {
    if (!isSuccess && typeof window !== 'undefined') {
      localStorage.setItem('skillswap_onboarding', JSON.stringify({ step, formData }));
    }
  }, [step, formData, isSuccess]);

  // If unauthenticated, redirect to login
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Auto redirect on success
  useEffect(() => {
    let timeout;
    if (isSuccess) {
      localStorage.removeItem('skillswap_onboarding'); // Clean up
      timeout = setTimeout(() => {
        router.push("/discover");
      }, 3000);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [isSuccess, router]);

  const handleNext = () => {
    if (step === 2) {
      if (formData.skillsOffered.length === 0 || formData.skillsWanted.length === 0) {
        setError("Please add at least 1 skill you can teach and 1 skill you want to learn.");
        return;
      }
    }
    setError("");
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError("");
    setStep(prev => prev - 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addSkill = (type, value, setValue) => {
    if (!value.trim()) return;
    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], value.trim()]
    }));
    setValue("");
    setError(""); // Clear any previous errors about missing skills
  };

  const removeSkill = (type, indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== indexToRemove)
    }));
  };

  const handleSubmit = async () => {
    if (!formData.bio.trim()) {
      setError("Please add a short bio to introduce yourself.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const payload = {
        name: formData.name || session?.user?.name,
        bio: formData.bio,
        skillsOffered: formData.skillsOffered.join(", "),
        skillsWanted: formData.skillsWanted.join(", ")
      };

      const res = await fetch("/api/users/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      const result = await res.json();
      if (result.success) {
        cache.profile = null; // Invalidate cache so AppShell refetches
        setIsSuccess(true);
      } else {
        setError("Failed to save profile: " + result.error);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") return null;

  if (isSuccess) {
    return (
      <AuthLayout>
        <div className="animate-in fade-in zoom-in-95 duration-500">
          <EmptyState
            icon={<CheckCircle2 className="w-12 h-12 text-emerald-500" />}
            title="🎉 Your SkillSwap profile is ready"
            description="You've successfully completed your profile. You'll be redirected to the discover page momentarily."
            actionLabel="Start Discovering"
            actionHref="/discover"
            className="border-none shadow-none"
          />
        </div>
      </AuthLayout>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Progress Bar Header */}
      <div className="w-full max-w-5xl mb-8 flex flex-col items-center">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-8">
          SkillSwap
        </h1>
        
        <div className="w-full max-w-md">
          <div className="flex justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-widest ${step >= 1 ? 'text-blue-600' : 'text-slate-400'}`}>Identity</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${step >= 2 ? 'text-blue-600' : 'text-slate-400'}`}>Skills</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${step >= 3 ? 'text-blue-600' : 'text-slate-400'}`}>About You</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden flex">
            <div className={`h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500 ease-out`} style={{ width: `${(step / 3) * 100}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden flex flex-col md:flex-row min-h-[500px] animate-in fade-in zoom-in-95 duration-500">
        
        {/* Left Informational Panel */}
        <div className="hidden md:flex w-1/3 bg-slate-50 p-10 flex-col justify-between border-r border-slate-100">
          <div>
            <Sparkles className="text-blue-500 mb-6 w-10 h-10" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              {step === 1 && "Let's set up your identity"}
              {step === 2 && "What are you swapping?"}
              {step === 3 && "Tell us about yourself"}
            </h2>
            <p className="text-slate-500 leading-relaxed">
              {step === 1 && "This is how other learners will see you on the platform. Make it friendly!"}
              {step === 2 && "SkillSwap works best when everyone gives and takes. Add the skills you excel at and those you're eager to learn."}
              {step === 3 && "A great bio helps you stand out and find the perfect match for a skill swap."}
            </p>
          </div>
          <div className="text-sm font-medium text-slate-400">
            Step {step} of 3
          </div>
        </div>

        {/* Right Interactive Form */}
        <div className="flex-1 p-8 sm:p-10 flex flex-col">
          
          <div className="flex-1">
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl border border-red-100 animate-in slide-in-from-top-2">
                {error}
              </div>
            )}

            {/* STEP 1: IDENTITY */}
            {step === 1 && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                  <div className="relative group cursor-pointer">
                    <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden group-hover:border-blue-500 transition-colors">
                      {session?.user?.image && !session?.user?.image.includes('ui-avatars') ? (
                        <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="text-slate-400 w-10 h-10 group-hover:text-blue-500 transition-colors" />
                      )}
                    </div>
                    <div className="absolute bottom-0 right-0 bg-blue-500 text-white p-1.5 rounded-full border-2 border-white shadow-sm">
                      <Camera size={14} />
                    </div>
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="font-bold text-slate-900">Profile Photo</h3>
                    <p className="text-sm text-slate-500">We&apos;ve pulled this from your account. Drag & drop support coming soon!</p>
                  </div>
                </div>

                <Input
                  label="Full Name"
                  name="name"
                  value={formData.name || session?.user?.name || ""}
                  onChange={handleChange}
                  placeholder="John Doe"
                  autoFocus
                />

                <Input
                  label="Username (Coming soon)"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="johndoe123"
                  helperText="Claim your unique handle. This feature is currently in preview."
                  rightElement={
                    formData.username.length > 2 ? <CheckCircle2 size={18} className="text-emerald-500" /> : null
                  }
                />
              </div>
            )}

            {/* STEP 2: SKILLS */}
            {step === 2 && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                {/* Teach */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">I can teach... <span className="text-red-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">Add at least 1 skill you are confident sharing with others.</p>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="e.g., React, Spanish, Piano"
                      value={newSkillOffered}
                      onChange={(e) => setNewSkillOffered(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('skillsOffered', newSkillOffered, setNewSkillOffered))}
                      containerClassName="flex-1"
                    />
                    <Button variant="secondary" onClick={() => addSkill('skillsOffered', newSkillOffered, setNewSkillOffered)}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 min-h-[40px]">
                    {formData.skillsOffered.map((skill, index) => (
                      <Badge key={`offered-${index}`} variant="primary" className="animate-in zoom-in duration-200">
                        {skill}
                        <button onClick={() => removeSkill('skillsOffered', index)} className="ml-2 hover:text-blue-900 focus:outline-none">
                          <X size={14} />
                        </button>
                      </Badge>
                    ))}
                    {formData.skillsOffered.length === 0 && (
                      <span className="text-sm text-slate-400 italic flex items-center">No skills added yet</span>
                    )}
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                {/* Learn */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">I want to learn... <span className="text-red-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">Add at least 1 skill you want to learn from others.</p>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="e.g., Python, Photography"
                      value={newSkillWanted}
                      onChange={(e) => setNewSkillWanted(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('skillsWanted', newSkillWanted, setNewSkillWanted))}
                      containerClassName="flex-1"
                    />
                    <Button variant="secondary" onClick={() => addSkill('skillsWanted', newSkillWanted, setNewSkillWanted)}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 min-h-[40px]">
                    {formData.skillsWanted.map((skill, index) => (
                      <Badge key={`wanted-${index}`} variant="success" className="animate-in zoom-in duration-200">
                        {skill}
                        <button onClick={() => removeSkill('skillsWanted', index)} className="ml-2 hover:text-emerald-900 focus:outline-none">
                          <X size={14} />
                        </button>
                      </Badge>
                    ))}
                    {formData.skillsWanted.length === 0 && (
                      <span className="text-sm text-slate-400 italic flex items-center">No skills added yet</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ABOUT YOU */}
            {step === 3 && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Bio <span className="text-red-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">Write a short introduction to help matches get to know you.</p>
                  <Textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Hi! I'm a software engineer looking to improve my Spanish speaking skills in exchange for coding help..."
                    rows={5}
                  />
                  <div className="flex justify-end mt-1">
                    <span className={`text-xs font-medium ${formData.bio.length < 50 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {formData.bio.length} characters {formData.bio.length < 50 ? '(aim for 50+)' : '✓'}
                    </span>
                  </div>
                </div>

                <Input
                  label="Experience Level"
                  disabled
                  placeholder="Mixed (Default)"
                  helperText="Granular experience levels coming soon."
                />
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
            {step > 1 ? (
              <Button variant="outline" onClick={handleBack} disabled={isLoading}>
                <ChevronLeft size={18} className="mr-1" /> Back
              </Button>
            ) : (
              <div></div> // Empty div for flex spacing
            )}

            {step < 3 ? (
              <Button variant="primary" onClick={handleNext}>
                Next <ChevronRight size={18} className="ml-1" />
              </Button>
            ) : (
              <Button variant="primary" onClick={handleSubmit} loading={isLoading}>
                Complete Profile <CheckCircle2 size={18} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
