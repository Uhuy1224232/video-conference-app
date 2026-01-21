'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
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

const RotateIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
    <path d="M21 3v5h-5"/>
  </svg>
);

// Device detection
const isMobile = () => {
  if (typeof window === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const isTouchDevice = () => {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

// Optimized gesture config
const getGestureConfig = () => {
  const mobile = isMobile();
  return {
    fps: mobile ? 3 : 4,
    width: mobile ? 160 : 320,
    height: mobile ? 120 : 240,
    quality: mobile ? 0.5 : 0.7,
    interval: mobile ? 350 : 250,
  };
};

// Server URLs
const SIGNALING_SERVER_URL = process.env.NEXT_PUBLIC_SIGNALING_URL || 'https://01994f035b45.ngrok-free.app';
const TRANSCRIPTION_SERVER_URL = process.env.NEXT_PUBLIC_TRANSCRIPTION_URL || 'https://add939b5c9fe.ngrok-free.app';
const GESTURE_SERVER_URL = process.env.NEXT_PUBLIC_GESTURE_URL || 'https://add939b5c9e.ngrok-free.app';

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
  const lastGestureRef = useRef(null);

  const peersRef = useRef({});
  const videoStreams = useRef({});
  const pendingCandidates = useRef({});

  const [peers, setPeers] = useState({});
  const [peerStreams, setPeerStreams] = useState({});
  const [iceStates, setIceStates] = useState({});
  const [currentUrl, setCurrentUrl] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [participantCount, setParticipantCount] = useState(1);
  const [transcriptionEnabled, setTranscriptionEnabled] = useState(false);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [subtitles, setSubtitles] = useState([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isDetectingGesture, setIsDetectingGesture] = useState(false);
  const [gestureStats, setGestureStats] = useState({
    framesSent: 0,
    bandwidth: 0,
    avgSize: 0,
    bufferStatus: '0/60',
    lastGesture: '',
    confidence: 0
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [deviceType, setDeviceType] = useState('desktop');
  const [availableGestures, setAvailableGestures] = useState([]);
  const [serverConfig, setServerConfig] = useState(null);
  const [showRotateWarning, setShowRotateWarning] = useState(false);

  // Force landscape orientation
  useEffect(() => {
    const checkOrientation = () => {
      const isPortrait = window.innerHeight > window.innerWidth;
      const isMobileDevice = isMobile();
      
      if (isMobileDevice && isPortrait) {
        setShowRotateWarning(true);
      } else {
        setShowRotateWarning(false);
      }
    };

    checkOrientation();
    
    // Lock orientation to landscape if supported
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('landscape').catch(err => {
        console.log('Orientation lock not supported:', err);
      });
    }

    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      
      // Unlock orientation on cleanup
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
    };
  }, []);

  // Detect device type
  useEffect(() => {
    setDeviceType(isMobile() ? 'mobile' : 'desktop');
  }, []);

  // Create peer
  const createPeer = useCallback((userId, initiator) => {
    console.log(`🔧 Creating peer - initiator: ${initiator}, target: ${userId}`);
    
    if (!myStreamRef.current) {
      console.error('❌ Cannot create peer: No stream!');
      return null;
    }

    const videoTracks = myStreamRef.current.getVideoTracks();
    const audioTracks = myStreamRef.current.getAudioTracks();
    
    if (videoTracks.length === 0 || audioTracks.length === 0) {
      console.error('❌ Stream missing tracks!');
      return null;
    }
    
    const METERED_USERNAME = process.env.NEXT_PUBLIC_METERED_USERNAME || '1624a5cc407a5acf9bd87a94';
    const METERED_CREDENTIAL = process.env.NEXT_PUBLIC_METERED_CREDENTIAL || 'DtGnv9ZVMfr4w91m';
    
    const peer = new SimplePeer({
      initiator,
      trickle: true,
      stream: myStreamRef.current,
      config: {
        iceServers: [
          { urls: 'stun:stun.relay.metered.ca:80' },
          { urls: 'stun:global.stun.twilio.com:3478' },
          {
            urls: 'turn:global.relay.metered.ca:80',
            username: METERED_USERNAME,
            credential: METERED_CREDENTIAL
          },
          {
            urls: 'turn:global.relay.metered.ca:80?transport=tcp',
            username: METERED_USERNAME,
            credential: METERED_CREDENTIAL
          },
          {
            urls: 'turn:global.relay.metered.ca:443',
            username: METERED_USERNAME,
            credential: METERED_CREDENTIAL
          },
          {
            urls: 'turns:global.relay.metered.ca:443?transport=tcp',
            username: METERED_USERNAME,
            credential: METERED_CREDENTIAL
          }
        ],
        iceTransportPolicy: 'all',
        iceCandidatePoolSize: 10,
        bundlePolicy: 'max-bundle',
        rtcpMuxPolicy: 'require',
      },
      offerOptions: {
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      },
      answerOptions: {
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      }
    });

    peer.on('signal', signal => {
      if (!socketRef.current?.connected) return;
      
      socketRef.current.emit('signal', {
        to: userId,
        from: socketRef.current.id,
        signal,
        roomId
      });
    });

    peer.on('track', (track, stream) => {
      track.enabled = true;
      
      if (!videoStreams.current[userId]) {
        videoStreams.current[userId] = stream;
        setPeerStreams(prev => ({ ...prev, [userId]: stream }));
      }
    });

    peer.on('stream', stream => {
      console.log(`📹 Stream received from ${userId}`);
      
      stream.getTracks().forEach(track => {
        track.enabled = true;
      });
      
      videoStreams.current[userId] = stream;
      setPeerStreams(prev => ({ ...prev, [userId]: stream }));
      setPeers(prev => ({ ...prev }));
    });

    peer.on('connect', () => {
      console.log(`✅ Connected with ${userId}`);
    });

    peer.on('error', err => {
      console.error(`❌ Peer error with ${userId}:`, err);
    });

    peer._pc.oniceconnectionstatechange = () => {
      const state = peer._pc.iceConnectionState;
      setIceStates(prev => ({ ...prev, [userId]: state }));
      
      if (state === 'failed') {
        peer._pc.restartIce();
      }
    };

    return peer;
  }, [roomId]);

  // Main setup
  useEffect(() => {
    let mounted = true;

    const setup = async () => {
      try {
        console.log('🎥 Requesting media...');
        
        // Force landscape video constraints
        const constraints = {
          video: deviceType === 'mobile' ? {
            width: { ideal: 960, min: 640 },
            height: { ideal: 540, max: 480 },
            aspectRatio: { ideal: 16/9 },
            facingMode: 'user',
            frameRate: { ideal: 24, max: 30 }
          } : {
            width: { ideal: 1920, min: 1280 },
            height: { ideal: 1080, max: 720 },
            aspectRatio: { ideal: 16/9 },
            facingMode: 'user'
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: deviceType === 'mobile' ? 16000 : 48000
          }
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        if (!mounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        myStreamRef.current = stream;
        
        if (myVideoRef.current) {
          myVideoRef.current.srcObject = stream;
        }

        setCurrentUrl(window.location.href);

        socketRef.current = io(SIGNALING_SERVER_URL, {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        });

        socketRef.current.on('connect', () => {
          console.log('✅ Connected! ID:', socketRef.current.id);
          socketRef.current.emit('join-room', roomId);
        });

        socketRef.current.on('all-users', users => {
          if (users.length === 0) {
            setParticipantCount(1);
            return;
          }
          setParticipantCount(users.length + 1);
        });

        socketRef.current.on('user-joined', ({ userId }) => {
          if (!myStreamRef.current || peersRef.current[userId]) return;
          
          const peer = createPeer(userId, true);
          if (peer) {
            peersRef.current[userId] = peer;
            pendingCandidates.current[userId] = [];
            setPeers(prev => {
              const updated = { ...prev, [userId]: peer };
              setParticipantCount(Object.keys(updated).length + 1);
              return updated;
            });
          }
        });

        socketRef.current.on('signal', ({ from, signal }) => {
          let peer = peersRef.current[from];

          if (signal.type === 'offer') {
            if (!peer && myStreamRef.current) {
              peer = createPeer(from, false);
              if (peer) {
                peersRef.current[from] = peer;
                pendingCandidates.current[from] = [];
                setPeers(prev => {
                  const updated = { ...prev, [from]: peer };
                  setParticipantCount(Object.keys(updated).length + 1);
                  return updated;
                });
              }
            }
            
            if (peer) {
              try {
                peer.signal(signal);
                if (pendingCandidates.current[from]?.length > 0) {
                  pendingCandidates.current[from].forEach(candidate => {
                    try { peer.signal(candidate); } catch (err) {}
                  });
                  pendingCandidates.current[from] = [];
                }
              } catch (err) {
                console.error('Error applying offer:', err);
              }
            }
            return;
          }

          if (signal.type === 'answer') {
            if (peer) {
              try {
                peer.signal(signal);
                if (pendingCandidates.current[from]?.length > 0) {
                  pendingCandidates.current[from].forEach(candidate => {
                    try { peer.signal(candidate); } catch (err) {}
                  });
                  pendingCandidates.current[from] = [];
                }
              } catch (err) {
                console.error('Error applying answer:', err);
              }
            }
            return;
          }

          if (signal.candidate) {
            if (!peer) return;
            
            if (!peer._pc.remoteDescription) {
              if (!pendingCandidates.current[from]) {
                pendingCandidates.current[from] = [];
              }
              pendingCandidates.current[from].push(signal);
              return;
            }
            
            try {
              peer.signal(signal);
            } catch (err) {}
          }
        });

        socketRef.current.on('user-left', id => {
          if (peersRef.current[id]) {
            peersRef.current[id].destroy();
            delete peersRef.current[id];
            delete videoStreams.current[id];
            delete pendingCandidates.current[id];

            setPeers(prev => {
              const updated = { ...prev };
              delete updated[id];
              setParticipantCount(Object.keys(updated).length + 1);
              return updated;
            });
            
            setPeerStreams(prev => {
              const updated = { ...prev };
              delete updated[id];
              return updated;
            });
            
            setIceStates(prev => {
              const updated = { ...prev };
              delete updated[id];
              return updated;
            });
          }
        });

        socketRef.current.on('receive-subtitle', ({ subtitle }) => {
          if (!mounted) return;

          console.log('📥 Subtitle received:', subtitle);

          setSubtitles(prev => [...prev, subtitle]);

          const duration = subtitle.type === 'gesture' ? 4000 : 5000;

          const timeoutId = setTimeout(() => {
            if (!mounted) return;

            setSubtitles(prev =>
              prev.map(sub =>
                sub.id === subtitle.id ? { ...sub, fadeOut: true } : sub
              )
            );

            setTimeout(() => {
              if (!mounted) return;
              setSubtitles(prev => prev.filter(sub => sub.id !== subtitle.id));
            }, 500);
          }, duration);

          subtitleTimeoutRef.current[subtitle.id] = timeoutId;
        });

      } catch (err) {
        console.error('❌ Setup error:', err);
        alert('Cannot access camera/mic: ' + err.message);
      }
    };

    setup();

    return () => {
      mounted = false;

      socketRef.current?.off('receive-subtitle');
      socketRef.current?.disconnect();

      myStreamRef.current?.getTracks().forEach(t => t.stop());
      Object.values(peersRef.current).forEach(peer => peer?.destroy());

      handleStopTranscription();
      handleStopGesture();
    };
  
  }, [roomId, deviceType, createPeer]);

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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const leaveCall = () => {
    if (confirm('Leave meeting?')) {
      socketRef.current?.disconnect();
      myStreamRef.current?.getTracks().forEach(t => t.stop());
      handleStopTranscription();
      handleStopGesture();
      window.location.href = '/';
    }
  };

  // TRANSCRIPTION (Speech-to-Text)
  const handleStopRecordingLoop = () => {
    isRecordingRef.current = false;
  };

  const handleStartRecordingLoop = () => {
    if (!myStreamRef.current) return;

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
        
        let mimeType = '';
        const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        
        const mimeTypes = isiOS ? [
          'audio/mp4',
          'audio/aac',
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/ogg;codecs=opus'
        ] : [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/ogg;codecs=opus',
          'audio/mpeg',
          'audio/aac'
        ];
        
        for (const type of mimeTypes) {
          if (MediaRecorder.isTypeSupported(type)) {
            mimeType = type;
            break;
          }
        }
        
        if (!mimeType) {
          console.error('❌ No supported MIME type!');
          return;
        }
        
        const bitrate = isiOS ? 128000 : (deviceType === 'mobile' ? 48000 : 128000);
        
        const recorder = new MediaRecorder(audioStream, {
          mimeType,
          audioBitsPerSecond: bitrate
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
            const minSize = isiOS ? 10000 : (deviceType === 'mobile' ? 8000 : 5000);
            
            if (blob.size > minSize && whisperWsRef.current?.readyState === WebSocket.OPEN) {
              blob.arrayBuffer().then(arrayBuffer => {
                whisperWsRef.current.send(arrayBuffer);
              });
            }
          }
          chunks = [];
          if (isRecordingRef.current) {
            setTimeout(recordChunk, 200);
          }
        };

        recorder.start();
        
        const recordDuration = isiOS ? 6000 : (deviceType === 'mobile' ? 5000 : 4000);
        
        setTimeout(() => {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }, recordDuration);
        
      } catch (error) {
        console.error('❌ Recording error:', error);
        setTimeout(recordChunk, 1000);
      }
    };

    recordChunk();
  };

  const handleStartTranscription = async () => {
    try {
      const userId = socketRef.current?.id || 'user';
      whisperWsRef.current = new WebSocket(`${TRANSCRIPTION_SERVER_URL}/ws/${roomId}/${userId}`);

      whisperWsRef.current.onopen = () => {
        setIsTranscribing(true);
        setTranscriptionEnabled(true);
        handleStartRecordingLoop();
      };

      whisperWsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'transcript' && data.text) {
          const newSubtitle = {
            id: Date.now(),
            userId: data.user_id,
            text: data.text,
            timestamp: new Date().toLocaleTimeString(),
            fadeOut: false,
            type: 'transcript'
          };
          
          if (socketRef.current?.connected) {
            socketRef.current.emit('send-subtitle', {
              roomId,
              subtitle: newSubtitle
            });
          }
          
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
        setIsTranscribing(false);
        setTranscriptionEnabled(false);
      };

      whisperWsRef.current.onclose = () => {
        setIsTranscribing(false);
        handleStopRecordingLoop();
      };
    } catch (error) {
      console.error('Transcription error:', error);
    }
  };

  const handleStopTranscription = () => {
    handleStopRecordingLoop();
    if (whisperWsRef.current) {
      whisperWsRef.current.close();
      whisperWsRef.current = null;
    }
    Object.values(subtitleTimeoutRef.current).forEach(clearTimeout);
    subtitleTimeoutRef.current = {};
    setTranscriptionEnabled(false);
    setIsTranscribing(false);
    
    setSubtitles(prev => prev.filter(sub => sub.type !== 'transcript'));
  };

  const toggleTranscription = () => {
    if (transcriptionEnabled) {
      handleStopTranscription();
    } else {
      handleStartTranscription();
    }
  };

  // GESTURE RECOGNITION
  const captureVideoFrame = () => {
    const video = myVideoRef.current;
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
      return null;
    }

    const config = getGestureConfig();
    const canvas = document.createElement('canvas');
    canvas.width = config.width;
    canvas.height = config.height;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, config.width, config.height);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', config.quality);
    });
  };

  const sendFrameLoop = async () => {
    // Check if WebSocket is still valid and open
    if (!gestureWsRef.current || gestureWsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      const frameBlob = await captureVideoFrame();
      
      // Double check WebSocket is still valid after async operation
      if (!frameBlob || !gestureWsRef.current || gestureWsRef.current.readyState !== WebSocket.OPEN) {
        return;
      }
      
      const arrayBuffer = await frameBlob.arrayBuffer();
      
      // Triple check before sending
      if (gestureWsRef.current && gestureWsRef.current.readyState === WebSocket.OPEN) {
        gestureWsRef.current.send(arrayBuffer);
        
        setGestureStats(prev => ({
          ...prev,
          framesSent: prev.framesSent + 1,
          bandwidth: prev.bandwidth + frameBlob.size,
          avgSize: Math.round((prev.bandwidth + frameBlob.size) / (prev.framesSent + 1)),
        }));
      }
    } catch (error) {
      console.error('Frame capture error:', error);
      // Stop interval if there's a critical error
      if (gestureIntervalRef.current) {
        clearInterval(gestureIntervalRef.current);
        gestureIntervalRef.current = null;
      }
    }
  };

  const handleStartGesture = async () => {
    try {
      let healthUrl = GESTURE_SERVER_URL;
      if (healthUrl.startsWith('ws://')) {
        healthUrl = healthUrl.replace('ws://', 'http://');
      } else if (healthUrl.startsWith('wss://')) {
        healthUrl = healthUrl.replace('wss://', 'https://');
      }
      healthUrl = healthUrl.replace(/\/$/, '') + '/health';
      
      console.log('🔍 Checking server health:', healthUrl);
      
      let healthData;
      try {
        const healthResponse = await fetch(healthUrl, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
        });
        
        if (!healthResponse.ok) {
          throw new Error(`Server returned ${healthResponse.status}`);
        }
        
        healthData = await healthResponse.json();
        console.log('✅ Server health:', healthData);
        
        if (!healthData.model_loaded) {
          alert('⚠️ Gesture server is running but model is not loaded!');
          return;
        }
        
        setServerConfig(healthData.config);
        setAvailableGestures(healthData.gestures || []);
        
        console.log(`✅ Model loaded with ${healthData.num_gestures} gestures`);
        
      } catch (healthError) {
        console.error('❌ Health check failed:', healthError);
        alert(`Cannot connect to gesture server!\n\nError: ${healthError.message}`);
        return;
      }
      
      const userId = socketRef.current?.id || 'user';
      
      let wsUrl = GESTURE_SERVER_URL;
      if (wsUrl.startsWith('https://')) {
        wsUrl = wsUrl.replace('https://', 'wss://');
      } else if (wsUrl.startsWith('http://')) {
        wsUrl = wsUrl.replace('http://', 'ws://');
      }
      
      wsUrl = `${wsUrl}/ws/gesture/${roomId}/${userId}`;
      
      console.log('🤚 Connecting to gesture WebSocket:', wsUrl);
      
      gestureWsRef.current = new WebSocket(wsUrl);

      gestureWsRef.current.onopen = () => {
        console.log('✅ Gesture WebSocket connected');
        setIsDetectingGesture(true);
        setGestureEnabled(true);
        setGestureStats({ 
          framesSent: 0, 
          bandwidth: 0, 
          avgSize: 0, 
          bufferStatus: '0/60',
          lastGesture: '',
          confidence: 0
        });
        lastGestureRef.current = null;
        
        const config = getGestureConfig();
        gestureIntervalRef.current = setInterval(sendFrameLoop, config.interval);
      };

      gestureWsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'connected') {
          console.log('✅ Gesture recognition ready:', data.message);
          if (data.gestures) {
            setAvailableGestures(data.gestures);
          }
          if (data.config) {
            setServerConfig(data.config);
          }
          return;
        }

        if (data.type === 'buffer_status') {
          setGestureStats(prev => ({
            ...prev,
            bufferStatus: `${data.buffer_size}/${data.buffer_max}`
          }));
          return;
        }

        if (data.type === 'low_confidence') {
          console.log(`⚠️ Low confidence: ${data.gesture} (${(data.confidence * 100).toFixed(0)}%)`);
          setGestureStats(prev => ({
            ...prev,
            lastGesture: `${data.gesture} (low)`,
            confidence: data.confidence
          }));
          return;
        }
        
        if (data.type === 'gesture' && data.gesture) {
          const confidencePercent = Math.round(data.confidence * 100);
          
          const isDuplicate = 
            lastGestureRef.current &&
            lastGestureRef.current.gesture === data.gesture &&
            (Date.now() - lastGestureRef.current.timestamp) < 2000;

          if (isDuplicate) {
            console.log(`🔄 Skipping duplicate: ${data.gesture}`);
            return;
          }

          const gestureText = `[BISINDO] ${data.gesture}`;
          
          const newGesture = {
            id: Date.now(),
            userId: data.user_id,
            text: gestureText,
            gesture: data.gesture,
            confidence: data.confidence,
            timestamp: new Date().toLocaleTimeString(),
            fadeOut: false,
            type: 'gesture',
            smoothed: data.smoothed || false
          };
          
          lastGestureRef.current = {
            gesture: data.gesture,
            timestamp: Date.now()
          };
          
          console.log(`👋 Gesture: ${data.gesture} (${confidencePercent}%) ${data.smoothed ? '[smoothed]' : ''}`);
          
          if (socketRef.current?.connected) {
            socketRef.current.emit('send-subtitle', {
              roomId,
              subtitle: newGesture
            });
          }
          
          setSubtitles(prev => [...prev, newGesture]);
          
          setGestureStats(prev => ({
            ...prev,
            lastGesture: data.gesture,
            confidence: data.confidence
          }));
          
          const timeoutId = setTimeout(() => {
            setSubtitles(prev => 
              prev.map(item => 
                item.id === newGesture.id ? { ...item, fadeOut: true } : item
              )
            );
            setTimeout(() => {
              setSubtitles(prev => prev.filter(item => item.id !== newGesture.id));
            }, 500);
          }, 4000);
          
          subtitleTimeoutRef.current[newGesture.id] = timeoutId;
        }
      };

      gestureWsRef.current.onerror = (error) => {
        console.error('❌ Gesture WebSocket error:', error);
        setIsDetectingGesture(false);
        setGestureEnabled(false);
        alert(`Failed to connect to gesture server.\n\nMake sure:\n1. FastAPI server is running\n2. Server URL is correct`);
      };

      gestureWsRef.current.onclose = () => {
        console.log('🔌 Gesture WebSocket closed');
        setIsDetectingGesture(false);
        if (gestureIntervalRef.current) {
          clearInterval(gestureIntervalRef.current);
        }
      };
    } catch (error) {
      console.error('❌ Gesture error:', error);
      alert('Failed to connect to gesture server: ' + error.message);
    }
  };

  const handleStopGesture = () => {
    // Clear interval first to prevent new frames from being sent
    if (gestureIntervalRef.current) {
      clearInterval(gestureIntervalRef.current);
      gestureIntervalRef.current = null;
    }
    
    // Close WebSocket connection
    if (gestureWsRef.current) {
      try {
        if (gestureWsRef.current.readyState === WebSocket.OPEN || 
            gestureWsRef.current.readyState === WebSocket.CONNECTING) {
          gestureWsRef.current.close();
        }
      } catch (error) {
        console.error('Error closing gesture WebSocket:', error);
      }
      gestureWsRef.current = null;
    }
    
    // Clear timeouts for gesture subtitles
    Object.keys(subtitleTimeoutRef.current).forEach(id => {
      const subtitle = subtitles.find(s => s.id === parseInt(id));
      if (subtitle && subtitle.type === 'gesture') {
        clearTimeout(subtitleTimeoutRef.current[id]);
        delete subtitleTimeoutRef.current[id];
      }
    });
    
    setGestureEnabled(false);
    setIsDetectingGesture(false);
    lastGestureRef.current = null;
    
    // Clear only gesture subtitles
    setSubtitles(prev => prev.filter(sub => sub.type !== 'gesture'));
    
    // Clear available gestures list
    setAvailableGestures([]);
    setServerConfig(null);
    
    // Reset stats
    setGestureStats({
      framesSent: 0,
      bandwidth: 0,
      avgSize: 0,
      bufferStatus: '0/60',
      lastGesture: '',
      confidence: 0
    });
  };

  const toggleGesture = () => {
    if (gestureEnabled) {
      handleStopGesture();
    } else {
      handleStartGesture();
    }
  };

  // Calculate grid layout for landscape mode
  const getGridLayout = () => {
    const totalParticipants = Object.keys(peers).length + 1;
    
    if (totalParticipants === 1) return 'grid-cols-1';
    if (totalParticipants === 2) return 'grid-cols-2';
    if (totalParticipants <= 4) return 'grid-cols-2';
    if (totalParticipants <= 6) return 'grid-cols-3';
    return 'grid-cols-3 xl:grid-cols-4';
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white flex flex-col overflow-hidden">
      {/* Rotate Warning Overlay for Mobile Portrait */}
      {showRotateWarning && (
        <div className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-6">
          <div className="text-center">
            <div className="mb-6 flex justify-center">
              <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center animate-pulse">
                <RotateIcon />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-4">Please Rotate Your Device</h2>
            <p className="text-gray-300 mb-2">For the best experience,</p>
            <p className="text-gray-300">please rotate your device to landscape mode</p>
            <div className="mt-8 text-6xl animate-bounce">📱 ↻</div>
          </div>
        </div>
      )}

      <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700/50 px-3 sm:px-6 py-2 sm:py-3 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <MonitorIcon />
            </div>
            <div className="min-w-0">
              <h1 className="text-xs sm:text-lg font-semibold truncate">BISINDO Conference</h1>
              <p className="text-[10px] sm:text-xs text-gray-400 truncate">
                Room: {roomId}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-3">
            <div className="flex items-center gap-1 sm:gap-2 bg-gray-700/50 px-2 sm:px-3 py-1 sm:py-2 rounded-lg">
              <UsersIcon />
              <span className="text-xs sm:text-sm font-medium">
                {participantCount}
              </span>
            </div>
            
            <button
              onClick={copyRoomLink}
              className="flex items-center gap-1 sm:gap-2 bg-blue-600 hover:bg-blue-700 px-2 sm:px-3 py-1 sm:py-2 rounded-lg transition-colors text-xs sm:text-sm"
            >
              <CopyIcon />
              <span className="hidden sm:inline">
                {copied ? 'Copied!' : 'Share'}
              </span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-1 sm:p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-2 sm:p-3 overflow-hidden">
        <div className="h-full max-w-7xl mx-auto">
          <div className={`grid ${getGridLayout()} gap-2 h-full auto-rows-fr`}>
            {/* My Video */}
            <div className="relative bg-gray-800 rounded-lg overflow-hidden shadow-2xl border border-gray-700/50 group min-h-0">
              <video
                ref={myVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-contain bg-black"
              />
              {isVideoOff && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold">
                    You
                  </div>
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-medium flex items-center gap-1 sm:gap-2">
                    You
                    {isMuted && (
                      <span className="w-4 h-4 text-red-400">
                        <MicOffIcon />
                      </span>
                    )}
                  </span>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Peer Videos */}
            {Object.keys(peers).map((id, index) => {
              const stream = peerStreams[id] || videoStreams.current[id];
              
              if (!stream) {
                return (
                  <div key={id} className="relative bg-gray-800 rounded-lg overflow-hidden shadow-2xl border border-gray-700/50 min-h-0">
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 bg-blue-500/20 rounded-full flex items-center justify-center">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-400">Connecting...</p>
                      </div>
                    </div>
                  </div>
                );
              }
              
              return (
                <div key={id} className="relative bg-gray-800 rounded-lg overflow-hidden shadow-2xl border border-gray-700/50 group min-h-0">
                  <div className="absolute top-1 sm:top-2 right-1 sm:right-2 z-10">
                    <div className={`px-1 sm:px-2 py-0.5 sm:py-1 rounded text-[10px] sm:text-xs font-semibold ${
                      iceStates[id] === 'connected' || iceStates[id] === 'completed' 
                        ? 'bg-green-600/90' 
                        : iceStates[id] === 'checking'
                        ? 'bg-yellow-600/90 animate-pulse'
                        : 'bg-gray-600/90'
                    }`}>
                      {iceStates[id] === 'connected' || iceStates[id] === 'completed' 
                        ? '🟢' 
                        : iceStates[id] === 'checking'
                        ? '🟡'
                        : '⚪'
                      }
                    </div>
                  </div>
                  
                  <video
                    key={`video-${id}-${stream.id}`}
                    data-peer-id={id}
                    autoPlay
                    playsInline
                    ref={el => {
                      if (el && el.srcObject !== stream) {
                        el.srcObject = stream;
                        el.muted = false;
                        el.volume = 1.0;
                        
                        const playPromise = el.play();
                        if (playPromise !== undefined) {
                          playPromise.catch(() => {
                            el.muted = true;
                            el.play().then(() => {
                              setTimeout(() => {
                                el.muted = false;
                              }, 1000);
                            });
                          });
                        }
                      }
                    }}
                    className="w-full h-full object-contain bg-black"
                    onLoadedMetadata={(e) => {
                      e.target.play().catch(() => {});
                    }}
                  />
                  
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-medium">
                        Participant {index + 1}
                      </span>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                    
                    {isTouchDevice() && (
                      <button
                        onClick={(e) => {
                          const videoEl = e.target.closest('.group').querySelector('video');
                          if (videoEl) {
                            videoEl.muted = false;
                            videoEl.volume = 1.0;
                            videoEl.play().then(() => {
                              e.target.textContent = '✅';
                              e.target.disabled = true;
                            }).catch(() => {});
                          }
                        }}
                        className="mt-1 sm:mt-2 w-full bg-blue-600/80 hover:bg-blue-700 text-[10px] sm:text-xs py-1 px-2 rounded transition-colors disabled:bg-gray-600"
                      >
                        🔊 Tap to Unmute
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subtitles */}
        {subtitles.length > 0 && (
          <div className="fixed bottom-14 sm:bottom-20 left-0 right-0 px-2 sm:px-6 pointer-events-none z-40">
            <div className="max-w-4xl mx-auto space-y-1 sm:space-y-2">
              {subtitles.slice(-3).map((item) => (
                <div 
                  key={item.id} 
                  className={`backdrop-blur-lg rounded-lg px-3 sm:px-6 py-2 sm:py-3 transition-all duration-500 bg-black/95 border border-gray-600 ${
                    item.fadeOut ? 'opacity-0 transform translate-y-2' : 'opacity-100'
                  }`}
                >
                  <div className="text-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] sm:text-xs text-gray-400">
                        {item.timestamp}
                      </span>
                      {item.type === 'gesture' && item.confidence && (
                        <span className="text-[10px] sm:text-xs text-gray-400">
                          {Math.round(item.confidence * 100)}%
                        </span>
                      )}
                    </div>
                    <div className="text-xs sm:text-base font-medium">
                      {item.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gesture Stats */}
        {gestureEnabled && deviceType === 'desktop' && (
          <div className="fixed top-16 left-2 sm:left-4 bg-purple-900/90 backdrop-blur-lg rounded-lg px-2 sm:px-3 py-2 shadow-2xl border-2 border-purple-500 z-50 max-w-[150px]">
            <div className="text-[10px] sm:text-xs text-purple-100 space-y-1">
              <div className="font-bold text-purple-200 mb-1">📊 Stats</div>
              <div>Frames: {gestureStats.framesSent}</div>
              <div>Size: {(gestureStats.avgSize / 1024).toFixed(1)}KB</div>
              <div>Buffer: {gestureStats.bufferStatus}</div>
              {gestureStats.lastGesture && (
                <>
                  <div className="border-t border-purple-700 my-1 pt-1">
                    <div className="font-semibold truncate">{gestureStats.lastGesture}</div>
                    <div>{Math.round(gestureStats.confidence * 100)}%</div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Available Gestures */}
        {availableGestures.length > 0 && gestureEnabled && deviceType === 'desktop' && (
          <div className="fixed top-16 right-2 sm:right-4 bg-indigo-900/90 backdrop-blur-lg rounded-lg px-2 sm:px-3 py-2 shadow-2xl border-2 border-indigo-500 z-50 max-w-[200px]">
            <div className="text-[10px] sm:text-xs text-indigo-100">
              <div className="font-bold text-indigo-200 mb-2">🎯 Gestures</div>
              <div className="grid grid-cols-2 gap-1">
                {availableGestures.slice(0, 8).map((gesture, idx) => (
                  <div key={idx} className="bg-indigo-800/50 px-1 py-0.5 rounded text-center text-[9px] sm:text-[10px] truncate">
                    {gesture}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-gray-800/50 backdrop-blur-lg border-t border-gray-700/50 px-2 sm:px-4 py-2 sm:py-3 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-3">
          <button
            onClick={toggleMute}
            className={`p-2 sm:p-3 rounded-full transition-all ${
              isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-700 hover:bg-gray-600'
            }`}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOffIcon /> : <MicIcon />}
          </button>

          <button
            onClick={toggleVideo}
            className={`p-2 sm:p-3 rounded-full transition-all ${
              isVideoOff ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-700 hover:bg-gray-600'
            }`}
            aria-label={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          >
            {isVideoOff ? <VideoOffIcon /> : <VideoIcon />}
          </button>

          <button
            onClick={toggleTranscription}
            className={`p-2 sm:p-3 rounded-full transition-all relative ${
              transcriptionEnabled ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-700 hover:bg-gray-600'
            }`}
            aria-label="Toggle transcription"
            title="Speech-to-Text"
          >
            <SubtitlesIcon />
            {isTranscribing && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          <button
            onClick={toggleGesture}
            className={`p-2 sm:p-3 rounded-full transition-all relative ${
              gestureEnabled ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-700 hover:bg-gray-600'
            }`}
            aria-label="Toggle gesture recognition"
            title="BISINDO Gesture"
          >
            <HandIcon />
            {isDetectingGesture && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          <button
            onClick={leaveCall}
            className="p-2 sm:p-3 rounded-full bg-red-600 hover:bg-red-700 transition-all"
            aria-label="Leave call"
          >
            <PhoneOffIcon />
          </button>
        </div>
      </footer>
    </div>
  );
}