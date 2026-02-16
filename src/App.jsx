import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import './App.css';
import SettingsPanel from './components/SettingsPanel';
import ScheduleList from './components/ScheduleList';
import { getAvailableSlots } from './utils/calendarUtils';

function App() {
  const [token, setToken] = useState(null);
  const [gapiReady, setGapiReady] = useState(false);

  // Initialize gapi client
  React.useEffect(() => {
    const initGapi = () => {
      window.gapi.load('client', () => {
        window.gapi.client.load('calendar', 'v3', () => {
          setGapiReady(true);
          console.log('GAPI client loaded');
        });
      });
    };
    initGapi();
  }, []);

  const login = useGoogleLogin({
    onSuccess: tokenResponse => {
      setToken(tokenResponse.access_token);
      // Set the token for gapi client if it wasn't set globally (gapi oauth2 usually handles this differently but for raw requests we might need it)
      // Actually, for gapi.client.request, we usually need to set token via gapi.client.setToken
      if (window.gapi && window.gapi.client) {
        window.gapi.client.setToken({ access_token: tokenResponse.access_token });
      }
    },
    scope: 'https://www.googleapis.com/auth/calendar.readonly',
  });

  const [settings, setSettings] = useState({
    dateRange: { start: '', end: '' },
    meetingType: 'online',
    businessDaysOnly: true,
    timeRanges: {
      earlyMorning: false,
      morning: true,
      afternoon: true,
      night: false,
    }
  });

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!token) return;
    if (!gapiReady) {
      alert("Google API is still loading. Please wait a moment.");
      return;
    }
    setLoading(true);
    try {
      const slots = await getAvailableSlots(settings, token);
      setCandidates(slots);
    } catch (error) {
      console.error("Error fetching slots:", error);
      alert("Failed to fetch slots. Please check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>Google Calendar Scheduler</h1>
      {!token ? (
        <button onClick={() => login()}>Sign in with Google</button>
      ) : (
        <div className="container">
          <SettingsPanel settings={settings} setSettings={setSettings} />
          <button onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Find Available Slots'}
          </button>
          <ScheduleList candidates={candidates} />
        </div>
      )}
    </div>
  );
}

export default App;
