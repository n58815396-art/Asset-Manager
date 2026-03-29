import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { BottomNav, DesktopSidebar, TopNav } from "@/components/Navigation";
import { Upload as UploadIcon, Film, Check, AlertCircle, X, Plus, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

type UploadStep = "idle" | "uploading" | "processing" | "done" | "error";

interface JobStatus {
  jobId: string;
  status: "pending" | "validating" | "processing" | "uploading" | "completed" | "failed";
  progress: number;
  videoType?: "short" | "long";
  duration?: number;
  playlistUrl?: string;
  thumbnailUrl?: string;
  videoId?: string;
  errorMessage?: string;
}

async function getAuthToken(): Promise<string> {
  const stored = sessionStorage.getItem("blh_token");
  if (stored) return stored;
  const res = await fetch(`${API}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const data = await res.json();
  if (!data.token) throw new Error("Failed to get auth token");
  sessionStorage.setItem("blh_token", data.token);
  sessionStorage.setItem("blh_userId", data.userId);
  return data.token;
}

export default function Upload() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<UploadStep>("idle");
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const titleRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);

  const CATEGORIES = [
    "Entertainment", "Music", "Gaming", "Education", "Technology",
    "Sports", "Travel", "Food", "Fashion", "Comedy", "News", "Science"
  ];

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const startPolling = useCallback((jId: string, token: string) => {
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${API}/upload/status/${jId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data: JobStatus = await res.json();
        setJobStatus(data);
        if (data.status === "completed") {
          clearInterval(pollRef.current!);
          setStep("done");
        } else if (data.status === "failed") {
          clearInterval(pollRef.current!);
          setError(data.errorMessage ?? "Processing failed");
          setStep("error");
        }
      } catch {
        // silent — keep polling
      }
    }, 2000);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("video/")) setSelectedFile(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !tags.includes(t) && tags.length < 8) {
      setTags([...tags, t]);
      setTagInput("");
    }
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const handleUpload = async () => {
    if (!selectedFile) return;
    setError(null);
    setStep("uploading");
    setUploadProgress(0);

    try {
      const token = await getAuthToken();
      const metadata = {
        title: titleRef.current?.value || selectedFile.name.replace(/\.[^/.]+$/, ""),
        description: descRef.current?.value || "",
        tags,
        category: categoryRef.current?.value || "Entertainment",
      };

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("metadata", JSON.stringify(metadata));

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API}/upload`);
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status === 202) {
          const data = JSON.parse(xhr.responseText);
          setJobId(data.jobId);
          setStep("processing");
          startPolling(data.jobId, token);
        } else {
          const err = JSON.parse(xhr.responseText);
          setError(err.error ?? "Upload failed");
          setStep("error");
        }
      };

      xhr.onerror = () => {
        setError("Network error during upload");
        setStep("error");
      };

      xhr.send(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setStep("error");
    }
  };

  const reset = () => {
    setStep("idle");
    setSelectedFile(null);
    setJobId(null);
    setJobStatus(null);
    setError(null);
    setUploadProgress(0);
    setTags([]);
    setTagInput("");
    if (pollRef.current) clearInterval(pollRef.current);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  };

  const formatDuration = (secs?: number) => {
    if (!secs) return "";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const processingProgress = jobStatus?.progress ?? 0;

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <TopNav />
      <DesktopSidebar />

      <main className="md:pl-52 pt-14 pb-20">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="font-display text-2xl font-700 mb-1">Upload Video</h1>
          <p className="text-gray-400 text-sm mb-8">
            Share your videos — Scrolls (≤2 min) or long-form content.
          </p>

          {step === "idle" && (
            <div className="space-y-6">
              <div
                className={cn(
                  "border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer",
                  dragging
                    ? "border-primary bg-primary/10"
                    : selectedFile
                    ? "border-green-500/60 bg-green-500/5"
                    : "border-white/10 hover:border-white/25 hover:bg-white/3"
                )}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => !selectedFile && fileInputRef.current?.click()}
              >
                {selectedFile ? (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-green-500/15 flex items-center justify-center">
                      <Film className="w-7 h-7 text-green-400" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-white">{selectedFile.name}</p>
                      <p className="text-gray-400 text-sm mt-1">{formatBytes(selectedFile.size)}</p>
                    </div>
                    <button
                      className="text-xs text-primary hover:underline"
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); fileInputRef.current!.value = ""; }}
                    >
                      Change file
                    </button>
                  </>
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center">
                      <UploadIcon className="w-7 h-7 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-white">Drag & drop your video here</p>
                      <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                    </div>
                    <p className="text-xs text-gray-600">MP4, MOV, AVI, WebM · Up to 4 GB</p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {selectedFile && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Title</label>
                    <input
                      ref={titleRef}
                      type="text"
                      defaultValue={selectedFile.name.replace(/\.[^/.]+$/, "")}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="Enter a title..."
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Description <span className="text-gray-600">(optional)</span></label>
                    <textarea
                      ref={descRef}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary/50 transition-colors resize-none"
                      placeholder="Describe your video..."
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Category</label>
                    <select
                      ref={categoryRef}
                      className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors appearance-none"
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Tags <span className="text-gray-600">(up to 8)</span></label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {tags.map((t) => (
                        <span key={t} className="flex items-center gap-1 px-2.5 py-1 bg-primary/15 text-primary text-xs rounded-full">
                          #{t}
                          <button onClick={() => removeTag(t)} className="hover:text-white transition-colors">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary/50 transition-colors"
                        placeholder="Add a tag..."
                      />
                      <button
                        onClick={addTag}
                        className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                      >
                        <Plus className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleUpload}
                    className="w-full py-3.5 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    <UploadIcon className="w-4 h-4" />
                    Upload Video
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "uploading" && (
            <div className="flex flex-col items-center gap-6 py-10">
              <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center animate-pulse">
                <UploadIcon className="w-8 h-8 text-primary" />
              </div>
              <div className="w-full">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Uploading {selectedFile?.name}</span>
                  <span className="text-primary font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-white/8 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
              <p className="text-gray-500 text-sm">Do not close this page while uploading</p>
            </div>
          )}

          {step === "processing" && (
            <div className="flex flex-col items-center gap-6 py-10">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff10" strokeWidth="4" />
                  <circle
                    cx="32" cy="32" r="28"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - processingProgress / 100)}`}
                    className="transition-all duration-500"
                  />
                </svg>
                <Film className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>

              <div className="text-center">
                <p className="font-medium text-white mb-1">
                  {processingProgress < 20 ? "Validating video..." :
                   processingProgress < 70 ? "Converting to HLS streams..." :
                   processingProgress < 80 ? "Extracting thumbnail..." :
                   processingProgress < 95 ? "Uploading to CDN..." :
                   "Saving metadata..."}
                </p>
                <p className="text-gray-500 text-sm">{processingProgress}% complete</p>
                {jobStatus?.videoType && (
                  <p className="text-xs text-gray-600 mt-1">
                    Detected as: <span className="text-primary">{jobStatus.videoType === "short" ? "Scroll (Short)" : "Long Video"}</span>
                    {jobStatus.duration ? ` · ${formatDuration(jobStatus.duration)}` : ""}
                  </p>
                )}
              </div>

              <div className="w-full bg-white/8 rounded-full h-1.5">
                <div
                  className="bg-gradient-to-r from-primary to-purple-500 h-1.5 rounded-full transition-all duration-700"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>

              <p className="text-gray-600 text-xs text-center max-w-xs">
                Processing time depends on video length and quality. You can leave this page — processing continues in the background.
              </p>
            </div>
          )}

          {step === "done" && jobStatus && (
            <div className="flex flex-col items-center gap-6 py-10">
              <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-white mb-1">Upload Complete!</h2>
                <p className="text-gray-400 text-sm">
                  Your {jobStatus.videoType === "short" ? "Scroll" : "video"} is ready
                  {jobStatus.duration ? ` · ${formatDuration(jobStatus.duration)}` : ""}
                </p>
              </div>

              {jobStatus.thumbnailUrl && (
                <div className="w-full aspect-video rounded-xl overflow-hidden bg-black/50">
                  <img
                    src={jobStatus.thumbnailUrl}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
              )}

              <div className="flex gap-3 w-full">
                <button
                  onClick={reset}
                  className="flex-1 py-3 bg-white/8 hover:bg-white/12 text-white font-medium rounded-xl transition-colors"
                >
                  Upload Another
                </button>
                <button
                  onClick={() => navigate(jobStatus.videoType === "short" ? "/scrolls" : "/")}
                  className="flex-1 py-3 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl transition-colors"
                >
                  {jobStatus.videoType === "short" ? "View Scrolls" : "Go Home"}
                </button>
              </div>
            </div>
          )}

          {step === "error" && (
            <div className="flex flex-col items-center gap-6 py-10">
              <div className="w-16 h-16 rounded-full bg-red-500/15 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-white mb-1">Upload Failed</h2>
                <p className="text-red-400 text-sm max-w-sm">{error}</p>
              </div>
              <button
                onClick={reset}
                className="px-6 py-3 bg-white/8 hover:bg-white/12 text-white font-medium rounded-xl transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
