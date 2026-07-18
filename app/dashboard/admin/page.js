"use client";
import { useState } from "react";
import { useMutation, useQuery, useAction } from "convex/react"; // 1. useAction add kiya
import { api } from "../../../convex/_generated/api";
import { UserButton } from "@clerk/nextjs";

export default function AdminDashboard() {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [name, setName] = useState("");
  
  const incidents = useQuery(api.incidents.getIncidents);
  const profile = useQuery(api.admins.getAdminProfile);
  
  const createIncident = useMutation(api.incidents.createIncident);
  const saveAdmin = useMutation(api.admins.saveAdminProfile);
  
  // 2. AI Action ko hook se call karo
  const runAI = useAction(api.ai.processIncident); 

  const handleAIAnalyze = async (id, description) => {
    // 3. Ab ye action call hoga, database update automatically backend mein ho jayega
    await runAI({ incidentId: id, description: description });
  };

  if (!profile) {
    return (
      <div className="flex flex-col items-center p-10">
        <h2>Enter Admin Name</h2>
        <input onChange={(e) => setName(e.target.value)} className="border p-2" />
        <button onClick={() => saveAdmin({ name })}>Save</button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>
      <UserButton />
      <p className="font-semibold">{profile.name}</p>

      {/* Create Section */}
      <div className="bg-gray-100 p-6 rounded-lg mb-8">
        <h2 className="text-xl mb-4">Report New Incident</h2>
        <input className="w-full p-2 mb-2 border" placeholder="Title" onChange={(e) => setTitle(e.target.value)} />
        <textarea className="w-full p-2 mb-2 border" placeholder="Description" onChange={(e) => setDesc(e.target.value)} />
        {/* 4. adminName pass karna mat bhoolna */}
        <button 
          className="bg-green-600 text-white px-4 py-2" 
          onClick={() => createIncident({ title, description: desc, adminName: profile.name })}
        >
          Create Incident
        </button>
      </div>

      {/* List Section */}
      <div className="grid gap-4">
  {incidents?.map((inc) => (
    <div key={inc._id} className="border p-4 rounded shadow bg-white">
      <h3 className="font-bold text-lg">{inc.title}</h3>
      <p className="text-sm text-gray-600 mb-2">{inc.description}</p>

      {/* Status Indicators */}
      <div className="my-2">
        {inc.status === "Open" && <span className="text-gray-500 font-bold text-sm">⚪ Open (Pending AI)</span>}
        {inc.status === "In-Progress" && <span className="text-yellow-600 font-bold text-sm">⏳ Assigned to: {inc.assignedToName}</span>}
        {inc.status === "Accepted" && <span className="text-green-600 font-bold text-sm">✅ Accepted by: {inc.assignedToName}</span>}
        {inc.status === "Rejected" && <span className="text-red-600 font-bold text-sm">❌ Rejected by: {inc.assignedToName}</span>}
      </div>

      {/* AI Analysis section */}
      {inc.aiAnalysis && (
        <div className="bg-blue-50 p-3 mt-2 rounded border border-blue-100">
          <p className="text-blue-700 italic text-sm">✨ {inc.aiAnalysis}</p>
        </div>
      )}

      {/* Buttons Logic */}
      <div className="flex gap-2 mt-3">
        {/* Run AI Analysis / Re-Analyze Button */}
        {(inc.status === "Open" || inc.status === "Rejected") && (
          <button 
            className={`${inc.aiAnalysis ? "bg-orange-500" : "bg-purple-600"} text-white px-3 py-1 text-xs rounded hover:opacity-90`}
            onClick={() => handleAIAnalyze(inc._id, inc.description)}
          >
            {inc.aiAnalysis ? "Re-Analyze (New Engineer)" : "Run AI Analysis"}
          </button>
        )}
      </div>
    </div>
  ))}
      </div>
    </div>
  );
}

