import React from 'react';
import { format, parseISO } from 'date-fns';



const ScheduleList = ({ candidates }) => {
    if (!candidates || candidates.length === 0) {
        return <div className="schedule-list empty">No candidates found.</div>;
    }

    const handleCopyAll = () => {
        const textToCopy = candidates.map(slot => {
            const dateObj = parseISO(slot.date);
            const formattedDate = format(dateObj, 'MM/dd');
            return `${formattedDate} ${slot.start} - ${slot.end}`;
        }).join('\n');

        navigator.clipboard.writeText(textToCopy)
            .then(() => alert('Copied all slots to clipboard!'))
            .catch(err => console.error('Failed to copy: ', err));
    };

    return (
        <div className="schedule-list">
            <div className="list-header">
                <h2>Available Slots</h2>
                <button className="copy-all-btn" onClick={handleCopyAll}>
                    Copy All
                </button>
            </div>
            <ul>
                {candidates.map((slot, index) => {
                    const dateObj = parseISO(slot.date);
                    const formattedDate = format(dateObj, 'MM/dd');
                    return (
                        <li key={index} className="schedule-item">
                            <span className="date">{formattedDate}</span>
                            <span className="time">{slot.start} - {slot.end}</span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default ScheduleList;
