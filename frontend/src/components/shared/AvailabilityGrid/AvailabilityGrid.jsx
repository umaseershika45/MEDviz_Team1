import React from 'react';
import './AvailabilityGrid.css';

const AvailabilityGrid = ({ availability, onToggle, readOnly = false }) => {
  const timeSlots = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="availability-grid-container">
      <div className="availability-grid-header">
        <h4>Set Your Weekly Availability</h4>
        <p className="availability-subtitle">Select the time slots when you are available for consultations</p>
      </div>

      <div className="availability-table">
        <div className="table-header">
          <div className="day-column-header">Day</div>
          {timeSlots.map(time => (
            <div key={time} className="time-column-header">{time}</div>
          ))}
        </div>

        {days.map(day => (
          <div key={day} className="table-row">
            <div className="day-column">{day}</div>
            {timeSlots.map(time => (
              <div key={time} className="time-column">
                <input
                  type="checkbox"
                  checked={availability[day]?.[time] || false}
                  onChange={() => !readOnly && onToggle(day, time)}
                  disabled={readOnly}
                  className="availability-checkbox"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="availability-helper">
        <p>💡 Tip: Click on multiple slots to mark your availability. You can edit this later from your profile.</p>
      </div>
    </div>
  );
};

export default AvailabilityGrid;
