import { useState, useCallback } from 'react';

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  createdAt: string;
};

export type DealStage = 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';

export type Deal = {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  contactId: string;
  createdAt: string;
};

export type ActivityType = 'call' | 'email' | 'meeting';

export type Activity = {
  id: string;
  type: ActivityType;
  contactId: string;
  description: string;
  date: string;
};

const CONTACTS_KEY = 'flowcrm_contacts';
const DEALS_KEY = 'flowcrm_deals';
const ACTIVITIES_KEY = 'flowcrm_activities';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const seedContacts: Contact[] = [
  { id: 'c1', name: 'Sarah Chen', email: 'sarah@techvista.com', phone: '(415) 555-0142', company: 'TechVista Solutions', notes: 'Interested in enterprise plan. Decision maker.', createdAt: '2025-12-01T10:00:00Z' },
  { id: 'c2', name: 'Marcus Johnson', email: 'marcus@greenleaf.co', phone: '(312) 555-0198', company: 'GreenLeaf Industries', notes: 'Met at trade show in Chicago. Needs Q1 follow-up.', createdAt: '2025-12-05T14:30:00Z' },
  { id: 'c3', name: 'Elena Rodriguez', email: 'elena@brightpath.io', phone: '(512) 555-0167', company: 'BrightPath Consulting', notes: 'Referred by Marcus. Looking for team licenses.', createdAt: '2025-12-10T09:15:00Z' },
  { id: 'c4', name: 'David Park', email: 'david@novacraft.dev', phone: '(206) 555-0134', company: 'NovaCraft Development', notes: 'Technical evaluation in progress.', createdAt: '2025-12-15T11:00:00Z' },
  { id: 'c5', name: 'Amara Okafor', email: 'amara@sunridge.com', phone: '(404) 555-0189', company: 'Sunridge Capital', notes: 'Budget approved for Q2. High priority.', createdAt: '2025-12-20T16:45:00Z' },
  { id: 'c6', name: 'James Mitchell', email: 'james@blueocean.co', phone: '(617) 555-0156', company: 'Blue Ocean Media', notes: 'Needs custom integration support.', createdAt: '2026-01-03T08:30:00Z' },
];

const seedDeals: Deal[] = [
  { id: 'd1', title: 'TechVista Enterprise License', value: 24000, stage: 'proposal', contactId: 'c1', createdAt: '2025-12-02T10:00:00Z' },
  { id: 'd2', title: 'GreenLeaf Annual Plan', value: 8500, stage: 'contacted', contactId: 'c2', createdAt: '2025-12-06T14:00:00Z' },
  { id: 'd3', title: 'BrightPath Team Licenses', value: 15000, stage: 'lead', contactId: 'c3', createdAt: '2025-12-11T09:00:00Z' },
  { id: 'd4', title: 'NovaCraft Dev Tools', value: 6200, stage: 'won', contactId: 'c4', createdAt: '2025-12-16T11:00:00Z' },
  { id: 'd5', title: 'Sunridge Capital Suite', value: 32000, stage: 'proposal', contactId: 'c5', createdAt: '2025-12-21T16:00:00Z' },
  { id: 'd6', title: 'Blue Ocean Integration', value: 11000, stage: 'lead', contactId: 'c6', createdAt: '2026-01-04T08:00:00Z' },
];

const seedActivities: Activity[] = [
  { id: 'a1', type: 'call', contactId: 'c1', description: 'Discussed enterprise pricing and feature requirements.', date: '2026-01-10T10:00:00Z' },
  { id: 'a2', type: 'email', contactId: 'c2', description: 'Sent follow-up proposal after Chicago trade show.', date: '2026-01-09T14:30:00Z' },
  { id: 'a3', type: 'meeting', contactId: 'c5', description: 'On-site demo with the finance team. Very positive reception.', date: '2026-01-08T11:00:00Z' },
  { id: 'a4', type: 'call', contactId: 'c3', description: 'Initial discovery call. Needs 25 team licenses.', date: '2026-01-07T09:15:00Z' },
  { id: 'a5', type: 'email', contactId: 'c4', description: 'Sent technical documentation and API access credentials.', date: '2026-01-06T16:00:00Z' },
  { id: 'a6', type: 'meeting', contactId: 'c1', description: 'Product walkthrough with CTO. Requested security audit docs.', date: '2026-01-05T13:00:00Z' },
  { id: 'a7', type: 'email', contactId: 'c6', description: 'Introduction email and scheduling initial call.', date: '2026-01-04T09:00:00Z' },
];

function loadData<T>(key: string, seed: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

function saveData<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>(() => loadData(CONTACTS_KEY, seedContacts));

  const addContact = useCallback((c: Omit<Contact, 'id' | 'createdAt'>) => {
    setContacts(prev => {
      const next = [{ ...c, id: generateId(), createdAt: new Date().toISOString() }, ...prev];
      saveData(CONTACTS_KEY, next);
      return next;
    });
  }, []);

  const updateContact = useCallback((id: string, updates: Partial<Contact>) => {
    setContacts(prev => {
      const next = prev.map(c => c.id === id ? { ...c, ...updates } : c);
      saveData(CONTACTS_KEY, next);
      return next;
    });
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts(prev => {
      const next = prev.filter(c => c.id !== id);
      saveData(CONTACTS_KEY, next);
      return next;
    });
  }, []);

  return { contacts, addContact, updateContact, deleteContact };
}

export function useDeals() {
  const [deals, setDeals] = useState<Deal[]>(() => loadData(DEALS_KEY, seedDeals));

  const addDeal = useCallback((d: Omit<Deal, 'id' | 'createdAt'>) => {
    setDeals(prev => {
      const next = [{ ...d, id: generateId(), createdAt: new Date().toISOString() }, ...prev];
      saveData(DEALS_KEY, next);
      return next;
    });
  }, []);

  const updateDeal = useCallback((id: string, updates: Partial<Deal>) => {
    setDeals(prev => {
      const next = prev.map(d => d.id === id ? { ...d, ...updates } : d);
      saveData(DEALS_KEY, next);
      return next;
    });
  }, []);

  const deleteDeal = useCallback((id: string) => {
    setDeals(prev => {
      const next = prev.filter(d => d.id !== id);
      saveData(DEALS_KEY, next);
      return next;
    });
  }, []);

  return { deals, addDeal, updateDeal, deleteDeal };
}

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>(() => loadData(ACTIVITIES_KEY, seedActivities));

  const addActivity = useCallback((a: Omit<Activity, 'id'>) => {
    setActivities(prev => {
      const next = [{ ...a, id: generateId() }, ...prev];
      saveData(ACTIVITIES_KEY, next);
      return next;
    });
  }, []);

  const deleteActivity = useCallback((id: string) => {
    setActivities(prev => {
      const next = prev.filter(a => a.id !== id);
      saveData(ACTIVITIES_KEY, next);
      return next;
    });
  }, []);

  return { activities, addActivity, deleteActivity };
}
