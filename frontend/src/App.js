import { useState, useEffect, useRef } from "react";
import "@/App.css";
import { MapPin, Calendar, Clock, Shirt, ExternalLink, MessageCircle, X, Check, Camera, Download, Upload, ChevronDown, Loader2, Trash2, Play } from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Marco's photo from user upload
const MARCO_PHOTO = "https://customer-assets.emergentagent.com/job_refined-birthday/artifacts/rxoxu2ph_WhatsApp%20Image%202026-03-30%20at%2011.42.04%E2%80%AFAM.jpeg";

// Event details
const EVENT_DATE = new Date("August 22, 2026 20:00:00").getTime();
const WHATSAPP_NUMBER = "85265901808";
const LOCATION_ADDRESS = "Siebensterngasse 60, 1070 Wien, Austria";
const BAR_WEBSITE = "https://soulmatebar.com";

// Countdown Timer Component
const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = EVENT_DATE - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  const TimeUnit = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="deco-card !p-4 sm:!p-6 lg:!p-8">
          <span className="countdown-number">{String(value).padStart(2, "0")}</span>
        </div>
      </div>
      <span className="mt-3 text-xs sm:text-sm uppercase tracking-[0.2em] text-[#A3A3A3]">{label}</span>
    </div>
  );

  return (
    <div data-testid="countdown-timer" className="flex justify-center gap-3 sm:gap-6 lg:gap-8">
      <TimeUnit value={timeLeft.days} label="Days" />
      <TimeUnit value={timeLeft.hours} label="Hours" />
      <TimeUnit value={timeLeft.minutes} label="Minutes" />
      <TimeUnit value={timeLeft.seconds} label="Seconds" />
    </div>
  );
};

// Art Deco Divider Component
const DecoDivider = () => (
  <div className="deco-divider">
    <div className="deco-diamond" />
  </div>
);

// Art Deco Corner Frame
const DecoFrame = ({ children }) => (
  <div className="relative p-8 sm:p-12">
    <div className="deco-corner deco-corner-tl border-[#C9A227]" />
    <div className="deco-corner deco-corner-tr border-[#C9A227]" />
    <div className="deco-corner deco-corner-bl border-[#C9A227]" />
    <div className="deco-corner deco-corner-br border-[#C9A227]" />
    {children}
  </div>
);

// Memory Gallery Component
const MemoryGallery = () => {
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [descriptions, setDescriptions] = useState({});
  const fileInputRef = useRef(null);

  const fetchPhotos = async () => {
    try {
      const response = await axios.get(`${API}/memories`);
      setPhotos(response.data);
    } catch (error) {
      console.error("Error fetching photos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    
    setPendingFiles(files);
    const newDescriptions = {};
    files.forEach((file, index) => {
      newDescriptions[index] = "";
    });
    setDescriptions(newDescriptions);
  };

  const handleUpload = async () => {
    if (pendingFiles.length === 0) return;

    setUploading(true);
    
    for (let i = 0; i < pendingFiles.length; i++) {
      const file = pendingFiles[i];
      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploaded_by", "Guest");
      formData.append("description", descriptions[i] || "");

      try {
        await axios.post(`${API}/memories/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } catch (error) {
        console.error("Error uploading file:", error);
        alert(`Failed to upload ${file.name}. Please try again.`);
      }
    }

    setUploading(false);
    setPendingFiles([]);
    setDescriptions({});
    fetchPhotos();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const cancelUpload = () => {
    setPendingFiles([]);
    setDescriptions({});
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async () => {
    if (!deleteId || !adminPassword) return;
    
    try {
      await axios.delete(`${API}/memories/${deleteId}?password=${encodeURIComponent(adminPassword)}`);
      setDeleteId(null);
      setAdminPassword("");
      setDeleteError("");
      fetchPhotos();
    } catch (error) {
      setDeleteError("Invalid admin password");
    }
  };

  const handleDownload = (photo) => {
    const link = document.createElement("a");
    link.href = `data:${photo.content_type};base64,${photo.data}`;
    link.download = photo.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    photos.forEach((photo, index) => {
      setTimeout(() => handleDownload(photo), index * 200);
    });
  };

  const isVideo = (contentType) => contentType?.startsWith("video/");

  return (
    <section id="memories" className="py-24 sm:py-32 section-overlay-alt relative">
      <div className="max-w-6xl mx-auto px-6">
        <DecoFrame>
          <div className="text-center mb-12">
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#C9A227] mb-4">Capture The Moment</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mb-4">Share Your Memories</h2>
            <p className="text-[#A3A3A3] text-base sm:text-lg max-w-2xl mx-auto">
              After the party you are very welcome to share your memories with everyone else
            </p>
          </div>

          {/* Upload Section */}
          <div className="flex flex-col items-center gap-4 mb-12">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm"
              multiple
              className="hidden"
              data-testid="memory-upload-input"
            />
            
            {pendingFiles.length === 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-gold"
                  data-testid="memory-upload-btn"
                >
                  <Upload className="w-5 h-5" strokeWidth={1.5} />
                  Upload Photos & Videos
                </button>
                {photos.length > 0 && (
                  <button
                    onClick={downloadAll}
                    className="btn-outline"
                    data-testid="download-all-btn"
                  >
                    <Download className="w-5 h-5" strokeWidth={1.5} />
                    Download All ({photos.length})
                  </button>
                )}
              </div>
            ) : (
              <div className="w-full max-w-2xl deco-card">
                <h3 className="text-lg font-semibold text-white mb-4">Add descriptions (optional)</h3>
                <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
                  {pendingFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[#1a1a1a] flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {file.type.startsWith("video/") ? (
                          <Play className="w-6 h-6 text-[#C9A227]" strokeWidth={1.5} />
                        ) : (
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm truncate mb-1">{file.name}</p>
                        <input
                          type="text"
                          value={descriptions[index] || ""}
                          onChange={(e) => setDescriptions({...descriptions, [index]: e.target.value})}
                          placeholder="Add a description..."
                          className="w-full bg-[#1a1a1a] border border-[#C9A227]/30 text-white text-sm px-3 py-2 focus:outline-none focus:border-[#C9A227]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={cancelUpload} className="btn-outline flex-1">
                    Cancel
                  </button>
                  <button
                    onClick={handleUpload}
                    disabled={uploading}
                    className="btn-gold flex-1"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" strokeWidth={1.5} />
                        Upload {pendingFiles.length} file{pendingFiles.length > 1 ? 's' : ''}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Gallery Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-[#C9A227] animate-spin" strokeWidth={1.5} />
            </div>
          ) : photos.length === 0 ? (
            <div className="text-center py-12 deco-card">
              <Camera className="w-16 h-16 text-[#C9A227]/50 mx-auto mb-4" strokeWidth={1} />
              <p className="text-[#A3A3A3] text-lg">No memories shared yet</p>
              <p className="text-[#A3A3A3]/70 text-sm mt-2">Be the first to upload photos or videos from the party!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" data-testid="memory-gallery">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden deco-card !p-0 cursor-pointer"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  {isVideo(photo.content_type) ? (
                    <div className="w-full h-full bg-[#1a1a1a] flex items-center justify-center">
                      <video
                        src={`data:${photo.content_type};base64,${photo.data}`}
                        className="w-full h-full object-cover"
                        muted
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <Play className="w-12 h-12 text-[#C9A227]" fill="#C9A227" strokeWidth={0} />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={`data:${photo.content_type};base64,${photo.data}`}
                      alt={photo.filename}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                  {/* Hover overlay with buttons */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex gap-2 mb-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(photo);
                        }}
                        className="bg-[#C9A227] text-black p-3 rounded-none hover:bg-[#D4B23F] transition-colors"
                      >
                        <Download className="w-5 h-5" strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteId(photo.id);
                          setDeleteError("");
                        }}
                        className="bg-red-600 text-white p-3 rounded-none hover:bg-red-700 transition-colors"
                        data-testid="delete-btn"
                      >
                        <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                      </button>
                    </div>
                    {/* Description on hover */}
                    {photo.description && (
                      <p className="text-white text-xs text-center px-2 max-w-full truncate">
                        {photo.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DecoFrame>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => { setDeleteId(null); setAdminPassword(""); setDeleteError(""); }}
        >
          <div
            className="deco-card max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold text-white mb-4">Admin Delete</h3>
            <p className="text-[#A3A3A3] mb-4">Enter admin password to delete this file:</p>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Admin password"
              className="w-full bg-[#1a1a1a] border border-[#C9A227]/30 text-white px-4 py-3 mb-2 focus:outline-none focus:border-[#C9A227]"
              data-testid="admin-password-input"
            />
            {deleteError && <p className="text-red-500 text-sm mb-4">{deleteError}</p>}
            <div className="flex gap-4 mt-4">
              <button
                onClick={() => { setDeleteId(null); setAdminPassword(""); setDeleteError(""); }}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-6 py-3 font-semibold uppercase tracking-wide hover:bg-red-700 transition-colors flex-1"
                data-testid="confirm-delete-btn"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            className="absolute top-6 right-6 text-white hover:text-[#C9A227] transition-colors"
            onClick={() => setSelectedPhoto(null)}
          >
            <X className="w-8 h-8" strokeWidth={1.5} />
          </button>
          <div className="flex flex-col items-center max-w-full max-h-[85vh]">
            {isVideo(selectedPhoto.content_type) ? (
              <video
                src={`data:${selectedPhoto.content_type};base64,${selectedPhoto.data}`}
                className="max-w-full max-h-[75vh]"
                controls
                autoPlay
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <img
                src={`data:${selectedPhoto.content_type};base64,${selectedPhoto.data}`}
                alt={selectedPhoto.filename}
                className="max-w-full max-h-[75vh] object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            )}
            {selectedPhoto.description && (
              <p className="text-[#A3A3A3] text-sm mt-4 text-center max-w-lg">
                {selectedPhoto.description}
              </p>
            )}
          </div>
          <button
            className="absolute bottom-6 left-1/2 -translate-x-1/2 btn-gold"
            onClick={(e) => {
              e.stopPropagation();
              handleDownload(selectedPhoto);
            }}
          >
            <Download className="w-5 h-5" strokeWidth={1.5} />
            Download
          </button>
        </div>
      )}
    </section>
  );
};

function App() {
  return (
    <div className="min-h-screen particles-bg">
      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative">
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center px-6 py-16 max-w-4xl mx-auto">
          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#C9A227] mb-4">
              You Are Cordially Invited To
            </p>
          </div>

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
            <h2 className="text-lg sm:text-xl uppercase tracking-[0.2em] text-white/80 mb-2">The Legendary</h2>
          </div>

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
            <h1 className="text-6xl sm:text-7xl lg:text-9xl font-bold gold-shimmer mb-4">
              FORTY
            </h1>
          </div>

          <DecoDivider />

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
            <p className="text-xl sm:text-2xl lg:text-3xl font-light text-white mb-2">
              Celebrating
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#C9A227]">
              Marco's 40<sup className="text-lg">th</sup> Birthday
            </h2>
          </div>

          <div className="mt-12 animate-fade-in opacity-0" style={{ animationDelay: "0.5s", animationFillMode: "forwards" }}>
            <CountdownTimer />
          </div>

          {/* Share Memories Button */}
          <div className="mt-12 animate-fade-in opacity-0" style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
            <a
              href="#memories"
              className="btn-outline inline-flex items-center gap-2"
              data-testid="share-memories-hero-btn"
            >
              <Camera className="w-5 h-5" strokeWidth={1.5} />
              Share Your Memories
            </a>
            <p className="text-[#A3A3A3] text-sm mt-3">
              After the party you are very welcome to share your memories with everyone else
            </p>
            <ChevronDown className="w-6 h-6 text-[#C9A227] mx-auto mt-4 animate-bounce" strokeWidth={1.5} />
          </div>
        </div>
      </section>

      {/* Event Details Section */}
      <section className="py-24 sm:py-32 section-overlay relative">
        <div className="max-w-6xl mx-auto px-6">
          <DecoFrame>
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Marco's Photo */}
              <div className="flex justify-center">
                <div className="photo-frame max-w-sm">
                  <img
                    src={MARCO_PHOTO}
                    alt="Marco - The Birthday Celebrant"
                    className="w-full h-auto object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </div>

              {/* Event Info */}
              <div className="text-center md:text-left space-y-8">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white mb-2">Join Me</h3>
                  <p className="text-[#A3A3A3] text-base sm:text-lg leading-relaxed">
                    For an unforgettable evening celebrating four decades of life, love, and laughter.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <Calendar className="w-6 h-6 text-[#C9A227] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C9A227] mb-1">Date</p>
                      <p className="text-white text-lg sm:text-xl">Saturday, August 22<sup>nd</sup>, 2026</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="w-6 h-6 text-[#C9A227] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C9A227] mb-1">Time</p>
                      <p className="text-white text-lg sm:text-xl">From 8 PM onwards</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Shirt className="w-6 h-6 text-[#C9A227] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C9A227] mb-1">Dress Code</p>
                      <p className="text-white text-lg sm:text-xl">Nude or All Black Everything</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DecoFrame>
        </div>
      </section>

      {/* RSVP Section */}
      <section className="py-24 sm:py-32 section-overlay-alt relative">
        <div className="max-w-4xl mx-auto px-6">
          <DecoFrame>
            <div className="text-center">
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#C9A227] mb-4">Kindly Respond</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mb-4">R.S.V.P</h2>
              <p className="text-[#A3A3A3] text-base sm:text-lg mb-8">
                Please let us know if you can make it by responding via WhatsApp
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  data-testid="rsvp-confirm"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("I'll be there")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full sm:w-auto"
                >
                  <Check className="w-5 h-5" strokeWidth={1.5} />
                  I'll Be There
                </a>
                <a
                  data-testid="rsvp-decline"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Can't make it")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline w-full sm:w-auto"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                  Can't Make It
                </a>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-[#A3A3A3]">
                <MessageCircle className="w-5 h-5 text-[#C9A227]" strokeWidth={1.5} />
                <span className="text-sm">+852 6590 1808</span>
              </div>
            </div>
          </DecoFrame>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-24 sm:py-32 section-overlay relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#C9A227] mb-4">The Venue</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mb-4">Soulmate Bar</h2>
            <div className="flex items-center justify-center gap-2 text-[#A3A3A3]">
              <MapPin className="w-5 h-5 text-[#C9A227]" strokeWidth={1.5} />
              <p className="text-base sm:text-lg">{LOCATION_ADDRESS}</p>
            </div>
          </div>

          {/* Google Maps Embed */}
          <div data-testid="location-map" className="deco-card !p-2 sm:!p-4 mb-8">
            <div className="aspect-video w-full overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2659.284307447876!2d16.34766!3d48.20233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x476d07908f76e441%3A0x89e3b18ec86e9cc8!2sSiebensterngasse%2060%2C%201070%20Wien%2C%20Austria!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Soulmate Bar Location"
                className="map-dark"
              />
            </div>
          </div>

          {/* Bar Website Link */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={BAR_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              data-testid="bar-website-link"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
              Visit Soulmate Bar
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(LOCATION_ADDRESS)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              data-testid="get-directions-link"
            >
              <MapPin className="w-4 h-4" strokeWidth={1.5} />
              Get Directions
            </a>
          </div>
        </div>
      </section>

      {/* Memories Gallery Section */}
      <MemoryGallery />

      {/* Footer */}
      <footer className="py-12 section-overlay border-t border-[#C9A227]/20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="deco-divider mb-6">
            <div className="deco-diamond" />
          </div>
          <p className="text-[#C9A227] text-lg sm:text-xl font-semibold mb-2">
            Marco's 40th Birthday
          </p>
          <p className="text-[#A3A3A3] text-sm">
            August 22, 2026 • Soulmate Bar, Vienna
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
