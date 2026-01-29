import { useState, useMemo, useCallback } from 'react';
import { Activity, ActivityType, DayActivity, ActivityFilter } from '../../types';
import './PatronActivityGraph.css';

interface PatronActivityGraphProps {
  activities: Activity[];
}

type ViewMode = 'weekly' | 'yearly';

const ACTIVITY_FILTERS: ActivityFilter[] = [
  { type: 'attendance', label: 'Attendance', color: '#16a34a', enabled: true },
  { type: 'donation', label: 'Donations', color: '#16a34a', enabled: true },
  { type: 'purchase', label: 'Purchases', color: '#16a34a', enabled: true },
  { type: 'other', label: 'Other', color: '#16a34a', enabled: true },
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const PatronActivityGraph: React.FC<PatronActivityGraphProps> = ({
  activities,
}) => {
  const [filters, setFilters] = useState<ActivityFilter[]>(ACTIVITY_FILTERS);
  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<ViewMode>('weekly');

  const enabledTypes = useMemo(() => 
    new Set(filters.filter(f => f.enabled).map(f => f.type)),
    [filters]
  );

  const toggleFilter = useCallback((type: ActivityType) => {
    setFilters(prev => prev.map(f => 
      f.type === type ? { ...f, enabled: !f.enabled } : f
    ));
  }, []);

  const selectOnlyFilter = useCallback((type: ActivityType) => {
    setFilters(prev => prev.map(f => ({ ...f, enabled: f.type === type })));
  }, []);

  const selectAllFilters = useCallback(() => {
    setFilters(prev => prev.map(f => ({ ...f, enabled: true })));
  }, []);

  // Process activities into a map by date
  const activityByDate = useMemo(() => {
    const map = new Map<string, Activity[]>();
    activities.forEach(activity => {
      if (enabledTypes.has(activity.type)) {
        const existing = map.get(activity.date) || [];
        existing.push(activity);
        map.set(activity.date, existing);
      }
    });
    return map;
  }, [activities, enabledTypes]);

  // Get available years from activities
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    const today = new Date();
    
    // Always include current year and previous year
    years.add(today.getFullYear());
    years.add(today.getFullYear() - 1);
    
    // Add years from activities
    activities.forEach(a => {
      const year = new Date(a.date).getFullYear();
      years.add(year);
    });
    
    return Array.from(years).sort((a, b) => b - a); // Most recent first
  }, [activities]);

  // Generate weekly view data (current behavior - last 52 weeks)
  const weeklyViewData = useMemo(() => {
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    // Start from the Sunday of the week containing oneYearAgo
    const startDate = new Date(oneYearAgo);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const weeks: DayActivity[][] = [];
    let currentWeek: DayActivity[] = [];
    const monthLabels: { month: string; weekIndex: number }[] = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let lastMonth = -1;
    let total = 0;
    let max = 0;

    for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const dayActivities = activityByDate.get(dateStr) || [];
      
      const byType: Record<ActivityType, number> = {
        attendance: 0,
        donation: 0,
        purchase: 0,
        other: 0,
      };
      
      dayActivities.forEach(a => {
        byType[a.type]++;
      });

      const count = dayActivities.length;
      total += count;
      max = Math.max(max, count);

      const dayActivity: DayActivity = {
        date: dateStr,
        activities: dayActivities,
        count,
        byType,
      };

      // Track month changes for labels
      if (d.getMonth() !== lastMonth) {
        monthLabels.push({
          month: months[d.getMonth()],
          weekIndex: weeks.length,
        });
        lastMonth = d.getMonth();
      }

      currentWeek.push(dayActivity);

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // Push any remaining days
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return { weeks, monthLabels, totalCount: total, maxCount: max };
  }, [activityByDate]);

  // Generate yearly view data (each year as a row of 52 aggregated weeks)
  interface WeekSummary {
    weekStart: string;
    weekEnd: string;
    count: number;
    byType: Record<ActivityType, number>;
    activities: Activity[];
  }

  const yearlyViewData = useMemo(() => {
    const yearRows: { year: number; weeks: WeekSummary[] }[] = [];
    let total = 0;
    let max = 0;

    for (const year of availableYears) {
      const startOfYear = new Date(year, 0, 1);
      
      // Adjust to start from the first Sunday of the year (or before)
      const startDate = new Date(startOfYear);
      startDate.setDate(startDate.getDate() - startDate.getDay());

      const weeks: WeekSummary[] = [];

      // Generate 53 weeks to cover the full year
      for (let weekNum = 0; weekNum < 53; weekNum++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(startDate.getDate() + weekNum * 7);
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        let weekCount = 0;
        const weekByType: Record<ActivityType, number> = {
          attendance: 0,
          donation: 0,
          purchase: 0,
          other: 0,
        };
        const weekActivities: Activity[] = [];

        // Aggregate all 7 days of the week
        for (let dayNum = 0; dayNum < 7; dayNum++) {
          const d = new Date(weekStart);
          d.setDate(weekStart.getDate() + dayNum);
          
          // Only count if the day is within this year
          if (d.getFullYear() !== year) continue;
          
          const dateStr = d.toISOString().split('T')[0];
          const dayActivities = activityByDate.get(dateStr) || [];
          
          dayActivities.forEach(a => {
            weekByType[a.type]++;
            weekActivities.push(a);
          });

          weekCount += dayActivities.length;
        }

        total += weekCount;
        max = Math.max(max, weekCount);

        weeks.push({
          weekStart: weekStart.toISOString().split('T')[0],
          weekEnd: weekEnd.toISOString().split('T')[0],
          count: weekCount,
          byType: weekByType,
          activities: weekActivities,
        });
      }

      yearRows.push({ year, weeks });
    }

    return { yearRows, totalCount: total, maxCount: max };
  }, [availableYears, activityByDate]);

  const maxCount = viewMode === 'weekly' ? weeklyViewData.maxCount : yearlyViewData.maxCount;
  const totalCount = viewMode === 'weekly' ? weeklyViewData.totalCount : yearlyViewData.totalCount;

  const getIntensityLevel = useCallback((count: number): number => {
    if (count === 0) return 0;
    if (maxCount === 0) return 0;
    
    const ratio = count / maxCount;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio <= 0.75) return 3;
    return 4;
  }, [maxCount]);

  const handleMouseEnter = useCallback((
    day: DayActivity, 
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
    setHoveredDay(day);
  }, []);

  const [hoveredWeek, setHoveredWeek] = useState<{ weekStart: string; weekEnd: string; count: number; byType: Record<ActivityType, number> } | null>(null);

  const handleWeekMouseEnter = useCallback((
    week: { weekStart: string; weekEnd: string; count: number; byType: Record<ActivityType, number> },
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
    setHoveredWeek(week);
  }, []);

  const handleWeekMouseLeave = useCallback(() => {
    setHoveredWeek(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredDay(null);
  }, []);

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatWeekRange = (weekStart: string, weekEnd: string): string => {
    const start = new Date(weekStart);
    const end = new Date(weekEnd);
    const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${startStr} - ${endStr}`;
  };

  // Month labels for yearly view (same for each row)
  const yearlyMonthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weekPositions = [0, 4, 8, 13, 17, 22, 26, 30, 35, 39, 44, 48]; // Approximate week positions for each month

  return (
    <div className="patron-activity-graph">
      <div className="activity-header">
        <h3 className="activity-title">
          <span className="activity-count">{totalCount.toLocaleString()}</span>
          {' '}activities {viewMode === 'weekly' ? 'in the last year' : 'total'}
        </h3>
        <div className="header-controls">
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'weekly' ? 'active' : ''}`}
              onClick={() => setViewMode('weekly')}
              type="button"
            >
              Weekly
            </button>
            <button 
              className={`view-btn ${viewMode === 'yearly' ? 'active' : ''}`}
              onClick={() => setViewMode('yearly')}
              type="button"
            >
              Yearly
            </button>
          </div>
          <button 
            className="filter-action-btn"
            onClick={selectAllFilters}
            type="button"
          >
            Show All
          </button>
        </div>
      </div>

      <div className="filters">
        {filters.map(filter => (
          <button
            key={filter.type}
            className={`filter-btn ${filter.enabled ? 'active' : ''}`}
            onClick={() => toggleFilter(filter.type)}
            onDoubleClick={() => selectOnlyFilter(filter.type)}
            title={`Click to toggle, double-click to show only ${filter.label}`}
            type="button"
          >
            <span 
              className="filter-indicator"
              style={{ backgroundColor: filter.enabled ? '#16a34a' : '#d1d5db' }}
            />
            {filter.label}
          </button>
        ))}
      </div>

      {viewMode === 'weekly' ? (
        <div className="graph-container">
          <div className="month-labels">
            {weeklyViewData.monthLabels.map((label, index) => (
              <div
                key={`${label.month}-${index}`}
                className="month-label"
                style={{ gridColumnStart: label.weekIndex + 1 }}
              >
                {label.month}
              </div>
            ))}
          </div>

          <div className="graph-body">
            <div className="day-labels">
              {DAYS_OF_WEEK.filter((_, i) => i % 2 === 1).map(day => (
                <div key={day} className="day-label">{day}</div>
              ))}
            </div>

            <div className="calendar-grid">
              {weeklyViewData.weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="week-column">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      className={`day-cell intensity-${getIntensityLevel(day.count)}`}
                      onMouseEnter={(e) => handleMouseEnter(day, e)}
                      onMouseLeave={handleMouseLeave}
                      data-date={day.date}
                      data-count={day.count}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="legend">
            <span className="legend-label">Less</span>
            <div className="legend-cells">
              <div className="legend-cell intensity-0" />
              <div className="legend-cell intensity-1" />
              <div className="legend-cell intensity-2" />
              <div className="legend-cell intensity-3" />
              <div className="legend-cell intensity-4" />
            </div>
            <span className="legend-label">More</span>
          </div>
        </div>
      ) : (
        <div className="graph-container yearly-view">
          <div className="yearly-month-labels">
            {yearlyMonthLabels.map((month, index) => (
              <div
                key={month}
                className="month-label"
                style={{ gridColumnStart: weekPositions[index] + 2 }}
              >
                {month}
              </div>
            ))}
          </div>

          {yearlyViewData.yearRows.map(({ year, weeks }) => (
            <div key={year} className="year-row">
              <div className="year-label">{year}</div>
              <div className="calendar-grid-yearly">
                {weeks.map((week, weekIndex) => (
                  <div
                    key={weekIndex}
                    className={`week-cell ${week.count > 0 ? `intensity-${getIntensityLevel(week.count)}` : 'intensity-0'}`}
                    onMouseEnter={(e) => week.count > 0 && handleWeekMouseEnter(week, e)}
                    onMouseLeave={handleWeekMouseLeave}
                    data-week={weekIndex}
                  />
                ))}
              </div>
            </div>
          ))}

          <div className="legend">
            <span className="legend-label">Less</span>
            <div className="legend-cells">
              <div className="legend-cell intensity-0" />
              <div className="legend-cell intensity-1" />
              <div className="legend-cell intensity-2" />
              <div className="legend-cell intensity-3" />
              <div className="legend-cell intensity-4" />
            </div>
            <span className="legend-label">More</span>
          </div>
        </div>
      )}

      {hoveredDay && hoveredDay.count > 0 && (
        <div
          className="tooltip"
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y,
          }}
        >
          <div className="tooltip-date">{formatDate(hoveredDay.date)}</div>
          <div className="tooltip-content">
            <div className="tooltip-total">
              {hoveredDay.count} {hoveredDay.count === 1 ? 'activity' : 'activities'}
            </div>
            <div className="tooltip-breakdown">
              {Object.entries(hoveredDay.byType)
                .filter(([, count]) => count > 0)
                .map(([type, count]) => {
                  const filter = filters.find(f => f.type === type);
                  return (
                    <div key={type} className="tooltip-type">
                      <span className="tooltip-type-dot" />
                      {filter?.label}: {count}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {hoveredWeek && hoveredWeek.count > 0 && (
        <div
          className="tooltip"
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y,
          }}
        >
          <div className="tooltip-date">{formatWeekRange(hoveredWeek.weekStart, hoveredWeek.weekEnd)}</div>
          <div className="tooltip-content">
            <div className="tooltip-total">
              {hoveredWeek.count} {hoveredWeek.count === 1 ? 'activity' : 'activities'}
            </div>
            <div className="tooltip-breakdown">
              {Object.entries(hoveredWeek.byType)
                .filter(([, count]) => count > 0)
                .map(([type, count]) => {
                  const filter = filters.find(f => f.type === type);
                  return (
                    <div key={type} className="tooltip-type">
                      <span className="tooltip-type-dot" />
                      {filter?.label}: {count}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatronActivityGraph;
