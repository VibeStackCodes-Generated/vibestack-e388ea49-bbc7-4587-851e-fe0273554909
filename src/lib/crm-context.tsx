import React, { createContext, useContext } from 'react';
import { useContacts, useDeals, useActivities, Contact, Deal, Activity, DealStage, ActivityType } from './store';

type CRMContextType = {
  contacts: Contact[];
  addContact: (c: Omit<Contact, 'id' | 'createdAt'>) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  deals: Deal[];
  addDeal: (d: Omit<Deal, 'id' | 'createdAt'>) => void;
  updateDeal: (id: string, updates: Partial<Deal>) => void;
  deleteDeal: (id: string) => void;
  activities: Activity[];
  addActivity: (a: Omit<Activity, 'id'>) => void;
  deleteActivity: (id: string) => void;
};

const CRMContext = createContext<CRMContextType | null>(null);

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const contactsStore = useContacts();
  const dealsStore = useDeals();
  const activitiesStore = useActivities();

  return (
    <CRMContext.Provider value={{ ...contactsStore, ...dealsStore, ...activitiesStore }}>
      {children}
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be used within CRMProvider');
  return ctx;
}
