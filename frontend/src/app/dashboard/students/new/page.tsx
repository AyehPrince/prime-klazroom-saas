"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Sidebar from "@/components/layout/Sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const STEPS = ["Personal Info", "Contact & Medical", "Guardian Details", "Class Assignment"];

interface Guardian {
  name: string;
  relationship: string;
  phone: string;
  phoneAlt: string;
  email: string;
}

interface FormData {
  name: string;
  admissionNumber: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
  allergies: string;
  healthInsurance: string;
  classId: string;
  guardians: Guardian[];
}

export default function NewStudentPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>({
    name: "",
    admissionNumber: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
    bloodGroup: "",
    allergies: "",
    healthInsurance: "",
    classId: "",
    guardians: [
      { name: "", relationship: "", phone: "", phoneAlt: "", email: "" },
    ],
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await api.post("/students", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Student registered successfully!");
      router.push("/dashboard/students");
    },
    onError: () => {
      toast.error("Failed to register student.");
    },
  });

  const { data: classes } = useQuery({
  queryKey: ["classes"],
  queryFn: async () => {
    const res = await api.get("/classes");
    return res.data;
  },
});

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateGuardian = (index: number, field: keyof Guardian, value: string) => {
    setForm((prev) => {
      const guardians = [...prev.guardians];
      guardians[index] = { ...guardians[index], [field]: value };
      return { ...prev, guardians };
    });
  };

  const addGuardian = () => {
    setForm((prev) => ({
      ...prev,
      guardians: [
        ...prev.guardians,
        { name: "", relationship: "", phone: "", phoneAlt: "", email: "" },
      ],
    }));
  };

  const handleSubmit = () => {
    createMutation.mutate(form);
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/students" />
        <main className="flex-1 p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-6">Register New Student</h2>
              <div className="flex items-center gap-2">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                        i === step
                          ? "bg-primary text-primary-foreground"
                          : i < step
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </div>
                    <span className={`text-sm hidden md:block ${i === step ? "font-medium" : "text-muted-foreground"}`}>
                      {s}
                    </span>
                    {i < STEPS.length - 1 && (
                      <div className={`h-px w-8 ${i < step ? "bg-primary" : "bg-muted"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-background border rounded-lg p-6 space-y-4">
              {step === 0 && (
                <>
                  <h3 className="font-semibold text-lg">Personal Information</h3>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="e.g. Kofi Mensah"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">Date of Birth</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={form.dateOfBirth}
                        onChange={(e) => updateField("dateOfBirth", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <Select value={form.gender} onValueChange={(v) => updateField("gender", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MALE">Male</SelectItem>
                          <SelectItem value="FEMALE">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h3 className="font-semibold text-lg">Contact & Medical</h3>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="e.g. 0244000000"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email (optional)</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="kofi@school.com"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Home Address</Label>
                    <Input
                      id="address"
                      placeholder="e.g. Accra, Ghana"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bloodGroup">Blood Group</Label>
                      <Select value={form.bloodGroup} onValueChange={(v) => updateField("bloodGroup", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                            <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="healthInsurance">Health Insurance No.</Label>
                      <Input
                        id="healthInsurance"
                        placeholder="e.g. NHIS123456"
                        value={form.healthInsurance}
                        onChange={(e) => updateField("healthInsurance", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="allergies">Known Allergies</Label>
                    <Input
                      id="allergies"
                      placeholder="e.g. Peanuts, Penicillin (leave blank if none)"
                      value={form.allergies}
                      onChange={(e) => updateField("allergies", e.target.value)}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">Guardian Details</h3>
                    <Button variant="outline" type="button" onClick={addGuardian}>
                      + Add Guardian
                    </Button>
                  </div>
                  {form.guardians.map((guardian, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <p className="text-sm font-medium text-muted-foreground">
                        Guardian {index + 1}
                      </p>
                      <div className="space-y-2">
                        <Label>Full Name *</Label>
                        <Input
                          placeholder="e.g. Ama Mensah"
                          value={guardian.name}
                          onChange={(e) => updateGuardian(index, "name", e.target.value)}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Relationship</Label>
                          <Select
                            value={guardian.relationship}
                            onValueChange={(v) => updateGuardian(index, "relationship", v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Father">Father</SelectItem>
                              <SelectItem value="Mother">Mother</SelectItem>
                              <SelectItem value="Guardian">Guardian</SelectItem>
                              <SelectItem value="Sibling">Sibling</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Primary Phone *</Label>
                          <Input
                            placeholder="e.g. 0244000000"
                            value={guardian.phone}
                            onChange={(e) => updateGuardian(index, "phone", e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Alt Phone</Label>
                          <Input
                            placeholder="e.g. 0201000000"
                            value={guardian.phoneAlt}
                            onChange={(e) => updateGuardian(index, "phoneAlt", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email (optional)</Label>
                          <Input
                            type="email"
                            placeholder="ama@gmail.com"
                            value={guardian.email}
                            onChange={(e) => updateGuardian(index, "email", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {step === 3 && (
                <>
                  <h3 className="font-semibold text-lg">Class Assignment</h3>
                  <p className="text-sm text-muted-foreground">
                    You can assign the student to a class now or do it later from the students list.
                  </p>
                 <div className="space-y-2">
                    <Label>Assign to Class (optional)</Label>
                    <Select value={form.classId} onValueChange={(v) => updateField("classId", v === "none" ? "" : v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a class" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Unassigned</SelectItem>
                            {classes?.map((cls: any) => (
                                <SelectItem key={cls.id} value={cls.id}>
                                    {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                            </SelectItem>
              ))}
                        </SelectContent>
                    </Select>
                </div>
                  <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Admission No:</span> Auto-generated</p>
                    <p><span className="text-muted-foreground">Name:</span> {form.name || "—"}</p>
                    <p><span className="text-muted-foreground">DOB:</span> {form.dateOfBirth || "—"}</p>
                    <p><span className="text-muted-foreground">Gender:</span> {form.gender || "—"}</p>
                    <p><span className="text-muted-foreground">Phone:</span> {form.phone || "—"}</p>
                    <p><span className="text-muted-foreground">Guardians:</span> {form.guardians.length}</p>
                  </div>
                </>
              )}

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => step === 0 ? router.push("/dashboard/students") : setStep(step - 1)}
                >
                  {step === 0 ? "Cancel" : "Back"}
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button onClick={() => setStep(step + 1)} disabled={!form.name}>
                    Next
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Registering..." : "Register Student"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}