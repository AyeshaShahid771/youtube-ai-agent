"use client";

import { useState, useRef, useEffect } from 'react';

interface SpeechRecognitionProps {
  isActive: boolean;
  onSpeechResult: (transcript: string) => void;
  onError: (error: string) => void;
}

export default function SimpleSpeechRecognition({ 
  isActive, 
  onSpeechResult, 
  onError 
}: SpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      
      // SIMPLE configuration that actually works
      recognition.continuous = false; // Single shot is more reliable
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        console.log('🎤 Speech recognition started');
        setIsListening(true);
      };
      
      recognition.onresult = (event: any) => {
        console.log('🎤 SPEECH RESULT RECEIVED!', event);
        
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);
        
        // If we have final results, process them
        if (finalTranscript.trim()) {
          console.log('✅ Final speech result:', finalTranscript);
          onSpeechResult(finalTranscript.trim());
          setTranscript('');
        }
      };
      
      recognition.onend = () => {
        console.log('🎤 Speech recognition ended');
        setIsListening(false);
        
        // Auto-restart if still active
        if (isActive) {
          setTimeout(() => {
            if (isActive && !isListening) {
              startListening();
            }
          }, 500);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('🚨 Speech error:', event.error);
        setIsListening(false);
        onError(event.error);
        
        // Auto-restart for recoverable errors
        if (event.error === 'no-speech' && isActive) {
          setTimeout(() => {
            if (isActive) {
              startListening();
            }
          }, 1000);
        }
      };
      
      recognitionRef.current = recognition;
    } else {
      onError('Speech recognition not supported');
    }
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        console.log('🔄 Starting speech recognition...');
        recognitionRef.current.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setTimeout(() => {
          if (isActive && !isListening) {
            startListening();
          }
        }, 1000);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  // Start/stop based on isActive prop
  useEffect(() => {
    if (isActive && !isListening) {
      startListening();
    } else if (!isActive && isListening) {
      stopListening();
    }
  }, [isActive]);

  return (
    <div className="flex items-center gap-2">
      <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
      <span className="text-sm">
        {isListening ? 'Listening...' : 'Ready'}
      </span>
      {transcript && (
        <span className="text-sm text-blue-600 italic">
          "{transcript}"
        </span>
      )}
    </div>
  );
}
