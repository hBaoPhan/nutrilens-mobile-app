import React, { createContext, useContext, useState, useEffect } from 'react';
import { ApiConfig } from '../config/api';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [serverIp, setServerIp] = useState(ApiConfig.serverIp);
  const [serverPort, setServerPort] = useState(ApiConfig.serverPort);
  const [aiPort, setAiPort] = useState(ApiConfig.aiPort);
  const [aiCustomUrl, setAiCustomUrl] = useState(ApiConfig.aiCustomUrl);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      await ApiConfig.loadConfig();
      setServerIp(ApiConfig.serverIp);
      setServerPort(ApiConfig.serverPort);
      setAiPort(ApiConfig.aiPort);
      setAiCustomUrl(ApiConfig.aiCustomUrl);
      setIsReady(true);
    }
    init();
  }, []);

  const updateConfig = async (newConfig) => {
    await ApiConfig.saveConfig(newConfig);
    if (newConfig.ip !== undefined) setServerIp(newConfig.ip);
    if (newConfig.port !== undefined) setServerPort(newConfig.port);
    if (newConfig.aiPort !== undefined) setAiPort(newConfig.aiPort);
    if (newConfig.aiCustomUrl !== undefined) setAiCustomUrl(newConfig.aiCustomUrl);
  };

  const getBaseUrl = () => ApiConfig.getBaseUrl();
  const getAiServiceUrl = () => ApiConfig.getAiServiceUrl();

  return (
    <ConfigContext.Provider
      value={{
        serverIp,
        serverPort,
        aiPort,
        aiCustomUrl,
        updateConfig,
        getBaseUrl,
        getAiServiceUrl,
        isReady,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) throw new Error('useConfig must be used within ConfigProvider');
  return context;
}
