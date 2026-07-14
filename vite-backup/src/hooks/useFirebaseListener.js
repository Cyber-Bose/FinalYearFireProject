import { useEffect, useState } from 'react';
import { ref, onValue, push, set, remove, off } from 'firebase/database';
import { db } from '../firebase/config';

// 1. Hook to check Firebase Realtime Database connection health
export function useFirebaseConnection() {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const connectedRef = ref(db, '.info/connected');
    const unsubscribe = onValue(connectedRef, (snap) => {
      setConnected(snap.val() === true);
    });

    return () => unsubscribe();
  }, []);

  return connected;
}

// 2. Hook to monitor /FireDetection/Live
export function useFirebaseLive() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const liveRef = ref(db, 'FireDetection/Live');
    
    const unsubscribe = onValue(liveRef, (snapshot) => {
      try {
        const val = snapshot.val();
        if (val) {
          setData({
            fire: val.fire ?? false,
            flame: val.flame ?? false,
            gas: val.gas ?? 0,
            googleMaps: val.googleMaps ?? 'Not Available',
            gpsFix: val.gpsFix ?? false,
            humidity: val.humidity ?? 0,
            latitude: val.latitude ?? 0,
            longitude: val.longitude ?? 0,
            satellites: val.satellites ?? 0,
            temperature: val.temperature ?? 0,
            timestamp: val.timestamp ?? 0,
          });
        } else {
          setData(null);
        }
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    }, (err) => {
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { data, loading, error };
}

// 3. Hook to fetch /FireDetection/History for charts and history tracking
export function useFirebaseHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const historyRef = ref(db, 'FireDetection/History');
    const unsubscribe = onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        // Sort history by timestamp ascending for chart timelines
        parsed.sort((a, b) => a.timestamp - b.timestamp);
        setHistory(parsed);
      } else {
        setHistory([]);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { history, loading };
}

// 4. Hook to manage Emergency Contacts (/FireDetection/AlertContacts)
export function useFirebaseContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const contactsRef = ref(db, 'FireDetection/AlertContacts');
    const unsubscribe = onValue(contactsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setContacts(parsed);
      } else {
        setContacts([]);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const addContact = async (name, phone) => {
    const contactsRef = ref(db, 'FireDetection/AlertContacts');
    const newContactRef = push(contactsRef);
    await set(newContactRef, { name, phone });
  };

  const deleteContact = async (id) => {
    const contactRef = ref(db, `FireDetection/AlertContacts/${id}`);
    await remove(contactRef);
  };

  return { contacts, loading, addContact, deleteContact };
}

// 5. Hook to view alert notifications timeline (/FireDetection/AlertHistory)
export function useFirebaseAlertHistory() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const alertsRef = ref(db, 'FireDetection/AlertHistory');
    const unsubscribe = onValue(alertsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        // Sort alerts by timestamp descending (newest first)
        parsed.sort((a, b) => b.timestamp - a.timestamp);
        setAlerts(parsed);
      } else {
        setAlerts([]);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Method to log manual/test alert
  const logAlert = async (message, status, contactsNotified) => {
    const alertsRef = ref(db, 'FireDetection/AlertHistory');
    const newAlertRef = push(alertsRef);
    await set(newAlertRef, {
      timestamp: Date.now(),
      message,
      status,
      contactsNotified,
    });
  };

  return { alerts, loading, logAlert };
}

// 6. Hook to subscribe to and manage Crowdfunded Reports (/FireDetection/CrowdfundedReports)
export function useFirebaseCrowdfundedReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reportsRef = ref(db, 'FireDetection/CrowdfundedReports');
    const unsubscribe = onValue(reportsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        // Sort reports by timestamp descending (newest first)
        parsed.sort((a, b) => b.timestamp - a.timestamp);
        setReports(parsed);
      } else {
        setReports([]);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const addCrowdfundedReport = async (latitude, longitude, severity, description, reportedBy, photo = null) => {
    const reportsRef = ref(db, 'FireDetection/CrowdfundedReports');
    const newReportRef = push(reportsRef);
    await set(newReportRef, {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      severity,
      description,
      reportedBy,
      photo,
      timestamp: Date.now(),
    });
  };

  const resolveCrowdfundedReport = async (id) => {
    const reportRef = ref(db, `FireDetection/CrowdfundedReports/${id}`);
    await remove(reportRef);
  };

  return { reports, loading, addCrowdfundedReport, resolveCrowdfundedReport };
}

