'use client';

import { useState } from 'react';
import EventTimeline from '@/components/EventTimeline';

export default function EventTimelinePage() {
  const [callId, setCallId] = useState('688aa392-8a35-464b-8195-31ec5ad2cba0');

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Event Timeline</h1>
          <p className="mt-2 text-gray-500">View the detailed event stream for a call</p>
        </div>

        {/* Call ID Input */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
          <div className="space-y-2">
            <label htmlFor="callId" className="block text-sm font-medium text-gray-700">
              Call ID
            </label>
            <div className="flex gap-3">
              <input
                id="callId"
                type="text"
                value={callId}
                onChange={(e) => setCallId(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter call ID..."
              />
              <button
                onClick={() => setCallId('688aa392-8a35-464b-8195-31ec5ad2cba0')}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Use Default
              </button>
            </div>
            <p className="text-xs text-gray-500">Default: 688aa392-8a35-464b-8195-31ec5ad2cba0</p>
          </div>
        </div>

        {/* Event Timeline Component */}
        {callId && <EventTimeline callId={callId} />}

   
      </div>
    </div>
  );
}