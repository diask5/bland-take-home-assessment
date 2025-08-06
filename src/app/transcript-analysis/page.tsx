'use client';

import { useState } from 'react';
import RubricViewer from '@/components/RubricViewer';

interface CriteriaScore {
  name: string;
  score: number;
  max_score: number;
  explanation: string;
  examples?: string[];
}

interface MultiCriteriaAnalysis {
  overall_score: number;
  transcript_word_count: number;
  grade_label: string;
  criteria_scores: CriteriaScore[];
}

interface CustomCriteria {
  id?: string;
  name: string;
  prompt: string;
  rubric: {
    '1': string;
    '2': string;
    '3': string;
    '4': string;
  };
  weight: number;
}

export default function TranscriptAnalysisPage() {
  const [callId, setCallId] = useState('688aa392-8a35-464b-8195-31ec5ad2cba0');
  const [criteriaName, setCriteriaName] = useState('');
  const [criteriaPrompt, setCriteriaPrompt] = useState('');
  const [criteriaWeight, setCriteriaWeight] = useState(1);
  const [customCriteriaList, setCustomCriteriaList] = useState<CustomCriteria[]>([]);
  const [useDefaults, setUseDefaults] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [multiCriteriaAnalysis, setMultiCriteriaAnalysis] = useState<MultiCriteriaAnalysis | null>(null);
  const [error, setError] = useState('');

  const addCriteria = () => {
    if (criteriaName.trim() && criteriaPrompt.trim()) {
      const newCriteria: CustomCriteria = {
        id: Date.now().toString(),
        name: criteriaName,
        prompt: criteriaPrompt,
        rubric: {
          '1': 'Poor - Does not meet the criteria at all',
          '2': 'Below Average - Partially meets the criteria with significant gaps',
          '3': 'Good - Meets the criteria with minor areas for improvement',
          '4': 'Excellent - Fully meets or exceeds the criteria'
        },
        weight: criteriaWeight
      };
      
      setCustomCriteriaList([...customCriteriaList, newCriteria]);
      // Reset form
      setCriteriaName('');
      setCriteriaPrompt('');
      setCriteriaWeight(1);
    }
  };

  const removeCriteria = (id: string) => {
    setCustomCriteriaList(customCriteriaList.filter(c => c.id !== id));
  };

  const fetchMultiCriteriaAnalysis = async () => {
    setIsLoading(true);
    setError('');
    try {
      const requestBody = {
        criteria: customCriteriaList.map(({ id, ...criteria }) => criteria), // Remove id before sending
        use_defaults: useDefaults
      };

      const response = await fetch(`http://localhost:5000/api/analyze/multi-criteria/${callId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Multi-criteria API response:', data);

        if (data.analysis) {

          const criteriaArray = Object.entries(data.analysis.criteria_scores || {}).map(([name, details]: [string, any]) => ({
            name: details.criteria || name,
            score: details.grade || 0,
            max_score: 4, 
            explanation: details.reasoning || '',
            examples: details.examples || []
          }));
          
          setMultiCriteriaAnalysis({
            ...data.analysis,
            criteria_scores: criteriaArray
          });
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch analysis');
      }
    } catch (err) {
      console.error('Failed to fetch multi-criteria analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze call');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callId.trim()) {
      setError('Please enter a Call ID');
      return;
    }
    if (!useDefaults && customCriteriaList.length === 0) {
      setError('Please add at least one custom criteria or enable default criteria');
      return;
    }
    setMultiCriteriaAnalysis(null);
    await fetchMultiCriteriaAnalysis();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Call Transcript Analysis</h1>
          <p className="mt-2 text-gray-600">Analyze call quality with custom or default criteria</p>
        </div>

        {/* Submission Form */}
        <div className="bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Analysis Configuration</h2>
            <p className="text-sm text-gray-600 mt-1">Configure your analysis parameters below</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Call ID Section */}
            <div className="space-y-2">
              <label htmlFor="callId" className="block text-sm font-semibold text-gray-900">
                Call ID
              </label>
              <input
                id="callId"
                type="text"
                value={callId}
                onChange={(e) => setCallId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter call ID..."
                required
              />
              <p className="text-xs text-gray-500">Default: 688aa392-8a35-464b-8195-31ec5ad2cba0</p>
            </div>
            
            {/* Evaluation Criteria Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Evaluation Criteria</h3>
                <div className="flex items-center space-x-2">
                  {customCriteriaList.length > 0 && (
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                      {customCriteriaList.length} custom added
                    </span>
                  )}
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                    {useDefaults ? 'Defaults enabled' : 'Custom only'}
                  </span>
                </div>
              </div>
              
              {/* Default Criteria Toggle */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useDefaults}
                    onChange={(e) => setUseDefaults(e.target.checked)}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-all"
                  />
                  <div className="ml-3">
                    <span className="text-sm font-medium text-gray-900">
                      Include Default Criteria
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Communication Quality, Problem Resolution, Customer Satisfaction, etc.
                    </p>
                  </div>
                </label>
              </div>

              {/* Added Criteria List */}
              {customCriteriaList.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Added Custom Criteria</h4>
                  <div className="space-y-2">
                    {customCriteriaList.map((criteria) => (
                      <div key={criteria.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{criteria.name}</p>
                          <p className="text-xs text-gray-600 mt-1">{criteria.prompt}</p>
                          <p className="text-xs text-gray-500 mt-1">Weight: {criteria.weight}x</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCriteria(criteria.id!)}
                          className="ml-4 p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Custom Criteria Form */}
              <div className="space-y-5 bg-blue-50/30 rounded-xl p-6 border border-blue-100">
                <div className="flex items-center space-x-2 mb-4">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <h4 className="font-medium text-gray-900">Add Custom Criteria</h4>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="criteriaName" className="block text-sm font-medium text-gray-700">
                    Criteria Name
                  </label>
                  <input
                    id="criteriaName"
                    type="text"
                    value={criteriaName}
                    onChange={(e) => setCriteriaName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="e.g., Empathy, Technical Knowledge, Sales Skills..."
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="criteriaPrompt" className="block text-sm font-medium text-gray-700">
                    Evaluation Prompt
                  </label>
                  <textarea
                    id="criteriaPrompt"
                    value={criteriaPrompt}
                    onChange={(e) => setCriteriaPrompt(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                    rows={4}
                    placeholder="Describe what should be evaluated for this criteria..."
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="criteriaWeight" className="block text-sm font-medium text-gray-700">
                    Criteria Weight
                  </label>
                  <select
                    id="criteriaWeight"
                    value={criteriaWeight}
                    onChange={(e) => setCriteriaWeight(parseFloat(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="1">1 - Standard Weight</option>
                    <option value="1.5">1.5 - Slightly Important</option>
                    <option value="2">2 - Moderately Important</option>
                    <option value="2.5">2.5 - Important</option>
                    <option value="3">3 - Very Important</option>
                    <option value="3.5">3.5 - Critical</option>
                    <option value="4">4 - Most Critical</option>
                  </select>
                  <p className="text-xs text-gray-500">
                    Higher weight increases impact on the overall score
                  </p>
                </div>
                
                {/* Add Criteria Button */}
                <button
                  type="button"
                  onClick={addCriteria}
                  disabled={!criteriaName.trim() || !criteriaPrompt.trim()}
                  className="w-full bg-white border-2 border-blue-600 text-blue-600 py-2.5 px-4 rounded-lg font-medium hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <span className="flex items-center justify-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Criteria to List
                  </span>
                </button>
                
                {criteriaName && criteriaPrompt && (
                  <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
                    <div className="flex items-start space-x-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm space-y-1">
                        <p className="font-medium text-gray-900">Preview - Click "Add Criteria" to include</p>
                        <p className="text-gray-600">
                          <span className="font-medium">Name:</span> {criteriaName}
                        </p>
                        <p className="text-gray-600">
                          <span className="font-medium">Evaluation:</span> {criteriaPrompt}
                        </p>
                        <p className="text-gray-600">
                          <span className="font-medium">Weight:</span> {criteriaWeight}x impact
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !callId.trim() || (!useDefaults && customCriteriaList.length === 0)}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing Call...
                </span>
              ) : (
                `Analyze Call${customCriteriaList.length > 0 ? ` with ${customCriteriaList.length} Custom Criteria` : ''}`
              )}
            </button>
          </form>

          {/* Error Message */}
          {error && (
            <div className="mx-8 mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Analyzing Call Transcript</h2>
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-16 w-16 border-b-3 border-blue-600 border-t-3 border-t-blue-200"></div>
              <p className="mt-6 text-gray-600">
                Processing with {useDefaults ? `default${customCriteriaList.length > 0 ? ' and ' : ' criteria'}` : ''}{customCriteriaList.length > 0 ? `${customCriteriaList.length} custom criteria` : ''}...
              </p>
              <div className="mt-4 flex space-x-1">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {!isLoading && multiCriteriaAnalysis && (
          <div className="animate-fadeIn">
            <RubricViewer analysis={multiCriteriaAnalysis} title="Call Quality Assessment" />
          </div>
        )}
      </div>
    </div>
  );
}