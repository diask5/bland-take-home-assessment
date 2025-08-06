'use client';

import { useState, useEffect } from 'react';
import RubricViewer from '@/components/RubricViewer';
import EventTimeline from '@/components/EventTimeline';

interface CallAnalysis {
  transcript_length: number;
  overall_score: number;
  total_weight: number;
  criteria_scores: any;
}

interface CallData {
  call_id: string;
  created_at: string;
  call_length: string;
  status: string;
  price: string;
  analysis?: CallAnalysis;
  analyzed_at?: string;
}

interface ApiResponse {
  success: boolean;
  total_calls: number;
  returned_calls: number;
  summary: {
    average_overall_score: number;
    grade_distribution: {
      Poor: number;
      'Below Average': number;
      Good: number;
      Excellent: number;
    };
  };
  calls: CallData[];
}

export default function CallsListPage() {
  const [calls, setCalls] = useState<CallData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<ApiResponse['summary'] | null>(null);
  const [selectedCall, setSelectedCall] = useState<CallData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(
        `http://localhost:5000/api/analyzed-calls?sort_by=overall_score&order=desc`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data: ApiResponse = await response.json();
      
      if (data.success) {
        setCalls(data.calls);
        setSummary(data.summary);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load calls');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 3.5) return 'text-green-600';
    if (score >= 2.5) return 'text-blue-600';
    if (score >= 1.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradeLabel = (score: number): string => {
    if (score >= 3.5) return 'Excellent';
    if (score >= 2.5) return 'Good';
    if (score >= 1.5) return 'Below Average';
    return 'Poor';
  };

  const getGradeBadgeColor = (grade: string): string => {
    switch (grade) {
      case 'Excellent': return 'bg-green-100 text-green-800';
      case 'Good': return 'bg-blue-100 text-blue-800';
      case 'Below Average': return 'bg-yellow-100 text-yellow-800';
      case 'Poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString || dateString === '-') return '-';
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  const handleViewDetails = (call: CallData) => {
    // Transform the analysis data to match RubricViewer format
    if (call.analysis && call.analysis.criteria_scores) {
      const criteriaArray = Object.entries(call.analysis.criteria_scores).map(([name, details]: [string, any]) => ({
        name: details.criteria || name,
        score: details.grade || 0,
        max_score: 4,
        explanation: details.reasoning || '',
        examples: details.examples || []
      }));

      const transformedAnalysis = {
        overall_score: call.analysis.overall_score,
        transcript_word_count: call.analysis.transcript_length,
        grade_label: getGradeLabel(call.analysis.overall_score),
        criteria_scores: criteriaArray
      };

      setSelectedCall({
        ...call,
        analysis: transformedAnalysis as any
      });
      setIsDrawerOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Call Analytics</h1>
          <p className="mt-2 text-gray-500">Performance overview of analyzed calls</p>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {Math.round((summary.average_overall_score / 4) * 100)}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Calls</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{calls.length}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Excellent</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{summary.grade_distribution.Excellent}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Needs Work</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {summary.grade_distribution.Poor + summary.grade_distribution['Below Average']}
              </p>
            </div>
          </div>
        )}

        {/* Calls Table */}
        {isLoading ? (
          <div className="bg-white rounded-xl border border-gray-100 p-16">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-900"></div>
              <p className="mt-4 text-sm text-gray-500">Loading analytics...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 rounded-xl border border-red-100 p-8">
            <div className="text-center">
              <p className="text-red-900 font-medium">Failed to load calls</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        ) : calls.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-16">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-900 font-medium mt-4">No calls analyzed yet</p>
              <p className="text-gray-500 text-sm mt-1">Analyze some calls to see them here</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Call ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {calls.map((call) => {
                    const score = call.analysis?.overall_score || 0;
                    const percentageScore = Math.round((score / 4) * 100);
                    const grade = getGradeLabel(score);
                    
                    return (
                      <tr key={call.call_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {call.call_id.substring(0, 8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {call.status}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-lg font-bold ${getScoreColor(score)}`}>
                            {percentageScore}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getGradeBadgeColor(grade)}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            onClick={() => handleViewDetails(call)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Drawer for Call Details */}
      {isDrawerOpen && selectedCall && (
        <div className="fixed right-0 top-0 h-full w-full md:w-3/4 lg:w-2/3 bg-gradient-to-b from-gray-50 to-white shadow-2xl z-50 overflow-y-auto transition-transform">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Call Analysis Details</h2>
                  <p className="text-sm text-gray-500 mt-1">Call ID: {selectedCall.call_id}</p>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Call Info */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="font-semibold">{formatDate(selectedCall.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-semibold">{selectedCall.call_length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-semibold">{selectedCall.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-semibold">{selectedCall.price}</p>
                  </div>
                </div>
                {selectedCall.analyzed_at && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-500">Analyzed At</p>
                    <p className="font-semibold">{formatDate(selectedCall.analyzed_at)}</p>
                  </div>
                )}
              </div>

              {/* Rubric Viewer */}
              {selectedCall.analysis && (
                <div className="mb-6">
                  <RubricViewer 
                    analysis={selectedCall.analysis as any} 
                    title="Quality Assessment Rubric" 
                  />
                </div>
              )}

              {/* Event Timeline */}
              <EventTimeline callId={selectedCall.call_id} />
            </div>
          </div>
      )}
    </div>
  );
}