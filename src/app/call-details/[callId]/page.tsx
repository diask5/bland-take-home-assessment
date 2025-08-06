'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import RubricViewer from '@/components/RubricViewer';

interface EventData {
  message: string;
  category: string;
  call_id: string;
  level: string;
  timestamp: string;
}

export default function CallDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const callId = params.callId as string;
  
  const [multiCriteriaAnalysis, setMultiCriteriaAnalysis] = useState<any>(null);
  const [events, setEvents] = useState<EventData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [callDetails, setCallDetails] = useState<any>(null);

  useEffect(() => {
    if (callId) {
      fetchMultiCriteriaAnalysis();
      fetchEvents();
    }
  }, [callId]);

  const fetchMultiCriteriaAnalysis = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/analyze/multi-criteria/${callId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Multi-criteria API response:', data);

        if (data.analysis) {
          // The criteria_scores is an object, not an array
          // Convert it to an array format for display
          const criteriaArray = Object.entries(data.analysis.criteria_scores || {}).map(([name, details]: [string, any]) => ({
            name: details.criteria || name,
            score: details.grade || 0,
            max_score: 4, // Grade is on a 1-4 scale
            explanation: details.reasoning || '',
            examples: details.examples || []
          }));
          
          setMultiCriteriaAnalysis({
            ...data.analysis,
            criteria_scores: criteriaArray
          });
          
          setCallDetails(data.call_details);
        }
      } else {
        throw new Error('Failed to fetch analysis');
      }
    } catch (err) {
      console.error('Failed to fetch multi-criteria analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to load analysis');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${callId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.event_stream_data) {
          setEvents(data.event_stream_data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    }
  };

  const calculateDuration = (index: number): number | null => {
    if (index === 0 || index >= events.length) return null;
    const current = new Date(events[index].timestamp).getTime();
    const previous = new Date(events[index - 1].timestamp).getTime();
    return (current - previous) / 1000;
  };

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      queue: 'bg-blue-500',
      call: 'bg-green-500',
      latency: 'bg-yellow-500',
      performance: 'bg-purple-500',
    };
    return colors[category] || 'bg-gray-500';
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white shadow-lg rounded-lg p-12">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading call analysis...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white shadow-lg rounded-lg p-6">
            <div className="text-center">
              <p className="text-red-600 font-semibold">Error loading analysis</p>
              <p className="text-gray-600 mt-2">{error}</p>
              <button
                onClick={() => router.back()}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Call Info */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Call Details</h1>
              <p className="text-sm text-gray-500 mt-1">Call ID: {callId}</p>
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Back to List
            </button>
          </div>
          
          {callDetails && (
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div>
                <p className="text-sm text-gray-500">Duration</p>
                <p className="text-lg font-semibold">{callDetails.duration || '-'} seconds</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-lg font-semibold">{callDetails.status || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Price</p>
                <p className="text-lg font-semibold">${callDetails.price || '0'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Multi-Criteria Analysis using RubricViewer */}
        {multiCriteriaAnalysis && (
          <RubricViewer analysis={multiCriteriaAnalysis} title="Call Quality Assessment" />
        )}

        {/* Event Timeline */}
        {events.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Call Event Timeline</h2>
            <div className="overflow-x-auto">
              <div className="min-w-full">
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {events.map((event, index) => {
                    const duration = calculateDuration(index);
                    return (
                      <div key={index} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded">
                        <div className="flex-shrink-0 w-32 text-xs text-gray-500">
                          {formatTimestamp(event.timestamp)}
                          {duration && (
                            <div className="text-blue-600 font-semibold mt-1">
                              +{duration.toFixed(2)}s
                            </div>
                          )}
                        </div>
                        <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-1.5 ${getCategoryColor(event.category)}`} />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs px-2 py-0.5 rounded ${getCategoryColor(event.category)} text-white`}>
                              {event.category}
                            </span>
                            <span className="text-xs text-gray-500">
                              {event.level}
                            </span>
                          </div>
                          <p className="text-sm text-gray-800 mt-1">{event.message}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {events.length > 0 && (
                  <div className="mt-4 pt-4 border-t text-sm text-gray-600">
                    Total Duration: {(() => {
                      const start = new Date(events[0].timestamp).getTime();
                      const end = new Date(events[events.length - 1].timestamp).getTime();
                      return ((end - start) / 1000).toFixed(2);
                    })()} seconds
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}