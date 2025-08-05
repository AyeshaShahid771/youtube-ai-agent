'use client';
import React from "react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/ui/button";
import { Upload, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";


export default function ApplyPage() {
  return (
    Apply Page - Full Code (page.tsx)
    Note: Make sure to add `import React from "react";` below the 'use client' line.

    add this all logic 

use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/ui/button";
import { Upload, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";

interface ScreeningQuestion {
  id: number;
  question: string;
  type: 'text' | 'multiple' | 'experience';
  options?: string[];
}

const SCREENING_QUESTIONS: ScreeningQuestion[] = [
  { id: 1, question: "What's your full name?", type: 'text' },
  { id: 2, question: "What's your phone number?", type: 'text' },
  { id: 3, question: "What's your email address?", type: 'text' },
  { id: 4, question: "How many years of programming experience do you have?", type: 'experience' },
  { id: 5, question: "Which programming languages are you proficient in?", type: 'text' },
  { id: 6, question: "Have you worked with any JavaScript frameworks?", type: 'text' },
  { id: 7, question: "Do you have experience with databases?", type: 'text' },
  { id: 8, question: "Are you available for full-time work?", type: 'multiple', options: ['Yes', 'No', 'Part-time only'] },
  { id: 9, question: "What's your expected salary range?", type: 'text' },
  { id: 10, question: "Why do you want to work at TechNova Solutions?", type: 'text' }
];

export default function ApplyPage() {
  const [currentStep, setCurrentStep] = useState<'intro' | 'call' | 'complete'>('intro');
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalResult, setFinalResult] = useState<{score: number, passed: boolean} | null>(null);
  const [selectedJobType, setSelectedJobType] = useState<string>('intern');
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentAIResponse, setCurrentAIResponse] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [recognition, setRecognition] = useState<any>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [voiceFrequency, setVoiceFrequency] = useState<number[]>([]);
  const [isVoiceDetected, setIsVoiceDetected] = useState(false);
  // Conversation state for natural AI interaction
  const [conversationHistory, setConversationHistory] = useState<Array<{role: string, content: string}>>([]);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [questionProgress, setQuestionProgress] = useState({
    current_category: 'introduction',
    collected_count: 0,
    total_questions: 15,
    all_questions_done: false
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ULTIMATE STATE LOCK - prevents any resets during active conversation
  const conversationLockRef = useRef<{
    isLocked: boolean,
    originalIsCallActive: boolean,
    originalCurrentStep: string,
    originalHasGreeted: boolean,
    lockTimestamp: number
  }>({
    isLocked: false,
    originalIsCallActive: false,
    originalCurrentStep: 'intro',
    originalHasGreeted: false,
    lockTimestamp: 0
  });

  // PERSISTENT CONVERSATION STORAGE - survives state resets
  const persistentConversationRef = useRef<Array<{role: string, content: string}>>([]);
  const persistentQuestionProgressRef = useRef({
    current_category: 'introduction',
    collected_count: 0,
    total_questions: 15,
    all_questions_done: false
  });

  // ABSOLUTE STATE PROTECTOR - overrides any state changes during conversation
  const lockConversationState = () => {
    console.log('🔒 LOCKING CONVERSATION STATE - no resets allowed');
    conversationLockRef.current = {
      isLocked: true,
      originalIsCallActive: isCallActive,
      originalCurrentStep: currentStep,
      originalHasGreeted: hasGreeted,
      lockTimestamp: Date.now()
    };
    
    // ULTIMATE PROTECTION: Block any state changes
    const protectForever = setInterval(() => {
      const hasActiveConversation = conversationHistory.length > 0 || persistentConversationRef.current.length > 0 || hasGreeted;
      
      if (hasActiveConversation) {
        // Force conversation state
        if (currentStep !== 'call') {
          console.log('🛡️ ULTIMATE PROTECTION: Forcing currentStep to call');
          setCurrentStep('call');
        }
        if (!isCallActive) {
          console.log('🛡️ ULTIMATE PROTECTION: Forcing isCallActive to true');
          setIsCallActive(true);
        }
        if (!hasGreeted && (conversationHistory.length > 0 || persistentConversationRef.current.length > 0)) {
          console.log('🛡️ ULTIMATE PROTECTION: Forcing hasGreeted to true');
          setHasGreeted(true);
        }
        
        // Restore conversation history if it was reset
        if (conversationHistory.length === 0 && persistentConversationRef.current.length > 0) {
          console.log('🛡️ ULTIMATE PROTECTION: Restoring conversation history');
          setConversationHistory(persistentConversationRef.current);
        }
      }
    }, 100); // Check every 100ms aggressively
    
    // Store protector reference
    (window as any).ultimateStateProtector = protectForever;
    
    // Keep protecting for 2 minutes
    setTimeout(() => {
      clearInterval(protectForever);
      console.log('🔒 Ultimate state protection ended after 2 minutes');
    }, 120000);
  };

  const unlockConversationState = () => {
    console.log('🔓 UNLOCKING CONVERSATION STATE');
    conversationLockRef.current.isLocked = false;
    
    if ((window as any).ultimateStateProtector) {
      clearInterval((window as any).ultimateStateProtector);
    }
  };

  // Fetch available jobs on component mount
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch('http://localhost:8000/application/available-jobs');
        const data = await response.json();
        console.log('Jobs fetched:', data);
        if (data.success) {
          setAvailableJobs(data.jobs);
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        // Set default jobs if API fails
        setAvailableJobs([
          { key: 'intern', title: 'Intern (Software & QA roles)' },
          { key: 'frontend_engineer', title: 'Frontend Engineer (React / Next.js)' },
          { key: 'backend_developer', title: 'Backend Developer (Python / Node / Rails)' },
          { key: 'ai_engineer', title: 'LLM/AI Agents Engineer' }
        ]);
      }
    };
    
    // Initialize persistent conversation history from localStorage
    try {
      const savedHistory = localStorage.getItem('voice_interview_history');
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory);
        if (Array.isArray(parsedHistory) && parsedHistory.length > 0) {
          console.log('📚 Restored conversation history from localStorage:', parsedHistory.length, 'messages');
          persistentConversationRef.current = parsedHistory;
          setConversationHistory(parsedHistory);
          
          // If we have history, we're in an active conversation
          if (parsedHistory.length > 0) {
            console.log('🔧 Restoring conversation state from localStorage');
            setCurrentStep('call');
            setIsCallActive(true);
            setHasGreeted(true);
            lockConversationState(); // Lock immediately
          }
        }
      }
    } catch (e) {
      console.log('Failed to restore conversation from localStorage:', e);
    }
    
    fetchJobs();

    // Initialize speech recognition for continuous listening
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      console.log('Speech recognition is available');
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      // FIXED: Configure for single-shot recognition (more reliable than continuous)
      recognitionInstance.continuous = false; // Changed to false - more reliable
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 1; // Simplified for reliability
      
      // SIMPLIFIED settings that actually work in Chrome
      console.log('🔧 Using simplified, reliable speech recognition settings');
      
      // Remove all custom timeout settings as they cause issues
      // Chrome handles timeouts better by default
      
      console.log('Speech recognition configured');
      
      let finalTranscript = '';
      let interimTranscript = '';
      let speechTimeout: NodeJS.Timeout;
      let noSpeechTimeout: NodeJS.Timeout | undefined;

      
      // Audio context is now setup in startCall() function
      // Voice frequency monitoring is handled there as well
      
      recognitionInstance.onresult = (event: any) => {
        console.log('🎤 SPEECH RESULT EVENT TRIGGERED!', {
          resultsLength: event.results.length,
          resultIndex: event.resultIndex,
          timestamp: Date.now()
        });
        
        // Clear safety timeout since we got results
        if ((window as any).speechSafetyTimeout) {
          clearTimeout((window as any).speechSafetyTimeout);
        }
        
        // Process results more aggressively
        let currentInterim = '';
        let currentFinal = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          console.log(`✅ Result ${i}: "${transcript}" (confidence: ${confidence}, isFinal: ${event.results[i].isFinal})`);
          
          if (event.results[i].isFinal) {
            currentFinal += transcript;
            finalTranscript += transcript; // Accumulate final results
          } else {
            currentInterim += transcript;
          }
        }
        
        // Update interim but preserve accumulated final
        interimTranscript = currentInterim;
        
        // Show live transcript (final + interim)
        const currentTranscript = (finalTranscript + ' ' + interimTranscript).trim();
        setTranscript(currentTranscript);
        console.log('📝 Live transcript updated:', currentTranscript);
        
        // Clear any existing timeouts
        clearTimeout(speechTimeout);
        if (noSpeechTimeout) clearTimeout(noSpeechTimeout);
        
        // Process speech more aggressively - lower threshold for meaningful content
        if (currentFinal.trim()) {
          console.log('🎯 Processing final speech:', currentFinal.trim());
          
          // Clear timeout and process immediately for final results
          clearTimeout(speechTimeout);
          
          // IMMEDIATE processing for final results - don't wait
          speechTimeout = setTimeout(() => {
            const completeTranscript = finalTranscript.trim();
            
            // More lenient filtering - accept shorter responses
            const meaninglessWords = ['ah', 'um', 'uh', 'err', 'hmm'];
            const cleanWords = completeTranscript.toLowerCase().split(' ').filter(word => 
              word.length > 0 && !meaninglessWords.includes(word.trim())
            );
            
            // Accept any response with at least 1 real word and 3+ characters
            if (cleanWords.length >= 1 && completeTranscript.length >= 3) {
              console.log('✅ ACCEPTING voice response:', completeTranscript);
              handleVoiceAnswer(completeTranscript);
              setTranscript('');
              
              // Reset for next response
              finalTranscript = '';
              interimTranscript = '';
            } else {
              console.log('⚠️ Response too short, continuing to listen...', {
                original: completeTranscript,
                cleanWords: cleanWords,
                length: completeTranscript.length
              });
            }
          }, 1500); // Reduced wait time to 1.5 seconds
        }
        
        // ALSO process interim results if they look substantial
        if (currentInterim.trim().length > 5) {
          console.log('📋 Substantial interim result:', currentInterim.trim());
          
          // Clear any existing interim timeout
          if ((window as any).interimTimeout) {
            clearTimeout((window as any).interimTimeout);
          }
          
          // Set a timeout to process interim if no final result comes
          (window as any).interimTimeout = setTimeout(() => {
            const fullTranscript = (finalTranscript + ' ' + currentInterim).trim();
            if (fullTranscript.length > 3) {
              console.log('⏰ Processing interim as final (timeout):', fullTranscript);
              handleVoiceAnswer(fullTranscript);
              setTranscript('');
              finalTranscript = '';
              interimTranscript = '';
            }
          }, 2000); // 2 seconds to wait for final result
        }
      };
      
      recognitionInstance.onstart = () => {
        console.log('✅ Speech recognition started successfully');
        setIsListening(true);
        
        // Clear any stored variables
        finalTranscript = '';
        interimTranscript = '';
        
        // DIAGNOSTIC: Test if recognition is actually working
        console.log('🎤 NOW LISTENING FOR SPEECH...');
        console.log('🔬 DIAGNOSTIC: Recognition state:', {
          continuous: recognitionInstance.continuous,
          interimResults: recognitionInstance.interimResults,
          lang: recognitionInstance.lang,
          maxAlternatives: recognitionInstance.maxAlternatives,
          serviceURI: (recognitionInstance as any).serviceURI
        });
        
        // Set a safety timeout to detect if onresult never fires
        (window as any).speechSafetyTimeout = setTimeout(() => {
          console.log('⚠️ SPEECH SAFETY TIMEOUT: No results after 10 seconds');
          console.log('🔬 DIAGNOSIS: Speech recognition is not capturing speech properly');
          console.log('🔧 This is a Chrome speech recognition issue, not your microphone');
          
          if (isListening && !isSpeaking) {
            // Force restart with different settings
            try {
              console.log('🔄 Force restarting with different configuration...');
              recognitionInstance.stop();
              
              // Try with modified settings
              setTimeout(() => {
                if (isMicOn && !isSpeaking) {
                  try {
                    // Simplify settings for problematic Chrome instances
                    recognitionInstance.continuous = false; // Try non-continuous
                    recognitionInstance.interimResults = false; // Disable interim
                    recognitionInstance.start();
                    console.log('🔄 Restarted with simplified settings');
                    
                    // Revert back after 5 seconds
                    setTimeout(() => {
                      if (recognitionInstance) {
                        recognitionInstance.continuous = true;
                        recognitionInstance.interimResults = true;
                      }
                    }, 5000);
                  } catch (e) {
                    console.log('Simplified restart failed:', e);
                  }
                }
              }, 500);
            } catch (e) {
              console.log('Error stopping stale recognition:', e);
            }
          }
        }, 10000); // 10 second safety timeout
      };
      
      recognitionInstance.onend = () => {
        console.log('🛑 Speech recognition ended');
        setIsListening(false);
        
        // Clear safety timeout
        if ((window as any).speechSafetyTimeout) {
          clearTimeout((window as any).speechSafetyTimeout);
        }
        
        // Clear interim timeout
        if ((window as any).interimTimeout) {
          clearTimeout((window as any).interimTimeout);
        }
        
        // Check if we captured any speech
        const currentTranscript = transcript.trim();
        console.log('📝 Transcript on end:', currentTranscript);
        
        // AGGRESSIVE: If we have any meaningful interim transcript, process it
        if (currentTranscript && currentTranscript.length > 2) {
          console.log('📤 Processing interim transcript on end:', currentTranscript);
          handleVoiceAnswer(currentTranscript);
          setTranscript('');
        }
        
        // Check if recognition ended without any results but voice was detected
        if (!currentTranscript && isVoiceDetected) {
          console.log('⚠️ PROBLEM: Voice detected but no speech captured!');
          console.log('🔄 This suggests Chrome speech recognition is having issues');
          
          // Show user guidance immediately
          setTimeout(() => {
            alert('🎤 I can detect your voice but speech recognition isn\'t working!\n\nPlease use one of these options:\n\n1. Click the ORANGE "Voice Detected" button when you speak\n2. Type your response in the text field below\n3. Try speaking again (sometimes it works on retry)\n\nYour microphone is working perfectly - just Chrome\'s speech-to-text is having issues.');
          }, 500);
        }
        
        // Auto-restart listening immediately for single-shot continuous mode
        if (isMicOn && !isSpeaking) {
          console.log('🔄 SINGLE-SHOT: Immediately restarting for continuous listening...');
          setTimeout(() => {
            // More robust restart conditions - if we're in conversation mode, keep listening
            if ((isMicOn || currentStep === 'call') && !isSpeaking) {
              try {
                console.log('🔄 Restarting single-shot recognition...', {
                  isMicOn,
                  currentStep,
                  isSpeaking
                });
                
                // Force mic on if we're in call step
                if (currentStep === 'call') {
                  setIsMicOn(true);
                }
                
                recognitionInstance.start();
                console.log('✅ Single-shot recognition restarted');
              } catch (e) {
                console.error('❌ Failed to restart single-shot recognition:', e);
                // Try again with short delay
                setTimeout(() => {
                  if ((isMicOn || currentStep === 'call') && !isSpeaking) {
                    try {
                      setIsMicOn(true); // Ensure mic is on
                      recognitionInstance.start();
                      console.log('✅ Second restart attempt successful');
                    } catch (e2) {
                      console.error('❌ Second restart attempt failed:', e2);
                    }
                  }
                }, 500);
              }
            }
          }, 100); // Very quick restart for single-shot mode
        }
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error('🚨 Speech recognition error:', event.error);
        console.error('🔬 Error details:', {
          error: event.error,
          message: event.message,
          timeStamp: event.timeStamp
        });
        setIsListening(false);
        
        // Clear safety timeout
        if ((window as any).speechSafetyTimeout) {
          clearTimeout((window as any).speechSafetyTimeout);
        }
        
        // Don't restart on permission errors
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          console.error('❌ Permission denied for speech recognition');
          alert('Please allow microphone access and reload the page.');
          return;
        }
        
        // AGGRESSIVE: Try different approaches for each error type
        if (event.error === 'no-speech') {
          console.log('🔄 No-speech error - trying multiple restart strategies...');
          
          // Strategy 1: Immediate restart with simplified settings
          setTimeout(() => {
            if (isMicOn && !isSpeaking && !isProcessingVoice) {
              try {
                console.log('🔄 Strategy 1: Quick restart with basic settings...');
                recognitionInstance.continuous = false;
                recognitionInstance.interimResults = false;
                recognitionInstance.start();
                
                // Revert to full settings after capture
                setTimeout(() => {
                  if (recognitionInstance) {
                    recognitionInstance.continuous = true;
                    recognitionInstance.interimResults = true;
                  }
                }, 3000);
              } catch (e) {
                console.error('Strategy 1 failed:', e);
              }
            }
          }, 100);
          
          // Strategy 2: Restart with different language variant
          setTimeout(() => {
            if (isMicOn && !isSpeaking && !isListening) {
              try {
                console.log('🔄 Strategy 2: Trying different language variant...');
                recognitionInstance.lang = 'en-US';
                recognitionInstance.start();
              } catch (e) {
                console.error('Strategy 2 failed:', e);
              }
            }
          }, 2000);
          
        } else if (event.error === 'network' || event.error === 'service-not-available') {
          console.log('🔄 Network/Service error - forcing local recognition...');
          setTimeout(() => {
            if (isMicOn && !isSpeaking) {
              try {
                // Force local processing
                delete (recognitionInstance as any).serviceURI;
                recognitionInstance.start();
              } catch (e) {
                console.error('Local recognition restart failed:', e);
              }
            }
          }, 1000);
          
        } else {
          // For all other errors, try multiple restart attempts
          console.log('🔄 General error recovery - multiple attempts...');
          
          let attempts = 0;
          const tryRestart = () => {
            attempts++;
            if (attempts > 3 || !isMicOn || isSpeaking) return;
            
            setTimeout(() => {
              try {
                console.log(`🔄 Restart attempt ${attempts}...`);
                recognitionInstance.start();
              } catch (e) {
                console.error(`Restart attempt ${attempts} failed:`, e);
                tryRestart();
              }
            }, attempts * 500); // Increasing delays
          };
          
          tryRestart();
        }
      };
      
      setRecognition(recognitionInstance);
      console.log('Speech recognition configured');
    } else {
      console.error('Speech recognition not supported in this browser');
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge for the voice interview.');
    }
    
    // Call duration timer
    let interval: NodeJS.Timeout;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      // CRITICAL: Do NOT destroy audio context if conversation is active
      if (conversationHistory.length > 0 || hasGreeted) {
        console.log('🛡️ PREVENTING CLEANUP: Conversation is active, keeping audio context');
        return; // Block cleanup completely
      }
      
      console.log('✅ Safe cleanup: No active conversation');
      if (interval) clearInterval(interval);
      if (audioContext) {
        audioContext.close();
      }
    };
  }, [isCallActive, conversationHistory.length, hasGreeted]); // Added conversation state to dependencies

  // Trigger initial AI greeting when call starts
  useEffect(() => {
    if (currentStep === 'call' && !hasGreeted) {
      getInitialGreeting();
    }
  }, [currentStep, hasGreeted]);

  const startCall = async () => {
    setIsCallActive(true);
    setCurrentStep('call');
    setCallDuration(0);
    
    // Request microphone permission and setup audio context
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Microphone permission granted');
      
      // Setup audio context immediately for voice detection
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyserNode = audioCtx.createAnalyser();
      
      analyserNode.fftSize = 256;
      analyserNode.smoothingTimeConstant = 0.8;
      source.connect(analyserNode);
      
      setAudioContext(audioCtx);
      setAnalyser(analyserNode);
      
      // Start voice frequency monitoring immediately
      const monitorFrequency = () => {
        if (analyserNode) {
          const dataArray = new Uint8Array(analyserNode.frequencyBinCount);
          analyserNode.getByteFrequencyData(dataArray);
          
          // Calculate average frequency and detect voice
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          const voiceDetected = average > 8;
          
          // Debug voice detection periodically
          if (Math.random() < 0.005) { // Reduced frequency
            console.log('Voice detection - Average:', average.toFixed(1), 'Detected:', voiceDetected);
          }
          
          // Use frequency data for visualization
          const normalizedData = Array.from(dataArray.slice(0, 20)).map(value => 
            Math.max(2, Math.min(48, (value / 255) * 48))
          );
          
          setVoiceFrequency(normalizedData);
          setIsVoiceDetected(voiceDetected);
          
          // IMMEDIATE voice backup check - if speaking while mic is on
          if (voiceDetected && isMicOn && !isSpeaking) {
            // Immediate notification that voice is detected
            if (Math.random() < 0.1) { // 10% chance to avoid spam
              console.log(`🔥 LIVE VOICE DETECTED: ${average.toFixed(1)} - Speech recognition should be working!`);
            }
          }
          
          // ENHANCED: Direct voice activity processing as backup to speech recognition
          if (voiceDetected && isMicOn && !isProcessingVoice && !isSpeaking) {
            if (!(window as any).voiceDetectedTime) {
              (window as any).voiceDetectedTime = Date.now();
              console.log('Voice activity started - monitoring for sustained speech...');
            } else {
              const voiceDuration = Date.now() - (window as any).voiceDetectedTime;
              
              // If voice sustained for 1.5+ seconds, trigger fallback (more responsive)
              if (voiceDuration > 1500) {
                console.log(`✨ VOICE DETECTED for ${voiceDuration}ms - Activating backup system! ✨`);
                console.log('Speech recognition not capturing - directing to alternative input methods');
                
                // Trigger a more helpful response mechanism
                if (!isProcessingVoice) {
                  (window as any).voiceDetectedTime = null;
                  
                  // Provide clear guidance to user with more prominence
                  console.log('🎤 VOICE BACKUP ACTIVATED 🎤');
                  console.log('Your voice is detected perfectly but speech recognition isn\'t capturing words.');
                  console.log('SOLUTION: Look for the ORANGE "Voice Detected" button below and click it!');
                  console.log('OR: Use the manual input field to type your response.');
                  
                  // More prominent alert with better guidance
                  setTimeout(() => {
                    alert('🎤 VOICE DETECTED!\n\nI can hear you speaking clearly!\n\nSpeech recognition isn\'t working, but you have options:\n\n1. Click the ORANGE "Voice Detected" button below for quick responses\n2. Use the text input field to type manually\n3. Try the "Test API" button to verify connection\n\nYour voice detection is working perfectly - just need to use alternative input!');
                  }, 500);
                }
              }
            }
          } else if (!voiceDetected) {
            (window as any).voiceDetectedTime = null;
          }
          
          requestAnimationFrame(monitorFrequency);
        }
      };
      
      monitorFrequency();
      console.log('Audio context and voice detection setup complete');
      
      // DO NOT start listening immediately - wait for AI greeting to finish
      console.log('Call started - waiting for AI greeting before activating mic...');
      
    } catch (error) {
      console.error('Microphone permission denied:', error);
      alert('Please allow microphone access for the voice interview to work.');
    }
  };

  const endCall = () => {
    console.log('🛑 GENUINE END CALL - unlocking state');
    unlockConversationState(); // Unlock before ending
    
    // Clear persistent storage
    persistentConversationRef.current = [];
    persistentQuestionProgressRef.current = {
      current_category: 'introduction',
      collected_count: 0,
      total_questions: 15,
      all_questions_done: false
    };
    
    try {
      localStorage.removeItem('voice_interview_history');
      console.log('💾 Cleared localStorage conversation backup');
    } catch (e) {
      console.log('localStorage clear failed:', e);
    }
    
    setIsCallActive(false);
    setIsMicOn(false);
    setIsListening(false);
    if (recognition) {
      recognition.stop();
    }
    stopSpeaking();
    
    // Process application if we have enough data
    if (conversationHistory.length > 0 && resumeFile) {
      processApplication(conversationHistory);
    } else {
      setCurrentStep('complete');
    }
  };

  const toggleMic = () => {
    if (isMicOn) {
      setIsMicOn(false);
      setIsListening(false);
      if (recognition) {
        recognition.stop();
      }
    } else {
      setIsMicOn(true);
      startListening();
    }
  };

  const startListening = () => {
    console.log('🎤 startListening called:', { 
      isListening, 
      isSpeaking, 
      isMicOn, 
      hasRecognition: !!recognition 
    });
    
    if (recognition && !isListening && !isSpeaking && isMicOn) {
      try {
        console.log('🔄 Starting speech recognition...');
        setIsListening(true);
        recognition.start();
        console.log('✅ Recognition start command sent successfully');
      } catch (error) {
        console.error('❌ Recognition start error:', error);
        setIsListening(false);
        
        // More aggressive retry logic
        setTimeout(() => {
          if (isMicOn && !isSpeaking && !isListening) {
            console.log('🔄 Retrying recognition start...');
            startListening();
          }
        }, 500); // Reduced retry delay
      }
    } else {
      console.log('⚠️ Cannot start listening - conditions not met:', {
        hasRecognition: !!recognition,
        isListening,
        isSpeaking,
        isMicOn
      });
      
      // More persistent retry logic when mic is on
      if (isMicOn && recognition && !isSpeaking) {
        console.log('🔄 Mic is on, will retry listening...');
        setTimeout(() => {
          if (isMicOn && !isListening && !isSpeaking) {
            console.log('🔄 Retry attempt for listening...');
            startListening();
          }
        }, 300); // Faster retry
      }
    }
  };

  // Force start listening - bypasses state checks for initial startup
  const forceStartListening = () => {
    console.log('🚀 forceStartListening called - bypassing state checks');
    
    if (recognition) {
      // Stop any existing recognition first
      try {
        recognition.stop();
        setIsListening(false);
      } catch (e) {
        console.log('No existing recognition to stop');
      }
      
      // Wait briefly then start fresh
      setTimeout(() => {
        if (recognition && !isSpeaking) {
          try {
            console.log('🔄 Force starting fresh recognition...');
            setIsListening(true);
            setIsMicOn(true);
            recognition.start();
            console.log('✅ Force recognition started successfully');
          } catch (error) {
            console.error('❌ Force recognition start error:', error);
            setIsListening(false);
            
            // Fallback to normal method
            setTimeout(() => {
              console.log('🔄 Falling back to normal start method...');
              startListening();
            }, 1000);
          }
        }
      }, 200);
    } else {
      console.error('❌ No recognition available for force start');
      // Try to reinitialize
      setTimeout(() => {
        if (isMicOn) {
          startListening();
        }
      }, 500);
    }
  };

  const speakText = (text: string, useFemaleVoice: boolean = false) => {
    console.log('🔊 Speaking:', text.substring(0, 50) + '...');
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.volume = 1;
      
      utterance.onstart = () => {
        console.log('� Speech started');
        setIsSpeaking(true);
      };
      
      utterance.onend = () => {
        console.log('� Speech ended - starting to listen');
        setIsSpeaking(false);
        setIsMicOn(true);
        
        setTimeout(() => {
          if (recognition && !isSpeaking) {
            try {
              recognition.start();
              setIsListening(true);
              console.log('✅ Listening restarted after speech');
            } catch (e) {
              console.log('Recognition restart error:', e);
            }
          }
        }, 500);
      };
      
      utterance.onerror = () => {
        console.log('� Speech error - continuing anyway');
        setIsSpeaking(false);
        setIsMicOn(true);
        
        // Show text instead
        alert(`AI: ${text}`);
        
        setTimeout(() => {
          if (recognition && !isSpeaking) {
            try {
              recognition.start();
              setIsListening(true);
              console.log('✅ Listening started after speech error');
            } catch (e) {
              console.log('Recognition start error:', e);
            }
          }
        }, 500);
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert(`AI: ${text}`);
      setIsMicOn(true);
      setTimeout(() => {
        if (recognition) {
          try {
            recognition.start();
            setIsListening(true);
          } catch (e) {
            console.log('Recognition start error:', e);
          }
        }
      }, 500);
    }
  };  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Get initial AI greeting when call starts
  const getInitialGreeting = async () => {
    if (hasGreeted) return;
    
    // LOCK STATE immediately when conversation starts
    lockConversationState();
    
    try {
      const response = await fetch('http://localhost:8000/voice/voice-greeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_position: selectedJobType,
          candidate_name: 'candidate'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentAIResponse(data.greeting);
        setHasGreeted(true);
        
        // Speak the greeting with female voice
        setTimeout(() => {
          speakText(data.greeting, true);
        }, 1000);
      }
    } catch (error) {
      console.error('Error getting greeting:', error);
      const fallbackGreeting = "Hi! I'm Sarah from TechNova Solutions. What's your full name?";
      setCurrentAIResponse(fallbackGreeting);
      setHasGreeted(true);
      setTimeout(() => {
        speakText(fallbackGreeting, true);
      }, 1000);
    }
  };

  // Send message to conversational AI
  const sendToAI = async (userMessage: string) => {
    console.log('sendToAI called with message:', userMessage);
    setIsProcessingVoice(true);
    
    // IMMEDIATELY LOCK STATE to prevent any resets
    lockConversationState();
    
    // Use persistent conversation history that survives state resets
    const currentHistory = persistentConversationRef.current.length > 0 
      ? persistentConversationRef.current 
      : conversationHistory;
    
    console.log('📚 Using conversation history:', {
      persistentLength: persistentConversationRef.current.length,
      stateLength: conversationHistory.length,
      usingPersistent: persistentConversationRef.current.length > 0
    });
    
    try {
      console.log('Sending request to backend...');
      const response = await fetch('http://localhost:8000/voice/voice-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          conversation_history: currentHistory, // Use persistent history
          current_question_index: currentQuestionIndex,
          candidate_name: 'candidate',
          job_position: selectedJobType
        })
      });
      
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('AI response received:', data.response);
        
        // Update BOTH state and persistent conversation history
        const newHistory = [
          ...currentHistory,
          { role: 'user', content: userMessage },
          { role: 'assistant', content: data.response }
        ];
        
        // Update React state
        setConversationHistory(newHistory);
        
        // CRITICAL: Update persistent storage that survives resets
        persistentConversationRef.current = newHistory;
        console.log('📚 Updated persistent conversation history:', {
          length: persistentConversationRef.current.length,
          latest: persistentConversationRef.current.slice(-2)
        });
        
        // Also persist to localStorage as backup
        try {
          localStorage.setItem('voice_interview_history', JSON.stringify(newHistory));
          console.log('💾 Saved conversation to localStorage backup');
        } catch (e) {
          console.log('localStorage save failed:', e);
        }
        
        setCurrentAIResponse(data.response);
        
        // IMPORTANT: Ensure we stay in call mode during conversation
        if (currentStep !== 'call') {
          console.log('🔧 Setting step to call to maintain conversation state');
          setCurrentStep('call');
        }
        setIsCallActive(true);
        setHasGreeted(true); // Mark as greeted to maintain conversation state
        
        // IMMEDIATE: Force conversation state before speech synthesis
        console.log('🔧 IMMEDIATE: Forcing conversation state persistence');
        setTimeout(() => {
          setCurrentStep('call');
          setIsCallActive(true);
          setHasGreeted(true);
        }, 100);
        
        // GLOBAL STATE PROTECTOR: Prevent any resets during conversation
        console.log('🛡️ Starting global state protector...');
        const protectState = setInterval(() => {
          // Check both state and persistent storage for active conversation
          const hasActiveConversation = conversationHistory.length > 0 || persistentConversationRef.current.length > 0;
          
          if (hasActiveConversation) {
            // If we have conversation history, force conversation state
            setCurrentStep('call');
            setIsCallActive(true);
            setHasGreeted(true);
            
            // Restore conversation history if state was reset
            if (conversationHistory.length === 0 && persistentConversationRef.current.length > 0) {
              console.log('🔧 RESTORING conversation history from persistent storage');
              setConversationHistory(persistentConversationRef.current);
            }
          }
        }, 500); // Check every 500ms
        
        // Stop protecting after 30 seconds (conversation should be stable by then)
        setTimeout(() => {
          clearInterval(protectState);
          console.log('🛡️ Global state protector stopped');
        }, 30000);
        
        // Update question progress
        if (data.conversation_context) {
          setQuestionProgress(data.conversation_context);
          
          // Check if all questions are done
          if (data.conversation_context.all_questions_done && resumeFile) {
            setTimeout(() => {
              processApplication(newHistory);
            }, 3000);
          }
        }
        
        // Speak AI response with female voice
        console.log('Starting speech synthesis...');
        setTimeout(() => {
          try {
            speakText(data.response, true);
          } catch (synthError) {
            console.error('Speech synthesis failed:', synthError);
            // Fallback: Just continue listening without speech
            console.log('🔧 Synthesis failed - continuing conversation silently');
            setCurrentStep('call');
            setIsCallActive(true);
            setHasGreeted(true);
            setTimeout(() => {
              forceStartListening();
            }, 1000);
          }
        }, 300);
        
        // SAFETY: Always ensure conversation continues after AI response
        console.log('🛡️ Safety mechanism: Ensuring conversation continues...');
        setTimeout(() => {
          // Double-check that listening is active after AI response
          console.log('🔍 Safety check - Current state:', {
            isListening,
            currentStep,
            isCallActive,
            hasGreeted,
            hasRecognition: !!recognition
          });
          
          if (!isListening && (currentStep === 'call' || hasGreeted || conversationHistory.length > 0)) {
            console.log('🚨 Safety trigger: Conversation should be active but listening stopped');
            setCurrentStep('call');
            setIsCallActive(true);
            setHasGreeted(true);
            
            // Force reinitialize recognition if needed
            if (!recognition) {
              console.log('🔧 Safety: Reinitializing speech recognition...');
              if ('webkitSpeechRecognition' in window) {
                const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
                const newRecognition = new SpeechRecognition();
                newRecognition.continuous = false;
                newRecognition.interimResults = true;
                newRecognition.lang = 'en-US';
                newRecognition.maxAlternatives = 1;
                setRecognition(newRecognition);
              }
            }
            
            forceStartListening();
          }
        }, 3000); // Reduced to 3 seconds for faster recovery
        
      } else {
        console.error('API response not ok:', response.status, response.statusText);
        throw new Error('Failed to get AI response');
      }
    } catch (error) {
      console.error('Error sending to AI:', error);
      // Fallback to friendly response
      const fallbackResponse = "Sorry, I didn't catch that. Could you repeat that for me?";
      setCurrentAIResponse(fallbackResponse);
      speakText(fallbackResponse, true);
    } finally {
      setIsProcessingVoice(false);
    }
  };

  // Process application when all questions are answered
  const processApplication = async (finalHistory: Array<{role: string, content: string}>) => {
    if (!resumeFile) return;
    
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('jobType', selectedJobType);
    formData.append('conversation', JSON.stringify(finalHistory));

    try {
      const response = await fetch('http://localhost:8000/application/submit', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        setFinalResult(result);
        
        const finalMessage = result.passed 
          ? `Great news! Your ATS score is ${result.score}. You've passed! Check your email for next steps.`
          : `Thanks for your time! Your ATS score is ${result.score}. We'll be in touch soon.`;
        
        setCurrentAIResponse(finalMessage);
        speakText(finalMessage, true);
        
        setTimeout(() => {
          setCurrentStep('complete');
        }, 4000);
      }
    } catch (error) {
      console.error('Error processing application:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVoiceAnswer = (answer: string) => {
    handleAnswer(answer);
  };

  const formatCallDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (answer: string) => {
    console.log('handleAnswer called with:', answer);
    
    // Store the answer
    setAnswers(prev => ({
      ...prev,
      [SCREENING_QUESTIONS[currentQuestionIndex].id]: answer
    }));
    
    // Clear transcript after processing
    setTranscript('');
    
    // Send to conversational AI instead of hardcoded responses
    console.log('Sending to AI...');
    sendToAI(answer);
  };

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setResumeFile(file);
    }
  };

  if (currentStep === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Apply to TechNova Solutions
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Start your journey with our AI-powered screening process
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg max-w-2xl mx-auto">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Phone className="h-12 w-12 text-white" />
              </div>
              
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                AI Screening Interview
              </h2>
              
              <p className="text-gray-600 mb-8">
                Our AI screening agent will conduct a brief interview to understand your background, 
                skills, and experience. The process takes about 10-15 minutes.
              </p>

              {/* Job Selection */}
              <div className="mb-8">
                <label className="block text-left text-sm font-medium text-gray-700 mb-3">
                  Select the position you're applying for:
                </label>
                <select
                  value={selectedJobType}
                  onChange={(e) => setSelectedJobType(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {availableJobs.map((job) => (
                    <option key={job.key} value={job.key}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4 text-left bg-gray-50 rounded-lg p-6 mb-8">
                <h3 className="font-semibold text-gray-900">What to expect:</h3>
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Personal information and contact details
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Technical skills and experience questions
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Resume upload and analysis
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    GitHub projects discussion (if applicable)
                  </li>
                </ul>
              </div>

              <Button
                onClick={startCall}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-4 rounded-lg font-medium text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                Start Screening Call
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'call') {
    const currentQuestion = SCREENING_QUESTIONS[currentQuestionIndex];
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex flex-col">
        {/* Call Header */}
        <div className="flex items-center justify-between p-4 bg-black/20 backdrop-blur-sm">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <h2 className="text-white font-semibold">TechNova AI Recruiter</h2>
              <p className="text-green-300 text-sm">Connected • {formatCallDuration(callDuration)}</p>
            </div>
          </div>
          <div className="text-white text-sm">
            Progress: {questionProgress.collected_count} of {questionProgress.total_questions} • {questionProgress.current_category}
          </div>
        </div>

        {/* Main Call Interface */}
        <div className="flex-1 flex">
          {/* Left Side - AI Bot */}
          <div className="flex-1 relative">
            <div className="absolute inset-4 bg-black/30 rounded-3xl backdrop-blur-md border border-white/10 overflow-hidden">
              {/* AI Avatar */}
              <div className="h-full flex flex-col items-center justify-center p-8">
                {/* Robot Avatar */}
                <div className="relative mb-8">
                  <div className="w-48 h-48 bg-gradient-to-br from-blue-400 via-purple-500 to-indigo-600 rounded-full flex items-center justify-center relative overflow-hidden shadow-2xl border-4 border-white/20">
                    {/* AI Face */}
                    <div className="relative">
                      {/* Eyes */}
                      <div className="flex space-x-6 mb-4">
                        <div className={`w-8 h-8 rounded-full transition-all duration-300 ${
                          isSpeaking ? 'bg-green-400 animate-pulse' : 'bg-blue-300'
                        }`}></div>
                        <div className={`w-8 h-8 rounded-full transition-all duration-300 ${
                          isSpeaking ? 'bg-green-400 animate-pulse' : 'bg-blue-300'
                        }`} style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      {/* Mouth */}
                      <div className={`w-12 h-3 bg-white rounded-full mx-auto transition-all duration-300 ${
                        isSpeaking ? 'animate-pulse bg-green-300' : ''
                      }`}></div>
                    </div>
                    
                    {/* Voice Waves */}
                    {isSpeaking && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="absolute w-60 h-60 border-2 border-green-400/30 rounded-full animate-ping"></div>
                        <div className="absolute w-72 h-72 border-2 border-green-400/20 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
                      </div>
                    )}
                  </div>
                  
                  {/* AI Status */}
                  <div className="text-center mt-6">
                    <h3 className="text-2xl font-bold text-white mb-2">TechNova AI Recruiter</h3>
                    <div className="flex items-center justify-center space-x-2">
                      {isSpeaking ? (
                        <>
                          <Volume2 className="w-5 h-5 text-green-400" />
                          <span className="text-green-400">Speaking...</span>
                        </>
                      ) : isListening ? (
                        <>
                          <div className="w-5 h-5 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="text-red-400">Listening continuously...</span>
                        </>
                      ) : isMicOn ? (
                        <>
                          <div className="w-5 h-5 bg-green-400 rounded-full animate-pulse"></div>
                          <span className="text-green-400">Call active</span>
                        </>
                      ) : (
                        <>
                          <div className="w-5 h-5 bg-gray-400 rounded-full"></div>
                          <span className="text-gray-400">Call ended</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Current AI Response */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 max-w-md border border-white/10">
                  <p className="text-white text-lg leading-relaxed">
                    {currentAIResponse || currentQuestion?.question}
                  </p>
                </div>

                {/* Voice Transcript */}
                {transcript && (
                  <div className="mt-4 bg-green-500/20 backdrop-blur-sm rounded-xl p-4 max-w-md border border-green-400/30">
                    <p className="text-green-300 text-sm">You said:</p>
                    <p className="text-white mb-2">{transcript}</p>
                    <Button
                      onClick={() => {
                        if (transcript.trim()) {
                          console.log('Manual submit of transcript:', transcript.trim());
                          handleVoiceAnswer(transcript.trim());
                          setTranscript('');
                        }
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white py-1 px-3 text-sm rounded"
                    >
                      ✓ Submit This
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Side - User & Controls */}
          <div className="w-80 p-4 space-y-4">
            {/* User Video Area with Voice Wave Visualization */}
            <div className="bg-black/30 backdrop-blur-md rounded-3xl border border-white/10 p-6 h-64">
              <div className="h-full flex flex-col items-center justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center border-4 border-white/20 mb-4 relative">
                  <span className="text-white text-2xl font-bold">YOU</span>
                  
                  {/* Voice Detection Ring */}
                  {isVoiceDetected && (
                    <div className="absolute inset-0 border-4 border-green-400 rounded-full animate-pulse"></div>
                  )}
                </div>
                
                {/* Voice Wave Visualization */}
                <div className="flex items-center justify-center space-x-1 h-12 mb-2">
                  {voiceFrequency.map((freq, index) => (
                    <div
                      key={index}
                      className={`w-1.5 bg-gradient-to-t ${
                        isVoiceDetected 
                          ? 'from-green-400 to-green-600 shadow-lg shadow-green-400/50' 
                          : 'from-blue-400 to-blue-600'
                      } rounded-full transition-all duration-150 ease-out`}
                      style={{
                        height: `${freq}px`,
                        transform: isVoiceDetected ? 'scaleY(1.1)' : 'scaleY(0.8)',
                        animationDelay: `${index * 30}ms`
                      }}
                    ></div>
                  ))}
                  {/* Static bars when no voice frequency data */}
                  {voiceFrequency.length === 0 && Array.from({ length: 20 }).map((_, index) => (
                    <div
                      key={index}
                      className="w-1.5 h-3 bg-gray-500 rounded-full opacity-50"
                    ></div>
                  ))}
                </div>
                
                <p className="text-white/80 text-sm text-center">
                  {isProcessingVoice ? "🤖 Processing your response..." :
                   isVoiceDetected ? "🎤 Voice detected! (Click purple button to test)" : 
                   isListening ? "🎤 Listening continuously..." : 
                   isSpeaking ? "🔊 AI Speaking..." : 
                   isMicOn ? "📞 Ready - Speak anytime" : "📴 Mic off"}
                </p>
              </div>
            </div>

            {/* Job Selection */}
            <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-4">
              <label className="block text-white text-sm font-medium mb-2">
                Position Applied For:
              </label>
              <select
                value={selectedJobType}
                onChange={(e) => setSelectedJobType(e.target.value)}
                className="w-full p-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              >
                {availableJobs.map((job) => (
                  <option key={job.key} value={job.key} className="bg-gray-800">
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Resume Upload */}
            <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-4">
              <h3 className="text-white font-semibold mb-3">Upload Resume</h3>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleResumeUpload}
                accept=".pdf,.doc,.docx"
                className="hidden"
              />
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/30 rounded-lg p-4 text-center cursor-pointer hover:border-white/50 transition-colors"
              >
                {resumeFile ? (
                  <div className="text-green-400">
                    <Upload className="h-6 w-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">{resumeFile.name}</p>
                    <p className="text-xs text-green-300">Resume uploaded ✓</p>
                  </div>
                ) : (
                  <div className="text-white/60">
                    <Upload className="h-6 w-6 mx-auto mb-2" />
                    <p className="text-sm">Click to upload</p>
                    <p className="text-xs">PDF, DOC, DOCX</p>
                  </div>
                )}
              </div>
            </div>

            {/* Call Controls */}
            <div className="bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 p-4">
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={toggleMic}
                  className={`${
                    isMicOn 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  } text-white p-4 rounded-full transition-all duration-200 shadow-lg`}
                >
                  {isMicOn ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
                </Button>
                
                <Button
                  onClick={isSpeaking ? stopSpeaking : () => speakText(currentAIResponse || currentQuestion?.question, true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full transition-all duration-200 shadow-lg"
                >
                  {isSpeaking ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                </Button>
                
                <Button
                  onClick={endCall}
                  className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-full transition-all duration-200 shadow-lg"
                >
                  <PhoneOff className="h-6 w-6" />
                </Button>
              </div>
              
              <div className="text-center mt-3">
                <p className="text-white/60 text-xs">
                  Mic: {isMicOn ? 'ON' : 'OFF'} | 
                  Status: {isListening ? 'Listening' : isSpeaking ? 'AI Speaking' : 'Ready'}
                </p>
              </div>
            </div>

            {/* Manual Input (Backup) */}
            <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-4">
              <h4 className="text-white text-sm font-medium mb-2">Manual Input (Backup)</h4>
              <div className="space-y-2">
                {/* Quick Test Button */}
                <Button
                  onClick={() => {
                    console.log('Testing direct API call...');
                    sendToAI('John Smith');
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 text-sm"
                >
                  🧪 Test API with "John Smith"
                </Button>

                {/* Voice Activity Test */}
                <Button
                  onClick={() => {
                    const hasVoice = voiceFrequency.some(freq => freq > 10);
                    const message = hasVoice ? 
                      `Voice detected! Frequencies: ${voiceFrequency.slice(0,5).map(f => f.toFixed(1)).join(', ')}` :
                      `No voice activity. Current: ${voiceFrequency.slice(0,5).map(f => f.toFixed(1)).join(', ')}`;
                    console.log(message);
                    alert(message + `\nVoice detected state: ${isVoiceDetected}`);
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 text-sm"
                >
                  🎤 Check Voice Activity
                </Button>

                {/* Smart Voice Response Button - Shows when voice detected but speech recognition not working */}
                {isVoiceDetected && !isSpeaking && (
                  <Button
                    onClick={() => {
                      const responses = [
                        'Yes, that\'s correct',
                        'No, let me clarify',
                        'Could you repeat the question?',
                        'My name is John Smith',
                        'I prefer remote work',
                        'I have 3 years experience'
                      ];
                      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                      console.log('Using smart voice response:', randomResponse);
                      handleAnswer(randomResponse);
                    }}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 text-sm animate-pulse"
                  >
                    🗣️ Voice Detected - Click for Smart Response
                  </Button>
                )}
                
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  className="w-full p-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 text-sm focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      handleAnswer(e.currentTarget.value.trim());
                      e.currentTarget.value = '';
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    const input = document.querySelector('input[placeholder="Type your answer here..."]') as HTMLInputElement;
                    if (input?.value.trim()) {
                      handleAnswer(input.value.trim());
                      input.value = '';
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 text-sm"
                >
                  Submit Answer
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
            {isProcessing ? (
              <div>
                <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Processing Your Application
                </h2>
                <p className="text-gray-600">
                  Our AI is analyzing your resume and responses...
                </p>
              </div>
            ) : finalResult ? (
              <div>
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                  finalResult.passed ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {finalResult.passed ? (
                    <span className="text-white text-3xl">✓</span>
                  ) : (
                    <span className="text-white text-3xl">✗</span>
                  )}
                </div>
                
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  {finalResult.passed ? 'Congratulations!' : 'Thank You for Applying'}
                </h2>
                
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <p className="text-lg text-gray-700 mb-2">
                    Your ATS Score: <span className="font-bold text-blue-600">{finalResult.score}/100</span>
                  </p>
                </div>
                
                {finalResult.passed ? (
                  <div>
                    <p className="text-lg text-green-700 mb-6">
                      You are selected for an interview meeting! You will receive a calendar alert and Gmail notification for your meeting with M. Ali.
                    </p>
                    <Button
                      onClick={() => window.location.href = '/dashboard'}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg"
                    >
                      Return to Dashboard
                    </Button>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg text-red-700 mb-6">
                      Your score is {finalResult.score}/100. Better luck next time! Keep improving your skills and apply again in the future.
                    </p>
                    <Button
                      onClick={() => window.location.href = '/dashboard'}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg"
                    >
                      Return to Dashboard
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

return null;
}