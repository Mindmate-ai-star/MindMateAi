import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Journal from './pages/Journal';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import Register from './pages/Register';
import MentalHealthTest from './pages/MentalHealthTest';
import AIFriend from './pages/AIFriend';
import AITalk from './pages/AITalk';
import ParentDashboard from './pages/ParentDashboard';
// Category Modules imports
import CareerStress from './pages/modules/CareerStress';
import StudyPressure from './pages/modules/StudyPressure';
import Fitness from './pages/modules/Fitness';
import AnxietyStress from './pages/modules/AnxietyStress';
import Relationships from './pages/modules/Relationships';
import SleepProblems from './pages/modules/SleepProblems';
import Productivity from './pages/modules/Productivity';
import OtherConcerns from './pages/modules/OtherConcerns';
import AIExerciseCoach from './pages/modules/AIExerciseCoach';
import WorkoutSession from './pages/modules/WorkoutSession';

import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* Onboarding - full screen */}
        <Route
          path="/onboarding"
          element={
            <Layout>
              <Onboarding />
            </Layout>
          }
        />

        {/* Main App Views */}
        <Route
          path="/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route
          path="/journal"
          element={
            <Layout>
              <Journal />
            </Layout>
          }
        />
        <Route
          path="/analytics"
          element={
            <Layout>
              <Analytics />
            </Layout>
          }
        />
        <Route
          path="/mental-health-test"
          element={
            <Layout>
              <MentalHealthTest />
            </Layout>
          }
        />
        <Route
          path="/ai-friend"
          element={
            <Layout>
              <AIFriend />
            </Layout>
          }
        />
        <Route
          path="/ai-talk"
          element={
            <Layout>
              <AITalk />
            </Layout>
          }
        />
        <Route
          path="/parent-dashboard"
          element={
            <Layout>
              <ParentDashboard />
            </Layout>
          }
        />

        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dedicated Category Modules */}
        <Route
          path="/modules/career"
          element={
            <Layout>
              <CareerStress />
            </Layout>
          }
        />
        <Route
          path="/modules/study"
          element={
            <Layout>
              <StudyPressure />
            </Layout>
          }
        />
        <Route
          path="/modules/fitness"
          element={
            <Layout>
              <Fitness />
            </Layout>
          }
        />
        <Route
          path="/modules/anxiety"
          element={
            <Layout>
              <AnxietyStress />
            </Layout>
          }
        />
        <Route
          path="/modules/relationships"
          element={
            <Layout>
              <Relationships />
            </Layout>
          }
        />
        <Route
          path="/modules/sleep"
          element={
            <Layout>
              <SleepProblems />
            </Layout>
          }
        />
        <Route
          path="/modules/productivity"
          element={
            <Layout>
              <Productivity />
            </Layout>
          }
        />
        <Route
          path="/modules/other"
          element={
            <Layout>
              <OtherConcerns />
            </Layout>
          }
        />
        <Route
          path="/modules/ai-coach"
          element={
            <Layout>
              <AIExerciseCoach />
            </Layout>
          }
        />
        <Route
          path="/workout/:exerciseId"
          element={
            <Layout>
              <WorkoutSession />
            </Layout>
          }
        />

        {/* Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
