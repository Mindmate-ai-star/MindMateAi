import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import axios from 'axios';

interface JournalEntry {
  Id: number;
  CreatedAt: string;
  Content: string;
  EmotionScore: number;
  StressScore: number;
  MentalWellnessScore: number;
  AIRecommendations: string;
}

const Journal = () => {
  const [entry, setEntry] = useState('');
  const [savedEntries, setSavedEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/journal/history', { headers: { 'user-id': '1' } });
      setSavedEntries(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!entry) return;
    setIsLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/journal/entry', { content: entry }, { headers: { 'user-id': '1' } });
      setSavedEntries([res.data, ...savedEntries]);
      setEntry('');
      setSelectedEntry(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-3xl font-bold">Daily Journal</h1>
        <div className="bg-white dark:bg-slate-900 rounded-xl border shadow-sm p-4 h-64 flex flex-col">
          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="Write your thoughts here. Our AI will analyze them to provide personalized wellness insights..."
            className="w-full flex-1 resize-none bg-transparent outline-none p-4"
          />
          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            <button 
              onClick={handleSave} 
              disabled={isLoading || !entry}
              className="bg-indigo-600 disabled:opacity-50 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
            >
              {isLoading ? 'Analyzing...' : 'Save Entry & Analyze'}
            </button>
          </div>
        </div>

        {selectedEntry && (
          <Card className="mt-8 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 border-indigo-100 dark:border-slate-700">
            <CardHeader>
              <CardTitle>AI Insights for {new Date(selectedEntry.CreatedAt).toLocaleDateString()}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                  <div className="text-3xl font-bold text-indigo-600">{selectedEntry.EmotionScore}/10</div>
                  <div className="text-sm text-slate-500 uppercase tracking-wider mt-1">Emotion</div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                  <div className="text-3xl font-bold text-red-500">{selectedEntry.StressScore}/10</div>
                  <div className="text-sm text-slate-500 uppercase tracking-wider mt-1">Stress</div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                  <div className="text-3xl font-bold text-green-500">{selectedEntry.MentalWellnessScore}/10</div>
                  <div className="text-sm text-slate-500 uppercase tracking-wider mt-1">Wellness</div>
                </div>
              </div>
              <div className="bg-indigo-100 dark:bg-indigo-900/30 p-4 rounded-xl">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2">Recommendations</h4>
                <p className="text-indigo-800 dark:text-indigo-400">{selectedEntry.AIRecommendations}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      <div className="space-y-4">
        <h2 className="text-xl font-bold pt-2">Past Entries</h2>
        <div className="max-h-[calc(100vh-200px)] overflow-y-auto space-y-4 pr-2">
          {savedEntries.map(e => (
            <Card 
              key={e.Id} 
              onClick={() => setSelectedEntry(e)}
              className={`cursor-pointer transition ${selectedEntry?.Id === e.Id ? 'border-indigo-500 ring-1 ring-indigo-500' : 'hover:border-indigo-300'}`}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">{new Date(e.CreatedAt).toLocaleDateString()}</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 px-2 py-1 rounded-full">Score: {e.MentalWellnessScore}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{e.Content}</p>
              </CardContent>
            </Card>
          ))}
          {savedEntries.length === 0 && (
             <p className="text-slate-500 italic">No entries yet. Start writing to see AI insights.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Journal;
