# Patron Activity Graph

A GitHub-style activity heatmap component for Fever Zone's Patron Profile page. Displays patron engagement over the past year with filterable activity types.

## Features

- **Calendar Heatmap**: Visual representation of patron activity over 52 weeks
- **Filterable Activity Types**: Toggle visibility by type (Attendance, Donations, Purchases, Other)
- **Interactive Tooltips**: Hover over any day to see detailed activity breakdown
- **Color-Coded by Type**: Each activity type has its own color scheme
- **Responsive Design**: Works on desktop and mobile devices
- **Dark Mode Support**: Automatically adapts to system preferences

## Activity Types

| Type | Color | Description |
|------|-------|-------------|
| Attendance | Blue | Event attendance, exhibitions, galas |
| Donations | Green | Gifts, donations, campaign contributions |
| Purchases | Purple | Tickets, memberships, merchandise |
| Other | Orange | Communications, referrals, volunteer work |

## Usage

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Building

```bash
npm run build
```

### Integration

```tsx
import { PatronActivityGraph } from './components/PatronActivityGraph';
import { Activity } from './types';

const activities: Activity[] = [
  {
    id: '1',
    date: '2025-01-15',
    type: 'attendance',
    description: 'Winter Gala Attendance',
  },
  {
    id: '2',
    date: '2025-01-15',
    type: 'donation',
    description: 'Annual Campaign Gift',
    value: 500,
  },
  // ... more activities
];

function PatronSummary() {
  return (
    <div className="summary-section">
      <PatronActivityGraph activities={activities} />
    </div>
  );
}
```

## Component Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `activities` | `Activity[]` | Yes | Array of activity records |

### Activity Type Definition

```typescript
interface Activity {
  id: string;
  date: string;        // ISO date string (YYYY-MM-DD)
  type: 'attendance' | 'donation' | 'purchase' | 'other';
  description: string;
  value?: number;      // Optional amount for donations/purchases
}
```

## Filter Interactions

- **Single Click**: Toggle a filter on/off
- **Double Click**: Show only that activity type (solo mode)
- **"Show All" Button**: Reset all filters to enabled

## Customization

The component uses CSS custom properties for easy theming. Override these in your styles:

```css
.patron-activity-graph {
  --cell-size: 12px;
  --cell-gap: 3px;
  --cell-radius: 2px;
  --cell-empty: #ebedf0;
  
  /* Override activity type colors */
  --attendance-4: #1d4ed8;
  --donation-4: #15803d;
  --purchase-4: #7e22ce;
  --other-4: #d97706;
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
