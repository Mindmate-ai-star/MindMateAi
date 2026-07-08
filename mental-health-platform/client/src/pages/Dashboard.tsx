import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { SplineScene } from '../components/ui/SplineScene';
import axios from 'axios';

interface MoodEntry {
  Id: number;
  CreatedAt: string;
  MoodScore: number;
  StressLevel: number;
  AnxietyLevel: number;
  Notes: string;
}

const Dashboard = () => {
  const [moodData, setMoodData] = useState<MoodEntry[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [stats, setStats] = useState({ happiness: 0, anxiety: 0, stress: 0 });

  useEffect(() => {
    fetchMoodHistory();
  }, []);

  const fetchMoodHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/mood/history', { headers: { 'user-id': '1' } });
      const data: MoodEntry[] = res.data;
      setMoodData(data);
      
      // Process for charts
      if (data.length > 0) {
        let hap = 0, anx = 0, str = 0;
        const chartDataMap: Record<string, any> = {};
        
        data.forEach(entry => {
          hap += entry.MoodScore;
          anx += entry.AnxietyLevel;
          str += entry.StressLevel;
          
          const dateStr = new Date(entry.CreatedAt).toLocaleDateString(undefined, { weekday: 'short' });
          if (!chartDataMap[dateStr]) {
            chartDataMap[dateStr] = { name: dateStr, happiness: 0, anxiety: 0, stress: 0, count: 0 };
          }
          chartDataMap[dateStr].happiness += entry.MoodScore;
          chartDataMap[dateStr].anxiety += entry.AnxietyLevel;
          chartDataMap[dateStr].stress += entry.StressLevel;
          chartDataMap[dateStr].count += 1;
        });

        setStats({
          happiness: parseFloat((hap / data.length).toFixed(1)),
          anxiety: parseFloat((anx / data.length).toFixed(1)),
          stress: parseFloat((str / data.length).toFixed(1))
        });

        const cData = Object.values(chartDataMap).map(item => ({
          name: item.name,
          happiness: item.happiness / item.count,
          anxiety: item.anxiety / item.count,
          stress: item.stress / item.count
        })).reverse(); // Reverse to show oldest to newest (assuming query returns DESC)

        setWeeklyData(cData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addMockEntry = async () => {
    try {
      await axios.post('http://localhost:5000/api/mood/entry', {
        moodScore: Math.floor(Math.random() * 10) + 1,
        stressLevel: Math.floor(Math.random() * 10) + 1,
        anxietyLevel: Math.floor(Math.random() * 10) + 1,
        notes: "Randomly generated entry"
      }, { headers: { 'user-id': '1' } });
      fetchMoodHistory();
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto w-full space-y-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Mood Dashboard</h1>
        <button onClick={addMockEntry} className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-md font-medium hover:bg-indigo-200">
          + Add Random Entry
        </button>
      </div>

      <div className="w-full h-[400px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
        <SplineScene scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" className="w-full h-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">Average Happiness</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-green-500">{stats.happiness || '-'} / 10</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">Average Anxiety</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-orange-500">{stats.anxiety || '-'} / 10</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">Average Stress</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-red-500">{stats.stress || '-'} / 10</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">Overall Trend</CardTitle></CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${stats.happiness > 5 ? 'text-indigo-500' : 'text-slate-500'}`}>
              {stats.happiness > 5 ? 'Improving ↗' : 'Stable ➔'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="h-96 flex flex-col">
          <CardHeader>
            <CardTitle>Mood Trends</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="happiness" stroke="#22C55E" strokeWidth={3} />
                  <Line type="monotone" dataKey="anxiety" stroke="#F97316" strokeWidth={3} />
                  <Line type="monotone" dataKey="stress" stroke="#EF4444" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">
                No mood data recorded yet. Add some entries to see your trends!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
