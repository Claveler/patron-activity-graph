export type ActivityType = 'attendance' | 'donation' | 'purchase' | 'other';

export interface Activity {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  type: ActivityType;
  description: string;
  value?: number; // Optional: amount for donations/purchases
}

export interface DayActivity {
  date: string;
  activities: Activity[];
  count: number;
  byType: Record<ActivityType, number>;
}

export interface ActivityFilter {
  type: ActivityType;
  label: string;
  color: string;
  enabled: boolean;
}
