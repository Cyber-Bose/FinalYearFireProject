'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { X, Camera, AlertTriangle, Phone, FileText, CheckCircle, Navigation } from 'lucide-react';
import { submitReport, getNearestStation, CrowdsourcedReport } from '@/lib/firebase/reports';
import { exportReportPDF } from '@/lib/utils/pdf';

// Dynamically import Leaflet Map to avoid SSR errors
const ReportMap = dynamic(() => import('../map/report-map'), { ssr: false });

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportModal({ isOpen, onClose }: ReportModalProps) {
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  
  // Kolkata default center
  const [latitude, setLatitude] = useState<number | string>(22.572646);
  const [longitude, setLongitude] = useState<number | string>(88.363892);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState<{
    stationName: string;
    phone: string;
    distance: number;
    reportId: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setMediaStream(stream);
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setError("Unable to access the camera. Please upload a photo instead.");
    }
  };

  const stopCamera = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhotoPreview(dataUrl);
        
        fetch(dataUrl)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            setPhotoFile(file);
          });
      }
      stopCamera();
    }
  };

  // Auto-detect Geolocation on mount / open
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (err) => {
          console.warn("Geolocation access denied, using Kolkata center.", err);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, [isOpen]);

  const handleLocationTrigger = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLoading(false);
        },
        (err) => {
          setError("Failed to retrieve location. Please pin it manually.");
          setLoading(false);
        }
      );
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMapLocationChange = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!reporterName.trim() || !reporterPhone.trim() || !description.trim()) {
      setError('Please fill out all required fields.');
      return;
    }

    const parsedLat = Number(latitude);
    const parsedLng = Number(longitude);

    if (isNaN(parsedLat) || isNaN(parsedLng)) {
      setError('Please enter valid numeric coordinates for latitude and longitude.');
      return;
    }

    setLoading(true);
    try {
      const data: Omit<CrowdsourcedReport, 'photoUrl'> = {
        reporterName,
        reporterPhone,
        description,
        severity,
        latitude: parsedLat,
        longitude: parsedLng,
        nearestStation: '',
        distanceToStation: 0,
        timestamp: Date.now(),
        status: 'pending'
      };

      const reportId = await submitReport(data, photoFile);
      const { station, distance } = getNearestStation(parsedLat, parsedLng);

      setSuccessData({
        stationName: station.name,
        phone: station.phone,
        distance,
        reportId
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (successData) {
      exportReportPDF({
        id: successData.reportId,
        reporterName,
        reporterPhone,
        description,
        severity,
        latitude: Number(latitude),
        longitude: Number(longitude),
        nearestStation: successData.stationName,
        distanceToStation: successData.distance,
        photoUrl: photoPreview || '',
        timestamp: Date.now(),
        status: 'pending'
      });
    }
  };

  const resetForm = () => {
    stopCamera();
    setReporterName('');
    setReporterPhone('');
    setDescription('');
    setSeverity('Medium');
    setPhotoFile(null);
    setPhotoPreview(null);
    setSuccessData(null);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2 text-red-500">
            <AlertTriangle className="animate-pulse" size={20} />
            <h3 className="font-extrabold uppercase tracking-wider text-sm text-slate-100">
              Report Active Fire / Hazard
            </h3>
          </div>
          <button onClick={resetForm} className="text-slate-400 hover:text-white transition">
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-grow space-y-6">
          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/25 text-red-400 text-xs rounded-xl font-medium">
              {error}
            </div>
          )}

          {successData ? (
            /* Success confirmation screen */
            <div className="text-center py-6 space-y-6">
              <div className="inline-flex items-center justify-center p-3 bg-emerald-500/15 text-emerald-400 rounded-full mb-2">
                <CheckCircle size={40} className="animate-bounce" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white">Incident Report Submitted Successfully</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Your report has been written to the database. Dispatch logs have been updated at the emergency center command room.
                </p>
              </div>

              {/* Station routing calculation */}
              <div className="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl max-w-md mx-auto space-y-4">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Emergency Dispatch Routing</span>
                  <span className="text-sm font-bold text-white mt-1.5">{successData.stationName}</span>
                  <span className="text-xs text-orange-400 font-semibold mt-1">Distance: ~{successData.distance} km away</span>
                </div>
                <div className="flex gap-3">
                  <a
                    href={`tel:${successData.phone}`}
                    className="flex-grow py-3 bg-red-500 hover:bg-red-600 text-white font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer decoration-transparent"
                  >
                    <Phone size={14} />
                    <span>Call Fire Station</span>
                  </a>
                  <button
                    onClick={handleDownloadPDF}
                    className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText size={14} />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              <button
                onClick={resetForm}
                className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold text-xs rounded-xl transition cursor-pointer"
              >
                Done & Return
              </button>
            </div>
          ) : (
            /* Submission Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="e.g. Sarthak Sen"
                    className="w-full px-4 py-2.5 bg-slate-950/45 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-red-500 text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-1.5">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={reporterPhone}
                    onChange={(e) => setReporterPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-4 py-2.5 bg-slate-950/45 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-red-500 text-white font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-1.5">
                  Severity Level *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Low', 'Medium', 'High', 'Critical'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        severity === sev
                          ? sev === 'Low' ? 'bg-blue-500/15 border-blue-500/50 text-blue-400' :
                            sev === 'Medium' ? 'bg-amber-500/15 border-amber-500/50 text-amber-400' :
                            sev === 'High' ? 'bg-orange-500/15 border-orange-500/50 text-orange-400' :
                            'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse'
                          : 'bg-slate-950/20 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-1.5">
                  Describe what you see *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide brief details: e.g. heavy black smoke emitting from 2nd floor warehouse electrical room. Sirens blowing."
                  className="w-full px-4 py-2.5 bg-slate-950/45 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-red-500 text-white font-medium resize-none"
                />
              </div>

              {/* Photo Upload with Camera capture */}
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">
                  Attach Photo / Live Camera Capture
                </label>
                
                {cameraActive ? (
                  <div className="space-y-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                    <div className="relative aspect-video w-full max-w-md mx-auto rounded-lg overflow-hidden bg-black border border-slate-800">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-red-500/80 text-white text-[8px] font-black uppercase rounded tracking-wider animate-pulse flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                        <span>Live Viewfinder</span>
                      </div>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                      >
                        <Camera size={13} />
                        <span>Capture Frame</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-extrabold text-xs rounded-xl cursor-pointer"
                      >
                        Close Camera
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4 items-center flex-wrap">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-3 bg-[#110905] border border-[#ff6b00]/20 hover:border-[#ff6b00]/40 text-[#ff6b00] rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-[inset_0_0_10px_rgba(255,107,0,0.02)]"
                    >
                      <Camera size={16} />
                      <span>Use Live Camera</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-3 bg-slate-955 border border-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                    >
                      <span>Upload Image File</span>
                    </button>
                    
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    
                    {photoPreview ? (
                      <div className="relative h-12 w-20 rounded-lg overflow-hidden border border-slate-700">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoFile(null);
                            setPhotoPreview(null);
                          }}
                          className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-650 transition cursor-pointer"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono">No Image Attached</span>
                    )}
                  </div>
                )}
              </div>

              {/* Map Preview & Location Capture */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">
                    Incident Coordinates (Drag pin to adjust)
                  </label>
                  <button
                    type="button"
                    onClick={handleLocationTrigger}
                    className="text-[9px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Navigation size={10} />
                    <span>Auto-Locate</span>
                  </button>
                </div>
                
                {/* Dynamically Loaded Map */}
                <ReportMap
                  latitude={Number(latitude) || 22.572646}
                  longitude={Number(longitude) || 88.363892}
                  onChange={handleMapLocationChange}
                />

                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 bg-slate-950/40 p-2 rounded-lg">
                  <span>LAT: {Number(latitude || 0).toFixed(6)}</span>
                  <span>LNG: {Number(longitude || 0).toFixed(6)}</span>
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-grow py-3 bg-slate-955 border border-slate-800 hover:bg-slate-800 text-slate-300 font-extrabold text-xs rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-grow py-3 bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 disabled:from-red-500/50 disabled:to-orange-600/50 text-white font-extrabold text-xs rounded-xl shadow-lg transition active:scale-[0.98] cursor-pointer"
                >
                  {loading ? 'Submitting Report...' : 'File Dispatch Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
