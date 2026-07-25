const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface JournalResponse {
  id: number;
  user_id: number;
  text: string;
  category: string;
  mood_score: number;
  wellness_score: number;
  date: string;
  stress_level: number;
  anxiety_level: number;
  happiness_level: number;
  motivation_level: number;
  burnout_risk: number;
  productivity_level: number;
  confidence_level: number;
  emotional_analysis?: string;
  personalized_advice?: string;
  improvement_plan?: string[];
}

export interface MoodLogResponse {
  id: number;
  user_id: number;
  score: number;
  stress_level: number;
  anxiety_level: number;
  notes?: string;
  date: string;
}

export interface GoalResponse {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  category: string;
  target_date?: string;
  status: string;
  progress: number;
  created_at: string;
}

export interface ProgressLogResponse {
  id: number;
  user_id: number;
  module_type: string;
  metrics: Record<string, any>;
  date: string;
}

export interface AIRecommendationResponse {
  id: number;
  user_id: number;
  category: string;
  content: string;
  priority: string;
  completed: boolean;
  created_at: string;
}

export interface DailyHealthRecordResponse {
  id: number;
  date: string;
  weight?: number;
  water_ml: number;
  calories_consumed: number;
  exercise_minutes: number;
  sleep_hours: number;
}

export interface WorkoutHistoryResponse {
  id: number;
  user_id: number;
  date: string;
  exercise_name: string;
  duration_minutes: number;
  total_reps: number;
  correct_reps: number;
  accuracy_percentage: number;
  calories_burned: number;
  average_form_score: number;
}

export interface DashboardSummary {
  wellness_score: number;
  predicted_wellness_score: number;
  prediction_trend: 'positive' | 'stable' | 'risk';
  mood_score_avg: number;
  burnout_risk_avg: number;
  goals_progress: number;
  recent_journals: JournalResponse[];
  recent_moods: MoodLogResponse[];
  active_goals: GoalResponse[];
  recommendations: AIRecommendationResponse[];
  weekly_mood_trend: Array<{ name: string; mood: number }>;
}

export interface WellnessReportResponse {
  id: number;
  user_id: number;
  calculated_date: string;
  overall_score: number;
  summary: string;
  analytics_breakdown?: {
    burnout_risk: number;
    mood_average: number;
    stress_feedback: string;
  };
}

// Helper to construct headers with Auth Token
const getHeaders = () => {
  const token = localStorage.getItem('mindmate_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic request wrapper
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.detail || 'An error occurred during communication.');
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth API
  async register(username: string, email: string, password: string): Promise<UserResponse> {
    return request<UserResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  },

  async login(usernameOrEmail: string, password: string): Promise<{ access_token: string; token_type: string }> {
    return request<{ access_token: string; token_type: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username_or_email: usernameOrEmail, password }),
    });
  },

  async getMe(): Promise<UserResponse> {
    return request<UserResponse>('/api/auth/me');
  },

  async googleAuth(credential: string): Promise<{ access_token: string; token_type: string }> {
    return request<{ access_token: string; token_type: string }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
  },

  // Health Records API
  async updateHealthRecord(date: string, data: Partial<DailyHealthRecordResponse>): Promise<DailyHealthRecordResponse> {
    return request<DailyHealthRecordResponse>('/api/health-records', {
      method: 'PUT',
      body: JSON.stringify({ date, ...data }),
    });
  },

  async getHealthRecords(days: number = 7): Promise<DailyHealthRecordResponse[]> {
    return request<DailyHealthRecordResponse[]>(`/api/health-records?days=${days}`);
  },

  // Workout History API
  async createWorkout(data: Omit<WorkoutHistoryResponse, 'id' | 'user_id' | 'date'>): Promise<WorkoutHistoryResponse> {
    return request<WorkoutHistoryResponse>('/api/workouts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getTodayWorkout(): Promise<WorkoutHistoryResponse | null> {
    return request<WorkoutHistoryResponse | null>('/api/workouts/today');
  },

  // Journal API
  async createJournal(text: string, category: string, moodScore: number): Promise<JournalResponse> {
    return request<JournalResponse>('/api/journal', {
      method: 'POST',
      body: JSON.stringify({ text, category, mood_score: moodScore }),
    });
  },

  async getJournals(): Promise<JournalResponse[]> {
    return request<JournalResponse[]>('/api/journal');
  },

  // Mood API
  async logMood(score: number, stress: number, anxiety: number, notes?: string): Promise<MoodLogResponse> {
    return request<MoodLogResponse>('/api/mood', {
      method: 'POST',
      body: JSON.stringify({ score, stress_level: stress, anxiety_level: anxiety, notes }),
    });
  },

  async getMoodLogs(): Promise<MoodLogResponse[]> {
    return request<MoodLogResponse[]>('/api/mood');
  },

  // Goals API
  async createGoal(title: string, category: string, description?: string, targetDate?: string): Promise<GoalResponse> {
    return request<GoalResponse>('/api/goals', {
      method: 'POST',
      body: JSON.stringify({ title, category, description, target_date: targetDate }),
    });
  },

  async getGoals(): Promise<GoalResponse[]> {
    return request<GoalResponse[]>('/api/goals');
  },

  async updateGoal(goalId: number, data: Partial<GoalResponse>): Promise<GoalResponse> {
    return request<GoalResponse>(`/api/goals/${goalId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteGoal(goalId: number): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/goals/${goalId}`, {
      method: 'DELETE',
    });
  },

  // Module Progress API
  async logModuleProgress(moduleType: string, metrics: Record<string, any>): Promise<ProgressLogResponse> {
    return request<ProgressLogResponse>(`/api/progress/${moduleType}`, {
      method: 'POST',
      body: JSON.stringify({ module_type: moduleType, metrics }),
    });
  },

  async getModuleProgress(moduleType: string): Promise<ProgressLogResponse[]> {
    return request<ProgressLogResponse[]>(`/api/progress/${moduleType}`);
  },

  // Recommendations API
  async getRecommendations(): Promise<AIRecommendationResponse[]> {
    return request<AIRecommendationResponse[]>('/api/recommendations');
  },

  async completeRecommendation(recId: number): Promise<AIRecommendationResponse> {
    return request<AIRecommendationResponse>(`/api/recommendations/${recId}/complete`, {
      method: 'PUT',
    });
  },

  // Dashboard Summary API
  async getDashboardSummary(): Promise<DashboardSummary> {
    return request<DashboardSummary>('/api/dashboard/summary');
  },

  // Wellness Report API
  async getWellnessReport(): Promise<WellnessReportResponse> {
    return request<WellnessReportResponse>('/api/wellness-report');
  },

  // Fitness Profile & AI Plan API
  async getFitnessProfile(): Promise<any> {
    return request<any>('/api/fitness-profile');
  },

  async updateFitnessProfile(data: any): Promise<any> {
    return request<any>('/api/fitness-profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getFitnessPlan(): Promise<{ plan: string }> {
    return request<{ plan: string }>('/api/fitness-plan');
  }
};
