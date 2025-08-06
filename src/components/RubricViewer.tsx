'use client';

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

interface RubricViewerProps {
  analysis: MultiCriteriaAnalysis;
  title?: string;
}

export default function RubricViewer({ analysis, title = "Call QA" }: RubricViewerProps) {
  const getScoreColor = (score: number, maxScore: number): string => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 75) return 'text-green-600';
    if (percentage >= 50) return 'text-yellow-600';
    if (percentage >= 25) return 'text-orange-600';
    return 'text-red-600';
  };

  const getGradeColor = (grade: string): string => {
    switch (grade) {
      case 'Excellent': return 'bg-green-100 text-green-800';
      case 'Good': return 'bg-blue-100 text-blue-800';
      case 'Below Average': return 'bg-yellow-100 text-yellow-800';
      case 'Poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Convert 1-4 scale to 0-100 percentage
  const percentageScore = Math.round((analysis.overall_score / 4) * 100);

  return (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
      
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-700">Overall Score</h3>
            <p className="text-sm text-gray-500">Based on {analysis.criteria_scores?.length || 0} criteria</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold text-blue-600">
              {percentageScore}
            </div>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${getGradeColor(analysis.grade_label)}`}>
              {analysis.grade_label}
            </span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${percentageScore}%` }}
          />
        </div>
        
        {analysis.transcript_word_count && (
          <p className="text-sm text-gray-500 mt-2">
            Transcript word count: {analysis.transcript_word_count}
          </p>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Individual Criteria Scores</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis.criteria_scores && Array.isArray(analysis.criteria_scores) && analysis.criteria_scores.map((criteria, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium text-gray-900">{criteria.name}</h4>
                <span className={`text-lg font-bold ${getScoreColor(criteria.score, criteria.max_score)}`}>
                  {criteria.score}/{criteria.max_score}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${
                    criteria.score >= 3 ? 'bg-green-500' : 
                    criteria.score >= 2 ? 'bg-yellow-500' : 
                    'bg-red-500'
                  }`}
                  style={{ width: `${(criteria.score / criteria.max_score) * 100}%` }}
                />
              </div>
              
              <p className="text-sm text-gray-600 mb-2">{criteria.explanation}</p>
              
              {criteria.examples && criteria.examples.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Examples:</p>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {criteria.examples.map((example, idx) => (
                      <li key={idx} className="pl-3 relative">
                        <span className="absolute left-0">•</span>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}