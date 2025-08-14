import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    properties: 'Properties',
    projects: 'Projects',
    customers: 'Customers',
    deals: 'Deals',
    analytics: 'Analytics',
    profile: 'Profile',
    logout: 'Logout',
    
    // Auth
    login: 'Login',
    signup: 'Sign Up',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    role: 'Role',
    broker: 'Broker',
    builder: 'Builder',
    
    // Common
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    loading: 'Loading...',
    noData: 'No data available',
    
    // Property Types
    plot: 'Plot',
    apartment: 'Apartment',
    house: 'House',
    
    // Property Fields
    address: 'Address',
    price: 'Price',
    listingType: 'Listing Type',
    sell: 'Sell',
    rent: 'Rent',
    ownerName: 'Owner Name',
    ownerContact: 'Owner Contact',
    hotProperty: 'Hot Property',
    
    // Status
    available: 'Available',
    sold: 'Sold',
    rented: 'Rented',
    underNegotiation: 'Under Negotiation',
    
    // Customer Status
    newLead: 'New Lead',
    contacted: 'Contacted',
    interested: 'Interested',
    siteVisitScheduled: 'Site Visit Scheduled',
    negotiating: 'Negotiating',
    dealClosed: 'Deal Closed',
    notInterested: 'Not Interested',
  },
  hi: {
    // Navigation
    dashboard: 'डैशबोर्ड',
    properties: 'संपत्तियां',
    projects: 'परियोजनाएं',
    customers: 'ग्राहक',
    deals: 'सौदे',
    analytics: 'विश्लेषण',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉग आउट',
    
    // Auth
    login: 'लॉग इन',
    signup: 'साइन अप',
    email: 'ईमेल',
    password: 'पासवर्ड',
    name: 'नाम',
    role: 'भूमिका',
    broker: 'दलाल',
    builder: 'बिल्डर',
    
    // Common
    add: 'जोड़ें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    save: 'सेव करें',
    cancel: 'रद्द करें',
    search: 'खोजें',
    filter: 'फ़िल्टर',
    export: 'निर्यात',
    loading: 'लोड हो रहा है...',
    noData: 'कोई डेटा उपलब्ध नहीं',
    
    // Property Types
    plot: 'प्लॉट',
    apartment: 'अपार्टमेंट',
    house: 'घर',
    
    // Property Fields
    address: 'पता',
    price: 'कीमत',
    listingType: 'लिस्टिंग प्रकार',
    sell: 'बेचना',
    rent: 'किराया',
    ownerName: 'मालिक का नाम',
    ownerContact: 'मालिक संपर्क',
    hotProperty: 'हॉट प्रॉपर्टी',
    
    // Status
    available: 'उपलब्ध',
    sold: 'बेचा गया',
    rented: 'किराए पर दिया',
    underNegotiation: 'बातचीत में',
    
    // Customer Status
    newLead: 'नया लीड',
    contacted: 'संपर्क किया',
    interested: 'रुचि रखता है',
    siteVisitScheduled: 'साइट विजिट निर्धारित',
    negotiating: 'बातचीत कर रहा',
    dealClosed: 'सौदा बंद',
    notInterested: 'रुचि नहीं',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
  };

  const t = (key) => {
    if (!language || !translations[language]) {
      return key;
    }
    return translations[language][key] || key;
  };

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t,
    isHindi: language === 'hi',
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};