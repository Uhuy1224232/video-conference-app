'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import io from 'socket.io-client';
import SimplePeer from 'simple-peer';

// SVG Icons
const MicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" x2="12" y1="19" y2="22"/>
  </svg>
);

const MicOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="2" x2="22" y1="2" y2="22"/>
    <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/>
    <path d="M5 10v2a7 7 0 0 0 12 5"/>
    <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/>
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12"/>
    <line x1="12" x2="12" y1="19" y2="22"/>
  </svg>
);

const VideoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/>
    <rect x="2" y="6" width="14" height="12" rx="2"/>
  </svg>
);

const VideoOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.66 6H14a2 2 0 0 1 2 2v2.34l1 1L22 8v8"/>
    <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2l10 10Z"/>
    <line x1="2" x2="22" y1="2" y2="22"/>
  </svg>
);

const PhoneOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/>
    <line x1="22" x2="2" y1="2" y2="22"/>
  </svg>
);

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const MonitorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="14" x="2" y="3" rx="2"/>
    <line x1="8" x2="16" y1="21" y2="21"/>
    <line x1="12" x2="12" y1="17" y2="21"/>
  </svg>
);

const SubtitlesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="M2 14h20"/>
    <path d="M6 17h2"/>
    <path d="M16 17h6"/>
  </svg>
);

const HandIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/>
    <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/>
    <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/>
    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>
  </svg>
);

const MaximizeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
  </svg>
);

const MinimizeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
  </svg>
);

const ZapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

// ⚠️ CONFIGURATION
const SIGNALING_SERVER_URL = 'ws://localhost:8000';
const TRANSCRIPTION_SERVER_URL = 'ws://localhost:5000';
const GESTURE_SERVER_URL = 'ws://localhost:5001';

// 🚀 SUPER OPTIMIZED SETTINGS - Higher FPS & Resolution for Better Accuracy
const GESTURE_CONFIG = {
  fps: 8,                    // 8 FPS (increased from 4) - Better detection
  width: 480,                // 480x360 (increased from 320x240) - Better hand tracking
  height: 360,
  quality: 0.7,              // 70% quality (increased from 60%)
  interval: 125,             // 125ms = 8 FPS
};

export default function RoomPage() {
  const { roomId } = useParams();

  const socketRef = useRef(null);
  const whisperWsRef = useRef(null);
  const gestureWsRef = useRef(null);
  const myVideoRef = useRef(null);
  const myStreamRef = useRef(null);
  const isRecordingRef = useRef(false);
  const gestureIntervalRef = useRef(null);
  const subtitleTimeoutRef = useRef({});
  const gestureTimeoutRef = useRef({});
  const lastGestureRef = useRef(null); // Track last gesture to prevent spam

  const peersRef = useRef({});
  const videoStreams = useRef({});

  const [peers, setPeers] = useState({});
  const [currentUrl, setCurrentUrl] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [participantCount, setParticipantCount] = useState(1);
  const [transcriptionEnabled, setTranscriptionEnabled] = useState(false);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [subtitles, setSubtitles] = useState([]);
  const [gestures, setGestures] = useState([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isDetectingGesture, setIsDetectingGesture] = useState(false);
  const [fullscreenVideoId, setFullscreenVideoId] = useState(null);
  const [gestureStats, setGestureStats] = useState({
    framesSent: 0,
    bandwidth: 0,
    avgSize: 0
  });

  useEffect(() => {
    setCurrentUrl(window.location.href);

    socketRef.current = io(SIGNALING_SERVER_URL, {
      transports: ['websocket'],
    });

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then(stream => {
        myStreamRef.current = stream;
        if (myVideoRef.current) {
          myVideoRef.current.srcObject = stream;
        }

        socketRef.current.emit('join-room', roomId);
      })
      .catch(err => {
        alert('Izin kamera / mic ditolak');
        console.error(err);
      });

    socketRef.current.on('all-users', users => {
      const newPeers = {};
      users.forEach(userId => {
        const peer = createPeer(userId, true);
        peersRef.current[userId] = peer;
        newPeers[userId] = peer;
      });
      setPeers(newPeers);
      setParticipantCount(Object.keys(newPeers).length + 1);
    });

    socketRef.current.on('signal', ({ from, signal }) => {
      let peer = peersRef.current[from];

      if (!peer) {
        peer = createPeer(from, false);
        peersRef.current[from] = peer;
        setPeers(prev => ({ ...prev, [from]: peer }));
      }

      peer.signal(signal);
    });

    socketRef.current.on('user-left', id => {
      if (peersRef.current[id]) {
        peersRef.current[id].destroy();
        delete peersRef.current[id];
        delete videoStreams.current[id];

        setPeers(prev => {
          const updated = { ...prev };
          delete updated[id];
          setParticipantCount(Object.keys(updated).length + 1);
          return updated;
        });
      }
    });

    return () => {
      socketRef.current?.disconnect();
      myStreamRef.current?.getTracks().forEach(t => t.stop());
      handleStopTranscription();
      handleStopGesture();
    };
  }, [roomId]);

  function createPeer(userId, initiator) {
    const peer = new SimplePeer({
      initiator,
      trickle: true,
      stream: myStreamRef.current,
    });

    peer.on('signal', signal => {
      socketRef.current.emit('signal', {
        to: userId,
        from: socketRef.current.id,
        signal,
      });
    });

    peer.on('stream', stream => {
      videoStreams.current[userId] = stream;
      setPeers(prev => ({ ...prev }));
    });

    peer.on('error', err => console.error('Peer error:', err));

    return peer;
  }

  const toggleMute = () => {
    if (myStreamRef.current) {
      const audioTrack = myStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (myStreamRef.current) {
      const videoTrack = myStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const copyRoomLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const leaveCall = () => {
    if (confirm('Yakin ingin keluar dari meeting?')) {
      socketRef.current?.disconnect();
      myStreamRef.current?.getTracks().forEach(t => t.stop());
      handleStopTranscription();
      handleStopGesture();
      window.location.href = '/';
    }
  };

  const toggleFullscreen = (videoId) => {
    setFullscreenVideoId(prev => prev === videoId ? null : videoId);
  };

  // TRANSCRIPTION FUNCTIONS
  const handleStopRecordingLoop = () => {
    isRecordingRef.current = false;
  };

  const handleStartRecordingLoop = () => {
    if (!myStreamRef.current) {
      return;
    }

    isRecordingRef.current = true;
    
    const recordChunk = () => {
      if (!isRecordingRef.current || !whisperWsRef.current || whisperWsRef.current.readyState !== WebSocket.OPEN) {
        return;
      }

      try {
        const audioTrack = myStreamRef.current.getAudioTracks()[0];
        if (!audioTrack || !audioTrack.enabled) {
          setTimeout(recordChunk, 1000);
          return;
        }

        const audioStream = new MediaStream([audioTrack]);
        
        let mimeType = 'audio/webm;codecs=opus';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/webm';
        }
        
        const recorder = new MediaRecorder(audioStream, {
          mimeType: mimeType,
          audioBitsPerSecond: 128000
        });

        let chunks = [];

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        recorder.onstop = () => {
          if (chunks.length > 0) {
            const blob = new Blob(chunks, { type: mimeType });
            
            if (blob.size > 10000 && whisperWsRef.current?.readyState === WebSocket.OPEN) {
              whisperWsRef.current.send(blob);
            }
          }
          
          chunks = [];
          
          if (isRecordingRef.current) {
            setTimeout(recordChunk, 200);
          }
        };

        recorder.onerror = (event) => {
          setTimeout(recordChunk, 1000);
        };

        recorder.start();
        
        setTimeout(() => {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }, 4000);
        
      } catch (error) {
        setTimeout(recordChunk, 1000);
      }
    };

    recordChunk();
  };

  const handleStartTranscription = async () => {
    try {
      const userId = socketRef.current?.id || 'user';
      
      whisperWsRef.current = new WebSocket(
        `${TRANSCRIPTION_SERVER_URL}/ws/${roomId}/${userId}`
      );

      whisperWsRef.current.onopen = () => {
        setIsTranscribing(true);
        setTranscriptionEnabled(true);
        handleStartRecordingLoop();
      };

      whisperWsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'transcript' && data.text) {
          const newSubtitle = {
            id: `transcript-${Date.now()}-${Math.random()}`, // Unique ID
            userId: data.user_id,
            text: data.text,
            timestamp: new Date().toLocaleTimeString(),
            fadeOut: false,
            type: 'transcript'
          };
          
          setSubtitles(prev => [...prev, newSubtitle]);
          
          const timeoutId = setTimeout(() => {
            setSubtitles(prev => 
              prev.map(sub => 
                sub.id === newSubtitle.id ? { ...sub, fadeOut: true } : sub
              )
            );
            
            setTimeout(() => {
              setSubtitles(prev => prev.filter(sub => sub.id !== newSubtitle.id));
            }, 500);
          }, 5000);
          
          subtitleTimeoutRef.current[newSubtitle.id] = timeoutId;
        }
      };

      whisperWsRef.current.onerror = () => {
        alert('Gagal connect ke transcription server');
        setIsTranscribing(false);
        setTranscriptionEnabled(false);
      };

      whisperWsRef.current.onclose = () => {
        setIsTranscribing(false);
        handleStopRecordingLoop();
      };

    } catch (error) {
      alert('Gagal memulai transkripsi: ' + error.message);
    }
  };

  const handleStopTranscription = () => {
    handleStopRecordingLoop();
    
    if (whisperWsRef.current) {
      whisperWsRef.current.close();
      whisperWsRef.current = null;
    }
    
    Object.values(subtitleTimeoutRef.current).forEach(timeoutId => {
      clearTimeout(timeoutId);
    });
    subtitleTimeoutRef.current = {};
    
    setTranscriptionEnabled(false);
    setIsTranscribing(false);
    setSubtitles([]);
  };

  const toggleTranscription = () => {
    if (transcriptionEnabled) {
      handleStopTranscription();
    } else {
      handleStartTranscription();
    }
  };

  // 🚀 OPTIMIZED GESTURE RECOGNITION FUNCTIONS
  const captureVideoFrame = () => {
    const video = myVideoRef.current;
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = GESTURE_CONFIG.width;
    canvas.height = GESTURE_CONFIG.height;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, GESTURE_CONFIG.width, GESTURE_CONFIG.height);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/jpeg', GESTURE_CONFIG.quality);
    });
  };

  const sendFrameLoop = async () => {
    if (!gestureWsRef.current || gestureWsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      const frameBlob = await captureVideoFrame();
      if (frameBlob && gestureWsRef.current.readyState === WebSocket.OPEN) {
        const arrayBuffer = await frameBlob.arrayBuffer();
        gestureWsRef.current.send(arrayBuffer);
        
        setGestureStats(prev => ({
          framesSent: prev.framesSent + 1,
          bandwidth: prev.bandwidth + frameBlob.size,
          avgSize: Math.round((prev.bandwidth + frameBlob.size) / (prev.framesSent + 1))
        }));
      }
    } catch (error) {
      console.error('Error sending frame:', error);
    }
  };

  const handleStartGesture = async () => {
    try {
      const userId = socketRef.current?.id || 'user';
      
      gestureWsRef.current = new WebSocket(
        `${GESTURE_SERVER_URL}/ws/gesture/${roomId}/${userId}`
      );

      gestureWsRef.current.onopen = () => {
        setIsDetectingGesture(true);
        setGestureEnabled(true);
        setGestureStats({ framesSent: 0, bandwidth: 0, avgSize: 0 });
        
        gestureIntervalRef.current = setInterval(sendFrameLoop, GESTURE_CONFIG.interval);
      };

      gestureWsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'gesture' && data.gesture) {
          // 🛡️ FILTER: Ignore low confidence predictions
          if (data.confidence < 0.75) {
            console.log(`⚠️ Ignored low confidence: ${data.gesture} (${(data.confidence * 100).toFixed(1)}%)`);
            return;
          }
          
          // 🛡️ FILTER: Prevent spam - same gesture within 2 seconds
          const now = Date.now();
          if (lastGestureRef.current) {
            const timeDiff = now - lastGestureRef.current.timestamp;
            if (lastGestureRef.current.gesture === data.gesture && timeDiff < 2000) {
              console.log(`⚠️ Ignored duplicate gesture: ${data.gesture} (too soon)`);
              return;
            }
          }
          
          // Update last gesture tracker
          lastGestureRef.current = {
            gesture: data.gesture,
            timestamp: now
          };
          
          const newGesture = {
            id: `gesture-${Date.now()}-${Math.random()}`, // Unique ID
            userId: data.user_id,
            gesture: data.gesture,
            confidence: data.confidence,
            timestamp: new Date().toLocaleTimeString(),
            fadeOut: false,
            type: 'gesture'
          };
          
          setGestures(prev => [...prev, newGesture]);
          
          const timeoutId = setTimeout(() => {
            setGestures(prev => 
              prev.map(g => 
                g.id === newGesture.id ? { ...g, fadeOut: true } : g
              )
            );
            
            setTimeout(() => {
              setGestures(prev => prev.filter(g => g.id !== newGesture.id));
            }, 500);
          }, 4000);
          
          gestureTimeoutRef.current[newGesture.id] = timeoutId;
        }
      };

      gestureWsRef.current.onerror = () => {
        alert('Gagal connect ke gesture server. Pastikan server running!');
        setIsDetectingGesture(false);
        setGestureEnabled(false);
      };

      gestureWsRef.current.onclose = () => {
        setIsDetectingGesture(false);
        if (gestureIntervalRef.current) {
          clearInterval(gestureIntervalRef.current);
        }
      };

    } catch (error) {
      alert('Gagal memulai gesture recognition: ' + error.message);
    }
  };

  const handleStopGesture = () => {
    if (gestureIntervalRef.current) {
      clearInterval(gestureIntervalRef.current);
      gestureIntervalRef.current = null;
    }
    
    if (gestureWsRef.current) {
      gestureWsRef.current.close();
      gestureWsRef.current = null;
    }
    
    Object.values(gestureTimeoutRef.current).forEach(timeoutId => {
      clearTimeout(timeoutId);
    });
    gestureTimeoutRef.current = {};
    
    // Reset last gesture tracker
    lastGestureRef.current = null;
    
    setGestureEnabled(false);
    setIsDetectingGesture(false);
    setGestures([]);
  };

  const toggleGesture = () => {
    if (gestureEnabled) {
      handleStopGesture();
    } else {
      handleStartGesture();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white flex flex-col">
      {/* Header - Responsive */}
      <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700/50 px-3 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <MonitorIcon />
            </div>
            <div>
              <h1 className="text-sm sm:text-xl font-semibold">Video Conference</h1>
              <p className="text-xs sm:text-sm text-gray-400 hidden sm:block">Room: {roomId}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1 sm:gap-2 bg-gray-700/50 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg">
              <UsersIcon />
              <span className="text-xs sm:text-sm font-medium">{participantCount}</span>
            </div>
            
            <button
              onClick={copyRoomLink}
              className="flex items-center gap-1 sm:gap-2 bg-blue-600 hover:bg-blue-700 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-colors"
            >
              <CopyIcon />
              <span className="text-xs sm:text-sm font-medium hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Video Grid - Responsive */}
      <main className="flex-1 p-2 sm:p-6 overflow-auto relative">
        <div className="max-w-7xl mx-auto">
          <div className={`grid gap-2 sm:gap-4 ${
            fullscreenVideoId 
              ? 'grid-cols-1' 
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}>
            {/* My Video */}
            <div className={`relative bg-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-700/50 group ${
              fullscreenVideoId === 'me' ? 'col-span-full row-span-full' : ''
            }`}>
              <video
                ref={myVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full aspect-video object-cover"
              />
              {isVideoOff && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold">
                    You
                  </div>
                </div>
              )}
              
              {/* Fullscreen button */}
              <button
                onClick={() => toggleFullscreen('me')}
                className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-black/50 hover:bg-black/70 backdrop-blur-sm p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              >
                {fullscreenVideoId === 'me' ? <MinimizeIcon /> : <MaximizeIcon />}
              </button>
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-medium flex items-center gap-2">
                    You (Host)
                    {isMuted && (
                      <span className="w-4 h-4 sm:w-5 sm:h-5 text-red-400">
                        <MicOffIcon />
                      </span>
                    )}
                  </span>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Peer Videos */}
            {Object.keys(peers).map((id, index) => (
              <div 
                key={id} 
                className={`relative bg-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-700/50 group ${
                  fullscreenVideoId === id ? 'col-span-full row-span-full' : ''
                }`}
              >
                <video
                  autoPlay
                  playsInline
                  ref={el => {
                    if (el && videoStreams.current[id]) {
                      el.srcObject = videoStreams.current[id];
                    }
                  }}
                  className="w-full aspect-video object-cover"
                />
                
                {/* Fullscreen button */}
                <button
                  onClick={() => toggleFullscreen(id)}
                  className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-black/50 hover:bg-black/70 backdrop-blur-sm p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                >
                  {fullscreenVideoId === id ? <MinimizeIcon /> : <MaximizeIcon />}
                </button>
                
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium">Participant {index + 1}</span>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gesture Stats Badge - Responsive */}
        {gestureEnabled && (
          <div className="fixed top-16 sm:top-24 left-2 sm:left-6 bg-purple-900/80 backdrop-blur-lg rounded-lg px-3 py-2 sm:px-4 sm:py-3 shadow-2xl border border-purple-500/50 z-50 max-w-[160px] sm:max-w-none">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 sm:gap-2 text-purple-200">
                <ZapIcon />
                <span className="text-[10px] sm:text-xs font-semibold">OPTIMIZED</span>
              </div>
            </div>
            <div className="mt-1 sm:mt-2 space-y-0.5 sm:space-y-1 text-[10px] sm:text-xs text-purple-300">
              <div className="flex justify-between gap-2 sm:gap-4">
                <span>FPS:</span>
                <span className="font-mono font-semibold">{GESTURE_CONFIG.fps}</span>
              </div>
              <div className="flex justify-between gap-2 sm:gap-4">
                <span>Res:</span>
                <span className="font-mono font-semibold">{GESTURE_CONFIG.width}x{GESTURE_CONFIG.height}</span>
              </div>
              <div className="flex justify-between gap-2 sm:gap-4">
                <span>Frames:</span>
                <span className="font-mono font-semibold">{gestureStats.framesSent}</span>
              </div>
              <div className="flex justify-between gap-2 sm:gap-4">
                <span>Avg:</span>
                <span className="font-mono font-semibold">{(gestureStats.avgSize / 1024).toFixed(1)} KB</span>
              </div>
            </div>
          </div>
        )}

        {/* Gestures & Subtitles Combined - Unified Subtitle Style at Bottom */}
        {(gestures.length > 0 || subtitles.length > 0) && (
          <div className="fixed bottom-16 sm:bottom-24 left-1/2 transform -translate-x-1/2 w-full max-w-xs sm:max-w-4xl px-3 sm:px-6 pointer-events-none z-40">
            <div className="space-y-2">
              {/* Gesture Display - Unified with Subtitle */}
              {gestures.map((gesture) => (
                <div 
                  key={gesture.id} 
                  className={`bg-gradient-to-r from-purple-600/95 to-purple-700/95 backdrop-blur-lg rounded-lg sm:rounded-xl px-4 sm:px-8 py-3 sm:py-4 text-center shadow-2xl border border-purple-400/50 transition-all duration-500 ${
                    gesture.fadeOut 
                      ? 'opacity-0 transform translate-y-2' 
                      : 'opacity-100 transform translate-y-0'
                  }`}
                  style={{
                    animation: gesture.fadeOut ? 'none' : 'slideUp 0.3s ease-out'
                  }}
                >
                  <div className="text-white">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white/30 rounded-full flex items-center justify-center flex-shrink-0">
                        <HandIcon />
                      </div>
                      <span className="text-[10px] sm:text-xs text-purple-200 font-medium">
                        GESTURE • {gesture.timestamp}
                      </span>
                    </div>
                    <div className="text-lg sm:text-3xl font-bold">{gesture.gesture}</div>
                    <div className="text-[10px] sm:text-sm text-purple-200 mt-1">
                      Confidence: {(gesture.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Transcription Subtitles - Unified Style */}
              {subtitles.map((subtitle) => (
                <div 
                  key={subtitle.id} 
                  className={`bg-black/95 backdrop-blur-lg rounded-lg sm:rounded-xl px-4 sm:px-8 py-3 sm:py-4 text-center shadow-2xl border border-gray-600/50 transition-all duration-500 ${
                    subtitle.fadeOut 
                      ? 'opacity-0 transform translate-y-2' 
                      : 'opacity-100 transform translate-y-0'
                  }`}
                  style={{
                    animation: subtitle.fadeOut ? 'none' : 'slideUp 0.3s ease-out'
                  }}
                >
                  <div className="text-white">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <SubtitlesIcon />
                      <span className="text-[10px] sm:text-xs text-gray-400 font-medium">
                        SPEECH • {subtitle.timestamp}
                      </span>
                    </div>
                    <div className="text-base sm:text-2xl font-semibold">{subtitle.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Control Bar - Responsive */}
      <footer className="bg-gray-800/50 backdrop-blur-lg border-t border-gray-700/50 px-3 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-4">
          <button
            onClick={toggleMute}
            className={`p-2.5 sm:p-4 rounded-full transition-all ${
              isMuted 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOffIcon /> : <MicIcon />}
          </button>

          <button
            onClick={toggleVideo}
            className={`p-2.5 sm:p-4 rounded-full transition-all ${
              isVideoOff 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          >
            {isVideoOff ? <VideoOffIcon /> : <VideoIcon />}
          </button>

          <button
            onClick={toggleTranscription}
            className={`p-2.5 sm:p-4 rounded-full transition-all relative ${
              transcriptionEnabled 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={transcriptionEnabled ? 'Stop transcription' : 'Start transcription'}
          >
            <SubtitlesIcon />
            {isTranscribing && (
              <span className="absolute top-1 right-1 sm:top-2 sm:right-2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          <button
            onClick={toggleGesture}
            className={`p-2.5 sm:p-4 rounded-full transition-all relative ${
              gestureEnabled 
                ? 'bg-purple-600 hover:bg-purple-700' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={gestureEnabled ? 'Stop gesture recognition' : 'Start gesture recognition'}
          >
            <HandIcon />
            {isDetectingGesture && (
              <span className="absolute top-1 right-1 sm:top-2 sm:right-2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          <button
            onClick={leaveCall}
            className="p-2.5 sm:p-4 rounded-full bg-red-600 hover:bg-red-700 transition-all"
            title="Leave call"
          >
            <PhoneOffIcon />
          </button>
        </div>
        
        {/* Mobile hint */}
        <div className="text-center mt-2 sm:hidden">
          <p className="text-xs text-gray-500">Tap video to fullscreen</p>
        </div>
      </footer>
    </div>
  );
}