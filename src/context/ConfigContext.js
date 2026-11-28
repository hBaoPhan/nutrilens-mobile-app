import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ApiConfig } from '../config/api';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [serverIp, setServerIp] = useState(ApiConfig.serverIp);
  const [serverPort, setServerPort] = useState(ApiConfig.serverPort);
  const [aiCustomUrl, setAiCustomUrl] = useState(ApiConfig.aiCustomUrl);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const cfg = await ApiConfig.loadConfig();
      if (!mounted) return;
      setServerIp(cfg.serverIp);
      setServerPort(cfg.serverPort);
      setAiCustomUrl(cfg.aiCustomUrl);
      setIsReady(true);
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const updateConfig = useCallback(async (newConfig) => {
    const saved = await ApiConfig.saveConfig(newConfig);
    setServerIp(saved.serverIp);
    setServerPort(saved.serverPort);
    setAiCustomUrl(saved.aiCustomUrl);
    return saved;
  }, []);

  const getBaseUrl = useCallback(() => ApiConfig.getBaseUrl(), [serverIp, serverPort]);
  const getAiServiceUrl = useCallback(
    () => ApiConfig.getAiServiceUrl(),
    [serverIp, serverPort, aiCustomUrl]
  );

  return (
    <ConfigContext.Provider
      value={{
        serverIp,
        serverPort,
        aiPort: serverPort,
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
