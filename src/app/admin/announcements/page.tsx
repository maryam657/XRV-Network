"use client";

import { useEffect, useState } from "react";
import { Bell, PlusCircle, CheckCircle2 } from "lucide-react";

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([
    {
      id: "1",
      title: "XRV Network 2.0 Ecosystem Prototype Released",
      badge: "Release",
      content: "Welcome to the official local preview of XRV Network! Explore our new modern dashboard, real estate catalog, and affiliate tree preview.",
    },
    {
      id: "2",
      title: "Real Estate Marketplace Submissions Now Open for Review",
      badge: "Feature",
      content: "Members can now draft and submit residential or commercial property listings for administrative verification.",
    },
    {
      id: "3",
      title: "Token Economics and Whitepaper Preview Pending Announcement",
      badge: "Token",
      content: "Review the proposed XRV Token specifications and utility breakdown on our dedicated token page.",
    },
  ]);

  const [title, setTitle] = useState("");
  const [badge, setBadge] = useState("Update");
  const [content, setContent] = useState("");
  const [success, setSuccess] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setAnnouncements([
      { id: Date.now().toString(), title, badge, content },
      ...announcements,
    ]);
    setTitle("");
    setContent("");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Announcements & Website Bulletins</h1>
        <p className="text-xs text-slate-400 mt-1">Broadcast system releases, regulatory notices, and community milestones.</p>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-xl">
        <h3 className="text-lg font-bold text-white">Publish New Announcement</h3>
        {success && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Announcement published successfully!</span>
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement headline"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Badge Tag</label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
              >
                <option value="Update">Update</option>
                <option value="Release">Release</option>
                <option value="Feature">Feature</option>
                <option value="Token">Token</option>
                <option value="Notice">Notice</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Content Details</label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Announcement description..."
              className="w-full p-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition"
          >
            Publish Announcement
          </button>
        </form>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Active Website Bulletins</h3>
        {announcements.map((ann) => (
          <div key={ann.id} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                {ann.badge}
              </span>
              <h4 className="text-sm font-bold text-white">{ann.title}</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{ann.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
