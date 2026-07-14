import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, AlertTriangle, Send, Loader2, CheckCircle2, Compass, Camera, Trash2, Upload, Video, VideoOff } from 'lucide-react';

export default function CrowdfundReportForm({ addReport, userEmail, isDarkMode }) {
  const [severity, setSeverity] = useState('Medium');
  const [fireType, setFireType] = useState('Kitchen / Residential Fire');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  
  // Photo states
  const [photo, setPhoto] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [mediaStream, setMediaStream] = useState(null);
  
  const [fetchingGps, setFetchingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mediaStream]);

  // Bind webcam stream to video tag once DOM element mounts
  useEffect(() => {
    if (cameraActive && mediaStream && videoRef.current) {
      videoRef.current.srcObject = mediaStream;
      videoRef.current.play().catch(err => {
        console.error("Failed to start video playback:", err);
      });
    }
  }, [cameraActive, mediaStream]);

  // Webcam activation
  const startCamera = async () => {
    setGpsError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 400, height: 300, facingMode: 'environment' } 
      });
      setMediaStream(stream);
      setCameraActive(true);
    } catch (err) {
      setGpsError('Unable to access camera device. Please allow browser permissions or upload an image file instead.');
    }
  };

  // Stop webcam
  const stopCamera = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    setCameraActive(false);
  };

  // Take photo from video stream
  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, 400, 300);
      
      // Convert to compressed jpeg data URL (to save RTDB storage space)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.65);
      setPhoto(dataUrl);
      stopCamera();
    }
  };

  // Convert uploaded image to Base64
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        setGpsError('Image file is too large. Please select a photo smaller than 1.5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhoto(event.target.result);
        setGpsError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // GPS geolocation with Kolkata regional validation
  const handleFetchGPS = () => {
    setFetchingGps(true);
    setGpsError('');
    
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Defaulting coordinates inside Kolkata.');
      // Random coordinates inside Kolkata core for simulation
      const randomLat = 22.5726 + (Math.random() - 0.5) * 0.04;
      const randomLng = 88.3639 + (Math.random() - 0.5) * 0.04;
      setLatitude(randomLat.toFixed(6));
      setLongitude(randomLng.toFixed(6));
      setFetchingGps(false);
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 6000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // Kolkata bounding box: Lat 22.0 to 23.0, Lng 88.0 to 89.0
        if (lat >= 22.0 && lat <= 23.0 && lng >= 88.0 && lng <= 89.0) {
          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          setGpsError('');
        } else {
          // Fallback coordinate inside Kolkata
          const randomLat = 22.5726 + (Math.random() - 0.5) * 0.03;
          const randomLng = 88.3639 + (Math.random() - 0.5) * 0.03;
          setLatitude(randomLat.toFixed(6));
          setLongitude(randomLng.toFixed(6));
          setGpsError('Your current location is outside Kolkata. Defaulted coordinates inside Kolkata region (West Bengal, India) for capstone validation.');
        }
        setFetchingGps(false);
      },
      (error) => {
        setFetchingGps(false);
        const randomLat = 22.5726 + (Math.random() - 0.5) * 0.03;
        const randomLng = 88.3639 + (Math.random() - 0.5) * 0.03;
        setLatitude(randomLat.toFixed(6));
        setLongitude(randomLng.toFixed(6));
        setGpsError('GPS signal timed out. Loaded fallback Kolkata emergency coordinates.');
      },
      options
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGpsError('');

    if (!latitude || !longitude) {
      setGpsError('Coordinates are required to trigger an emergency dispatch.');
      return;
    }

    const latVal = parseFloat(latitude);
    const lngVal = parseFloat(longitude);

    // Georeference verification
    if (isNaN(latVal) || latVal < 22.0 || latVal > 23.0 || isNaN(lngVal) || lngVal < 88.0 || lngVal > 89.0) {
      setGpsError('Reports must reside within the Greater Kolkata boundaries (Latitude: 22.0 - 23.0, Longitude: 88.0 - 89.0) for Capstone safety dispatch protocols.');
      return;
    }

    setSubmitting(true);

    try {
      const fullDesc = `[Type: ${fireType}] ${description}`;
      await addReport(latVal, lngVal, severity, fullDesc, userEmail || 'user@ignisguard.com', photo);
      
      setSubmitting(false);
      setSuccess(true);
      
      // Reset form fields
      setDescription('');
      setLatitude('');
      setLongitude('');
      setSeverity('Medium');
      setFireType('Kitchen / Residential Fire');
      setPhoto(null);
      
      setTimeout(() => {
        setSuccess(false);
      }, 4000);
    } catch (err) {
      setSubmitting(false);
      setGpsError('Failed to publish fire report database. Check your internet connection.');
    }
  };

  return (
    <div className={`rounded-2xl p-5 border transition-all duration-300 relative overflow-hidden ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      
      <div className="flex items-center space-x-2.5 mb-4">
        <div className="bg-orange-500/10 p-2 rounded-xl text-orange-500">
          <AlertTriangle size={20} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Kolkata Crowdsourced Fire Report
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Submit active fire incidents verified within Kolkata limits with optional camera capture
          </p>
        </div>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold flex items-center gap-2.5 animate-pulse"
          >
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <span>Kolkata outbreak report registered. Emergency responder dispatches initiated.</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Row 1: Fire Type & Severity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
              Fire Event Type
            </label>
            <select
              value={fireType}
              onChange={(e) => setFireType(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-orange-500 text-white"
            >
              <option value="Kitchen / Residential Fire">Kitchen / Residential Fire</option>
              <option value="Forest / Bush Fire">Forest / Bush Fire</option>
              <option value="Electrical Spark / Wiring Fire">Electrical Spark / Wiring Fire</option>
              <option value="Industrial / Warehouse Fire">Industrial / Warehouse Fire</option>
              <option value="Gas Leak Outbreak">Gas Leak Outbreak</option>
              <option value="Other Extreme Heat Event">Other Extreme Heat Event</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
              Danger Status / Severity
            </label>
            <div className="flex gap-2.5">
              {['Low', 'Medium', 'High'].map((level) => {
                const colors = {
                  Low: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5',
                  Medium: 'border-orange-500/30 text-orange-400 bg-orange-500/5',
                  High: 'border-red-500/30 text-red-400 bg-red-500/5',
                };
                const activeColors = {
                  Low: 'bg-yellow-500 border-yellow-500 text-slate-950 font-bold',
                  Medium: 'bg-orange-500 border-orange-500 text-slate-950 font-bold',
                  High: 'bg-red-500 border-red-500 text-white font-bold',
                };
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverity(level)}
                    className={`flex-1 py-2.5 text-xs border rounded-xl transition-all duration-200 ${
                      severity === level ? activeColors[level] : colors[level]
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: GPS Coordinates Inputs (Kolkata Locked) */}
        <div className="border border-gray-500/10 p-4 rounded-xl bg-slate-950/20">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin size={14} className="text-red-500 animate-bounce" />
                Greater Kolkata Coordinates
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
                Locked to Kolkata bounds (Lat: 22.0 - 23.0, Lng: 88.0 - 89.0)
              </span>
            </div>
            
            <button
              type="button"
              onClick={handleFetchGPS}
              disabled={fetchingGps}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/40 text-slate-950 font-bold text-[11px] rounded-lg shadow-md transition-all active:scale-[0.98]"
            >
              {fetchingGps ? (
                <>
                  <Loader2 size={12} className="animate-spin" />
                  Locking Location...
                </>
              ) : (
                <>
                  <Compass size={12} />
                  Get Coordinates
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                Latitude (22.0 - 23.0)
              </label>
              <input
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="22.5726"
                className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-lg text-xs focus:outline-none focus:border-orange-500 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                Longitude (88.0 - 89.0)
              </label>
              <input
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="88.3639"
                className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-lg text-xs focus:outline-none focus:border-orange-500 text-white font-mono"
              />
            </div>
          </div>

          {gpsError && (
            <p className="text-[11px] font-semibold text-amber-400 mt-2">
              ⚠️ {gpsError}
            </p>
          )}
        </div>

        {/* Row 3: Photo Capture / Upload */}
        <div className="border border-gray-500/10 p-4 rounded-xl bg-slate-950/20 flex flex-col gap-3">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            Incident Photo Verification
          </label>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            {/* Left side: Action controllers */}
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              {!cameraActive && !photo && (
                <>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-all"
                  >
                    <Camera size={14} />
                    Open Live Camera
                  </button>
                  <label className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-850 hover:bg-slate-800 border border-dashed border-slate-700 text-slate-300 font-semibold text-xs rounded-xl cursor-pointer transition-all">
                    <Upload size={14} />
                    Upload Image File
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      accept="image/*" 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                  </label>
                </>
              )}

              {cameraActive && (
                <div className="flex flex-col gap-2 w-full">
                  <button
                    type="button"
                    onClick={handleCapture}
                    className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
                  >
                    <Camera size={14} />
                    Capture Photo
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <VideoOff size={14} />
                    Close Stream
                  </button>
                </div>
              )}

              {photo && (
                <button
                  type="button"
                  onClick={removePhoto}
                  className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500 border border-red-500/30 text-red-400 hover:text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
                >
                  <Trash2 size={14} />
                  Remove Photo
                </button>
              )}
            </div>

            {/* Right side: Viewport preview */}
            <div className="flex-grow flex items-center justify-center w-full max-w-[240px] aspect-video border border-slate-700/40 rounded-xl bg-black/40 overflow-hidden relative">
              {cameraActive && (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
              )}
              
              {!cameraActive && photo && (
                <img 
                  src={photo} 
                  alt="Incident Snapshot" 
                  className="w-full h-full object-cover"
                />
              )}

              {!cameraActive && !photo && (
                <div className="text-center text-slate-600 text-xs p-4 flex flex-col items-center gap-1.5 select-none">
                  <Video size={24} />
                  <span>No verification photo</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 4: Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
            Fire Situation description
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Specify street details, landmark in Kolkata, or severity conditions (e.g. fire is near Gariahat market)..."
            className="w-full px-3 py-2.5 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-orange-500 text-white placeholder:text-slate-500 leading-relaxed"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg hover:opacity-95 disabled:opacity-50 transition-all active:scale-[0.98]"
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin mr-2" />
              Broadcasting Outbreak to Command...
            </>
          ) : (
            <>
              <Send size={14} className="mr-2" />
              File Kolkata Fire Report
            </>
          )}
        </button>
      </form>
    </div>
  );
}
