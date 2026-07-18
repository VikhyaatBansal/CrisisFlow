"use client";
import { UserButton, useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";

export default function Dashboard() {
  const { user } = useUser();
  const [name, setName] = useState("");
  const [spec, setSpec] = useState("");
  
  // Resolution Form States
  const [activeReportId, setActiveReportId] = useState(null);
  const [reportText, setReportText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const incidents = useQuery(api.incidents.getIncidents);
  const profile = useQuery(api.engineers.getMyProfile);
  
  const saveSpec = useMutation(api.engineers.saveSpecialization);
  const acceptIncident = useMutation(api.incidents.acceptIncident);
  const rejectIncident = useMutation(api.incidents.rejectIncident);
  
  // Convex Storage File Upload ke liye mutations (Make sure to export these in your backend)
  const generateUploadUrl = useMutation(api.incidents.generateUploadUrl);
  const submitReport = useMutation(api.incidents.submitReport);

  if (profile === undefined || incidents === undefined) {
    return <div className="p-10 text-center text-gray-500 font-medium">Loading CrisisFlow Dashboard...</div>;
  }

  // 1. Profile Setup Logic
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <h2 className="text-2xl font-bold mb-6 text-blue-900">Complete your Profile</h2>
        <input 
          placeholder="Enter full name" 
          className="border p-3 rounded mb-4 w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onChange={(e) => setName(e.target.value)} 
        />
        <select 
          className="border p-3 rounded mb-6 w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onChange={(e) => setSpec(e.target.value)}
        >
          <option value="">Select Role</option>
          <option value="DevOps">DevOps</option>
          <option value="CyberSec">CyberSec</option>
          <option value="Backend">Backend</option>
          <option value="Frontend">Frontend</option>
        </select>
        <button 
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-bold transition-all"
          onClick={() => name && spec ? saveSpec({ spec, name }) : alert("Enter name and role!")}
        >
          Save Profile
        </button>
      </div>
    );
  }

  // 2. Filtered Tasks Logic (As per your instructions)
  // Alternate debug path using Profile link instead of Clerk raw ID
const myTasks = incidents?.filter(inc => {
  // Agar AI assignedToName bhej raha hai toh name match lagakar check karo
  const isNameMatch = inc.assignedToName === profile?.name;
  return isNameMatch && (inc.status === "In-Progress" || inc.status === "Accepted");
});

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex justify-between items-center p-6 bg-white shadow-sm border-b">
        <h1 className="text-2xl font-bold text-blue-900 tracking-tight">CrisisFlow</h1>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="font-semibold text-gray-800">{profile.name}</p>
            <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">{profile.specialization}</p>
          </div>
          <UserButton />
        </div>
      </nav>

      <main className="p-6 max-w-5xl mx-auto space-y-10">
        
        {/* ================= MY TASKS SECTION ================= */}
        <section>
          <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
            <span>🎯</span> My Assigned Tasks
          </h2>
          <div className="grid gap-4">
            {myTasks && myTasks.length > 0 ? myTasks.map(inc => (
              <div key={inc._id} className={`bg-white p-5 rounded-lg border-l-4 shadow-sm transition-all ${inc.status === "Accepted" ? "border-green-500" : "border-amber-500"}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{inc.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{inc.description}</p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${inc.status === "Accepted" ? "bg-green-50 text-green-700 border border-green-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
                    {inc.status === "In-Progress" ? "AI Assigned" : "Accepted"}
                  </span>
                </div>
                
                {inc.aiAnalysis && (
                  <p className="text-xs mt-3 italic text-blue-700 bg-blue-50/70 p-3 rounded-md border border-blue-100">
                    ✨ <span className="font-semibold">AI Analysis:</span> {inc.aiAnalysis}
                  </p>
                )}

                <div className="mt-4">
                  {/* Phase 1: AI Assigned (Status: In-Progress) -> Show Accept/Reject */}
                  {inc.status === "In-Progress" && (
                    <div className="flex gap-3">
                      <button 
                        className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md text-sm font-semibold transition-all shadow-sm"
                        onClick={() => acceptIncident({ incidentId: inc._id })}
                      >
                        Accept Task
                      </button>
                      <button 
                        className="bg-white hover:bg-gray-50 text-red-600 border border-red-200 px-5 py-2 rounded-md text-sm font-semibold transition-all"
                        onClick={() => rejectIncident({ incidentId: inc._id })}
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {/* Phase 2: Engineer Accepted (Status: Accepted) -> Show Submit Report Form */}
                  {inc.status === "Accepted" && (
                    <div className="mt-2">
                      {activeReportId === inc._id ? (
                        <div className="mt-3 p-4 border border-blue-200 rounded-xl bg-gradient-to-b from-blue-50/50 to-white space-y-4 shadow-inner">
                          <h4 className="font-bold text-sm text-blue-900">Submit Resolution Report</h4>
                          
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Resolution Details</label>
                            <textarea 
                              className="w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white" 
                              rows={3}
                              placeholder="Describe how the problem was resolved..." 
                              value={reportText}
                              onChange={(e) => setReportText(e.target.value)}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Upload Screenshot Proof</label>
                            <input 
                              type="file" 
                              accept="image/*"
                              className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer cursor-pointer border rounded-lg p-1 bg-white"
                              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                            />
                          </div>

                          <div className="flex gap-2 pt-2">
                            <button 
                              disabled={isSubmitting}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-semibold disabled:opacity-50 transition-all shadow-sm"
                              onClick={async () => {
                                if (!reportText) return alert("Please add description text!");
                                setIsSubmitting(true);
                                try {
                                  let storageId = undefined;
                                  
                                  // Agar file select ki hai toh convex storage upload triggers honge
                                  if (selectedFile) {
                                    const uploadUrl = await generateUploadUrl();
                                    const result = await fetch(uploadUrl, {
                                      method: "POST",
                                      headers: { "Content-Type": selectedFile.type },
                                      body: selectedFile,
                                    });
                                    const json = await result.json();
                                    storageId = json.storageId;
                                  }

                                  // Final payload submission to back-end
                                  await submitReport({
                                    incidentId: inc._id,
                                    reportText,
                                    screenshotStorageId: storageId
                                  });

                                  setActiveReportId(null);
                                  setReportText("");
                                  setSelectedFile(null);
                                } catch (err) {
                                  console.error("Upload failed:", err);
                                  alert("Failed to submit report.");
                                } finally {
                                  setIsSubmitting(false);
                                }
                              }}
                            >
                              {isSubmitting ? "Submitting..." : "Confirm & Send to Admin"}
                            </button>
                            <button 
                              className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-md text-sm font-medium transition-all"
                              onClick={() => {
                                setActiveReportId(null);
                                setSelectedFile(null);
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button 
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold transition-all shadow-sm"
                          onClick={() => setActiveReportId(inc._id)}
                        >
                          Submit Report
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )) : (
              <div className="bg-white border rounded-lg p-6 text-center text-gray-400 italic shadow-sm">
                No active assignments or actions needed right now.
              </div>
            )}
          </div>
        </section>

        {/* ================= ALL TASKS QUEUE (NO BUTTONS) ================= */}
        <section>
          <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
            <span>📋</span> Global Incident Log
          </h2>
          
          <div className="grid gap-3">
            {incidents && incidents.length > 0 ? incidents.map(inc => {
              // Har state ke accourding badge color setup
              const statusColors = {
                "Open": "bg-slate-100 text-slate-700 border-slate-200",
                "In-Progress": "bg-amber-100 text-amber-700 border-amber-200",
                "Accepted": "bg-green-100 text-green-700 border-green-200",
                "Rejected": "bg-red-100 text-red-700 border-red-200",
                "Pending-Approval": "bg-indigo-100 text-indigo-700 border-indigo-200",
                "Resolved": "bg-purple-100 text-purple-700 border-purple-200"
              };

              return (
                <div key={inc._id} className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center shadow-xs">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-base">{inc.title}</h4>
                    
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusColors[inc.status] || "bg-gray-100"}`}>
                      {inc.status} by {inc.assignedToName}
                    </span>
                  </div>
                </div>
              );
            }) : (
              <p className="text-gray-400 italic text-center p-4">No incidents found in the system.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}