import { useState, useEffect } from 'react';
import { Button } from '@/ui/button';
import { Phone, PhoneOff } from 'lucide-react';

interface TwilioVoiceProps {
  onCallStatusChange: (status: 'idle' | 'calling' | 'connected' | 'ended') => void;
  phoneNumber: string;
}

export function TwilioVoiceComponent({ onCallStatusChange, phoneNumber }: TwilioVoiceProps) {
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [callSid, setCallSid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initiateCall = async () => {
    try {
      setCallStatus('calling');
      onCallStatusChange('calling');
      setError(null);

      const response = await fetch('http://localhost:8000/voice/twilio/initiate-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_number: phoneNumber
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCallSid(data.call_sid);
        setCallStatus('connected');
        onCallStatusChange('connected');
        console.log('Call initiated successfully:', data.call_sid);
      } else {
        throw new Error('Failed to initiate call');
      }
    } catch (error) {
      console.error('Error initiating call:', error);
      setError('Failed to start call. Please check your phone number and try again.');
      setCallStatus('idle');
      onCallStatusChange('idle');
    }
  };

  const endCall = async () => {
    if (!callSid) return;

    try {
      const response = await fetch('http://localhost:8000/voice/twilio/end-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          call_sid: callSid
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCallStatus('ended');
        onCallStatusChange('ended');
        setCallSid(null);
        console.log('Call ended successfully');
      }
    } catch (err) {
      console.error('Error ending call:', err);
      setError('Failed to end call');
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Twilio Voice Interview</h3>
        
        <div className="space-y-4">
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              callStatus === 'connected' ? 'bg-green-500' :
              callStatus === 'calling' ? 'bg-yellow-500' :
              'bg-gray-400'
            }`}>
              <Phone className="h-8 w-8 text-white" />
            </div>
            
            <p className="text-sm text-gray-600 mb-2">Phone: {phoneNumber}</p>
            <p className="text-lg font-medium text-gray-900">
              {callStatus === 'idle' && 'Ready to start voice interview'}
              {callStatus === 'calling' && 'Calling your phone...'}
              {callStatus === 'connected' && 'Interview in progress'}
              {callStatus === 'ended' && 'Interview completed'}
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            {callStatus === 'idle' && (
              <Button
                onClick={initiateCall}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg"
              >
                <Phone className="h-5 w-5 mr-2" />
                Start Voice Interview
              </Button>
            )}

            {callStatus === 'calling' && (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-500"></div>
                <span className="text-green-600">Calling...</span>
              </div>
            )}

            {callStatus === 'connected' && (
              <Button
                onClick={endCall}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg"
              >
                <PhoneOff className="h-5 w-5 mr-2" />
                End Interview
              </Button>
            )}
          </div>
        </div>
      </div>

      {callStatus === 'connected' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <Phone className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Interview Instructions
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Answer the AI's questions clearly</li>
                  <li>Press # after each response to continue</li>
                  <li>Speak naturally and take your time</li>
                  <li>The AI will guide you through all questions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
