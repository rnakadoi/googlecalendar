import React from 'react';

const SettingsPanel = ({ settings, setSettings }) => {

    const handleDateChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, dateRange: { ...prev.dateRange, [name]: value } }));
    };

    const handleMeetingTypeChange = (e) => {
        setSettings(prev => ({ ...prev, meetingType: e.target.value }));
    };

    const handleBusinessDayChange = (e) => {
        setSettings(prev => ({ ...prev, businessDaysOnly: e.target.checked }));
    };

    const handleTimeRangeChange = (e) => {
        const { name, checked } = e.target;
        setSettings(prev => ({
            ...prev,
            timeRanges: { ...prev.timeRanges, [name]: checked }
        }));
    };

    return (
        <div className="settings-panel">
            <h2>Schedule Settings</h2>

            <div className="setting-group">
                <label>Date Range:</label>
                <div className="date-inputs">
                    <input
                        type="date"
                        name="start"
                        value={settings.dateRange.start}
                        onChange={handleDateChange}
                    />
                    <span> to </span>
                    <input
                        type="date"
                        name="end"
                        value={settings.dateRange.end}
                        onChange={handleDateChange}
                    />
                </div>
            </div>

            <div className="setting-group">
                <label>Meeting Type:</label>
                <select value={settings.meetingType} onChange={handleMeetingTypeChange}>
                    <option value="in-person">対面 (In-person)</option>
                    <option value="online">オンライン (Online)</option>
                    <option value="both">対面/オンライン両方 (Both)</option>
                </select>
            </div>

            <div className="setting-group">
                <label>
                    <input
                        type="checkbox"
                        checked={settings.businessDaysOnly}
                        onChange={handleBusinessDayChange}
                    />
                    Business Days Only (Exclude Holidays)
                </label>
            </div>

            <div className="setting-group">
                <label>Time Ranges:</label>
                <div className="checkbox-group">
                    <label>
                        <input
                            type="checkbox"
                            name="earlyMorning"
                            checked={settings.timeRanges.earlyMorning}
                            onChange={handleTimeRangeChange}
                        />
                        早朝 (6:00-9:00)
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            name="morning"
                            checked={settings.timeRanges.morning}
                            onChange={handleTimeRangeChange}
                        />
                        午前 (9:00-12:00)
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            name="afternoon"
                            checked={settings.timeRanges.afternoon}
                            onChange={handleTimeRangeChange}
                        />
                        午後 (12:00-18:00)
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            name="night"
                            checked={settings.timeRanges.night}
                            onChange={handleTimeRangeChange}
                        />
                        夜 (19:00-22:00)
                    </label>
                </div>
            </div>
        </div>
    );
};

export default SettingsPanel;
