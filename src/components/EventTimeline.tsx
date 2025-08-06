'use client';

import { useState, useEffect } from 'react';

interface EventData {
  message: string;
  category: string;
  call_id: string;
  level: string;
  timestamp: string;
}

interface EventTimelineProps {
  callId: string;
}

export default function EventTimeline({ callId }: EventTimelineProps) {
  const [events, setEvents] = useState<EventData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedEvents, setExpandedEvents] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (callId) {
      fetchEvents();
    }
  }, [callId]);

  const fetchEvents = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`http://localhost:5000/api/events/${callId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Event API response:', data);

      if (response.ok) {
        // Handle different response formats
        if (data.event_stream_data && Array.isArray(data.event_stream_data)) {
          setEvents(data.event_stream_data);
        } else if (data.status === 'success' && data.event_stream_data) {
          setEvents(data.event_stream_data);
        } else if (Array.isArray(data)) {
          setEvents(data);
        } else {
          console.warn('Unexpected event data format:', data);
          setEvents([]);
        }
      } else {
        throw new Error(data.error || data.message || 'Failed to fetch events');
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleEventExpansion = (index: number) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedEvents(newExpanded);
  };

  const calculateDuration = (index: number): number | null => {
    if (index === 0 || index >= events.length) return null;
    const current = new Date(events[index].timestamp).getTime();
    const previous = new Date(events[index - 1].timestamp).getTime();
    return (current - previous) / 1000;
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'queue':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'call':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
        );
      case 'latency':
      case 'performance':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getTimelineColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      queue: 'bg-blue-500 border-blue-500',
      call: 'bg-green-500 border-green-500',
      latency: 'bg-yellow-500 border-yellow-500',
      performance: 'bg-purple-500 border-purple-500',
    };
    return colors[category] || 'bg-gray-400 border-gray-400';
  };

  const getEventStyle = (category: string) => {
    const styles: { [key: string]: string } = {
      queue: 'bg-blue-50 text-blue-900 border-blue-200',
      call: 'bg-green-50 text-green-900 border-green-200',
      latency: 'bg-yellow-50 text-yellow-900 border-yellow-200',
      performance: 'bg-purple-50 text-purple-900 border-purple-200',
    };
    return styles[category] || 'bg-gray-50 text-gray-900 border-gray-200';
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatMessage = (message: string) => {
    if (message.startsWith('Agent speech:')) {
      return {
        icon: '🤖',
        label: 'Agent',
        text: message.replace('Agent speech: ', ''),
        type: 'agent'
      };
    } else if (message.startsWith('Handling user speech:')) {
      return {
        icon: '👤',
        label: 'User',
        text: message.replace('Handling user speech: ', ''),
        type: 'user'
      };
    } else if (message.includes('LLM:')) {
      return {
        icon: '⚡',
        label: 'LLM Processing',
        text: message.replace('LLM: ', ''),
        type: 'metric'
      };
    } else if (message.includes('TTS:')) {
      return {
        icon: '🔊',
        label: 'Text-to-Speech',
        text: message.replace('TTS: ', ''),
        type: 'metric'
      };
    } else if (message.includes('Variable Extraction Latency:')) {
      return {
        icon: '📊',
        label: 'Variable Extraction',
        text: message.replace('Variable Extraction Latency: ', ''),
        type: 'metric'
      };
    } else {
      return {
        icon: '📌',
        label: 'System',
        text: message,
        type: 'system'
      };
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-gray-900"></div>
          <p className="text-sm text-gray-500">Loading timeline...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 p-2 bg-amber-100 rounded-lg">
            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="font-medium text-amber-900">Timeline unavailable</p>
            <p className="text-sm text-amber-700 mt-1">Unable to load events for this call</p>
          </div>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="mt-3 text-gray-500">No events recorded</p>
        </div>
      </div>
    );
  }

  const totalDuration = events.length > 0 
    ? ((new Date(events[events.length - 1].timestamp).getTime() - new Date(events[0].timestamp).getTime()) / 1000).toFixed(1)
    : 0;

  const stats = events.reduce((acc, event) => {
    acc[event.category] = (acc[event.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="relative">
      {events.map((event, index) => {
        const duration = calculateDuration(index);
        const messageData = formatMessage(event.message);
        const isImportant = messageData.type === 'agent' || messageData.type === 'user';
        const isMetric = messageData.type === 'metric';
        
        return (
          <div key={index} className="relative flex">
            <div className="absolute left-8 top-14 bottom-0 w-0.5 bg-gradient-to-b from-gray-200 to-gray-100" style={{ display: index === events.length - 1 ? 'none' : 'block' }} />
            
            <div className="flex-shrink-0 w-16 pt-4">
              <div className={`w-5 h-5 rounded-full border-4 border-white shadow-md ${getTimelineColor(event.category)}`} />
            </div>

            <div className={`flex-1 pb-6 ${isImportant ? 'scale-[1.01]' : ''}`}>
              <div className={`rounded-xl border-2 overflow-hidden transition-all hover:shadow-lg ${getEventStyle(event.category)}`}>
                <div className="bg-white bg-opacity-60 px-5 py-3 border-b">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg ${
                        event.category === 'queue' ? 'bg-blue-100' : 
                        event.category === 'call' ? 'bg-green-100' : 
                        event.category === 'latency' || event.category === 'performance' ? 'bg-yellow-100' : 
                        'bg-gray-100'
                      }`}>
                        <div className={
                          event.category === 'queue' ? 'text-blue-600' : 
                          event.category === 'call' ? 'text-green-600' : 
                          event.category === 'latency' || event.category === 'performance' ? 'text-yellow-600' : 
                          'text-gray-600'
                        }>
                          {getCategoryIcon(event.category)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-bold uppercase tracking-wide">
                            {event.category}
                          </span>
                          {event.level !== 'info' && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              event.level === 'performance' ? 'bg-purple-100 text-purple-700' :
                              event.level === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                              event.level === 'error' ? 'bg-red-100 text-red-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {event.level}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-3 mt-1">
                          <div className="flex items-center space-x-1 text-xs text-gray-600">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{formatTimestamp(event.timestamp)}</span>
                          </div>
                          {duration && (
                            <div className="flex items-center space-x-1 text-xs">
                              <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                              </svg>
                              <span className="font-semibold text-blue-600">+{duration.toFixed(2)}s</span>
                            </div>
                          )}
                          <div className="text-xs text-gray-500">
                            ID: {event.call_id.substring(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">{messageData.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`text-xs font-semibold px-2 py-1 rounded ${
                          messageData.type === 'agent' ? 'bg-blue-100 text-blue-700' :
                          messageData.type === 'user' ? 'bg-green-100 text-green-700' :
                          messageData.type === 'metric' ? 'bg-purple-100 text-purple-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {messageData.label}
                        </span>
                      </div>
                      <p className={`leading-relaxed whitespace-pre-wrap ${
                        isImportant ? 'text-base font-medium' : 
                        isMetric ? 'text-sm font-mono bg-gray-50 p-2 rounded' :
                        'text-sm text-gray-700'
                      }`}>
                        {messageData.text}
                      </p>
                    </div>
                  </div>
                </div>

                {(isImportant || isMetric) && (
                  <div className="px-5 pb-4">
                    <div className="bg-gray-50 rounded-lg p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Event Type:</span>
                        <span className="font-medium">{messageData.type}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Timestamp:</span>
                        <span className="font-mono">{event.timestamp}</span>
                      </div>
                      {index > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">Time since last event:</span>
                          <span className="font-medium text-blue-600">{duration?.toFixed(3)}s</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}