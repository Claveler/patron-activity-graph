import { Activity, ActivityType } from '../types';

// Generate sample activity data for a patron over the past year
export function generateSampleActivities(): Activity[] {
  const activities: Activity[] = [];
  const today = new Date();
  const oneYearAgo = new Date(today);
  oneYearAgo.setFullYear(today.getFullYear() - 1);

  const activityTypes: ActivityType[] = ['attendance', 'donation', 'purchase', 'other'];
  const descriptions: Record<ActivityType, string[]> = {
    attendance: [
      'Winter Gala Attendance',
      'Summer Concert',
      'Art Exhibition Opening',
      'Member Preview Night',
      'Annual Fundraiser',
      'Special Exhibition',
      'Private Tour',
      'Lecture Series',
    ],
    donation: [
      'Annual Campaign Donation',
      'Capital Campaign Gift',
      'Restricted Fund Donation',
      'Memorial Gift',
      'Matching Gift',
      'Year-End Donation',
    ],
    purchase: [
      'VIP Ticket Purchase',
      'Membership Renewal',
      'Gift Shop Purchase',
      'Event Ticket',
      'Catalog Purchase',
      'Premium Experience',
    ],
    other: [
      'Phone call',
      'Email correspondence',
      'Survey response',
      'Volunteer hours',
      'Referral',
      'Social media engagement',
    ],
  };

  let id = 1;

  // Generate activities with realistic patterns
  // More activity during event seasons (fall, winter holidays, spring)
  for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const month = d.getMonth();
    const dayOfWeek = d.getDay();

    // Base probability varies by season
    let baseProbability = 0.15;
    
    // Higher activity in fall (Sept-Nov) and spring (Mar-May)
    if ((month >= 8 && month <= 10) || (month >= 2 && month <= 4)) {
      baseProbability = 0.25;
    }
    // Peak during December (holiday season)
    if (month === 11) {
      baseProbability = 0.35;
    }
    // Lower on weekends for some activities
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      baseProbability *= 0.7;
    }

    // Determine number of activities for this day
    const numActivities = Math.random() < baseProbability
      ? Math.floor(Math.random() * 3) + 1
      : 0;

    for (let i = 0; i < numActivities; i++) {
      // Weight activity types (attendance most common, donations less frequent)
      const typeWeights = [0.4, 0.15, 0.25, 0.2]; // attendance, donation, purchase, other
      const rand = Math.random();
      let cumulative = 0;
      let selectedType: ActivityType = 'attendance';
      
      for (let j = 0; j < typeWeights.length; j++) {
        cumulative += typeWeights[j];
        if (rand < cumulative) {
          selectedType = activityTypes[j];
          break;
        }
      }

      const typeDescriptions = descriptions[selectedType];
      const description = typeDescriptions[Math.floor(Math.random() * typeDescriptions.length)];

      let value: number | undefined;
      if (selectedType === 'donation') {
        value = [25, 50, 100, 250, 500, 1000, 5000][Math.floor(Math.random() * 7)];
      } else if (selectedType === 'purchase') {
        value = [15, 25, 50, 75, 100, 150, 200][Math.floor(Math.random() * 7)];
      }

      activities.push({
        id: String(id++),
        date: dateStr,
        type: selectedType,
        description,
        value,
      });
    }
  }

  return activities;
}
