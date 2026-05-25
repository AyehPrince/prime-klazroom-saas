"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";
import api from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

function getOrdinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export default function ReportCardPage() {
  const { id } = useParams();
  const [selectedTerm, setSelectedTerm] = useState("");

  const { data: terms } = useQuery({
    queryKey: ["terms"],
    queryFn: async () => {
      const res = await api.get("/terms");
      return res.data;
    },
  });

  const { data: school } = useQuery({
  queryKey: ["school"],
  queryFn: async () => {
    const res = await api.get("/users/school");
    return res.data;
  },
});

  const { data: report, isLoading } = useQuery({
    queryKey: ["report", id, selectedTerm],
    queryFn: async () => {
      const res = await api.get(`/reports/student/${id}?termId=${selectedTerm}`);
      return res.data;
    },
    enabled: !!id && !!selectedTerm,
  });

  const handlePrint = () => {
    window.print();
  };

  const getGrade = (percentage: number) => {
    if (percentage >= 80) return { grade: "A", remark: "Excellent" };
    if (percentage >= 70) return { grade: "B", remark: "Very Good" };
    if (percentage >= 60) return { grade: "C", remark: "Good" };
    if (percentage >= 50) return { grade: "D", remark: "Average" };
    return { grade: "F", remark: "Below Average" };
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/students" />
        <main className="flex-1 p-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h2 className="text-2xl font-bold">Report Card</h2>
              <div className="flex items-center gap-4">
                <div className="space-y-1">
                  <Label>Select Term</Label>
                  <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select term" />
                    </SelectTrigger>
                    <SelectContent>
                      {terms?.map((t: any) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {report && (
                  <Button onClick={handlePrint} className="mt-5">
                    Print Report
                  </Button>
                )}
              </div>
            </div>

            {!selectedTerm && (
              <p className="text-muted-foreground text-sm">Select a term to generate the report card.</p>
            )}

            {isLoading && (
              <p className="text-muted-foreground text-sm">Generating report...</p>
            )}

            {report && (
              <div className="bg-background border rounded-lg p-8 space-y-6 print:border-0 print:shadow-none">
                <div className="text-center border-b pb-6">
                  <h1 className="text-2xl font-bold">{school?.name}</h1>
                  <h1 className="text-2xl font-bold">Student Report Card</h1>
                  <p className="text-muted-foreground mt-1">{report.student.class?.term?.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2 text-sm">
                    <h3 className="font-semibold text-base mb-3">Student Information</h3>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Full Name</span>
                      <span className="font-medium">{report.student.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Admission No.</span>
                      <span className="font-medium">{report.student.admissionNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Class</span>
                      <span className="font-medium">
                        {report.student.class?.level === "PRIMARY" ? "Class" : "JHS"} {report.student.class?.stage} — {report.student.class?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Class Teacher</span>
                      <span className="font-medium">{report.student.class?.teacher?.name}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <h3 className="font-semibold text-base mb-3">Performance Summary</h3>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Score</span>
                      <span className="font-medium">{report.totalScore} / {report.totalMaxScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Class Position</span>
                      <span className="font-bold text-lg">
                        {report.position}{getOrdinal(report.position)} / {report.totalStudents}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Average</span>
                      <span className="font-bold text-lg">{report.average}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Grade</span>
                      <span className="font-bold text-lg">{getGrade(report.average).grade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Remark</span>
                      <Badge variant="secondary">{getGrade(report.average).remark}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Attendance</span>
                      <span className="font-medium">{report.attendancePresent}/{report.attendanceTotal} days ({report.attendanceRate}%)</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Subject Performance</h3>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3">Assignment</th>
                        <th className="text-left p-3">Type</th>
                        <th className="text-center p-3">Score</th>
                        <th className="text-center p-3">Max</th>
                        <th className="text-center p-3">%</th>
                        <th className="text-center p-3">Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.assignments.map((a: any) => {
                        const grade = a.grades[0];
                        const percentage = grade ? Math.round((grade.score / a.maxScore) * 100) : 0;
                        const letterGrade = grade ? getGrade(percentage).grade : "—";
                        return (
                          <tr key={a.id} className="border-b last:border-0">
                            <td className="p-3">{a.title}</td>
                            <td className="p-3 text-muted-foreground">{a.type}</td>
                            <td className="p-3 text-center">{grade ? grade.score : "—"}</td>
                            <td className="p-3 text-center">{a.maxScore}</td>
                            <td className="p-3 text-center">{grade ? `${percentage}%` : "—"}</td>
                            <td className="p-3 text-center font-bold">{letterGrade}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="border-t pt-6 grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-8">Class Teacher's Signature</p>
                    <div className="border-t border-dashed pt-1">
                      <p>{report.student.class?.teacher?.name}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-8">Head Teacher's Signature</p>
                    <div className="border-t border-dashed pt-1">
                      <p>________________________</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}