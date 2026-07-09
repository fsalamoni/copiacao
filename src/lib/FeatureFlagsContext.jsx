import React, { createContext, useContext, useState } from 'react';

const FeatureFlagsContext = createContext({ flags: {}, setFlag: () => {} });

export const FeatureFlagsProvider = ({ children }) => {
  const [flags, setFlags] = useState({
    enableNewDashboard: false,
    enableAnalytics: false,
  });

  const setFlag = (name, value) => {
    setFlags((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <FeatureFlagsContext.Provider value={{ flags, setFlag }}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};

export const useFeatureFlags = () => useContext(FeatureFlagsContext);