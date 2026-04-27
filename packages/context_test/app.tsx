import React, { useState, useContext, createContext, useEffect, useCallback } from "react";

// 1. ОПРЕДЕЛЯЕМ ТИП КОНТЕКСТА (Та самая "Радиовышка")
type MiniContext = {
  initialState: { speed: number; topic: string };
  saveConfig: (newConfig: any) => void;
  publish: (topic: string, msg: any) => void;
};

const SuiteContext = createContext<MiniContext | undefined>(undefined);

// 2. ОСНОВНОЕ ПРИЛОЖЕНИЕ (Lichtblick Suite)
export default function LichtblickSuite() {
  // Хранилище настроек (Layout Store)
  const [globalConfig, setGlobalConfig] = useState({ speed: 5, topic: "/cmd_vel" });
  const [lastMessage, setLastMessage] = useState("");

  // Имитация отправки данных роботу
  const publish = (topic: string, msg: any) => {
    setLastMessage(`[ROBOT] Topic: ${topic} | Value: ${msg}`);
  };

  // Имитация сохранения конфига "на диск"
  const saveConfig = (newConfig: any) => {
    console.log("Saving to Disk...", newConfig);
    setGlobalConfig(newConfig);
  };

  const contextValue: MiniContext = {
    initialState: globalConfig,
    saveConfig,
    publish,
  };

  return (
    <SuiteContext.Provider value={contextValue}>
      <div style={{ display: "flex", gap: "20px", padding: "20px", background: "#eee", height: "100vh" }}>
        {/* Слева: Твоя панель */}
        <div style={{ flex: 2, background: "white", padding: "20px", border: "1px solid #ccc" }}>
          <h2>Твоя Панель (Teleop)</h2>
          <TeleopPanel />
        </div>

        {/* Справа: Панель настроек приложения */}
        <div style={{ flex: 1, background: "#fafafa", padding: "20px", border: "1px solid #ccc" }}>
          <h2>Настройки (Settings)</h2>
          <SettingsSidebar />
        </div>
        {/* Еще правее лог сообщений, имитирующий связь с роботом */}
      <div style={{ flex: 1, background: "#fafafa", padding: "20px", border: "1px solid #ccc" }}>
        <div style={{ color: "blue", fontSize: "12px" }}>
            <strong>Лог связи:</strong> <br /> {lastMessage}
          </div>
      </div>

      </div>
    </SuiteContext.Provider>
  );
}

// 3. ТВОЯ ПАНЕЛЬ (TeleopPanel)
function TeleopPanel() {
  const context = useContext(SuiteContext)!;
  
  // Инициализация из initialState (как в твоем коде)
  const [speed, setSpeed] = useState(context.initialState.speed);

  // Синхронизация: если конфиг на "вышке" изменился, обновляем локальное состояние
  useEffect(() => {
    setSpeed(context.initialState.speed);
  }, [context.initialState.speed]);

  const handleAction = () => {
    // Используем метод publish из контекста
    context.publish(context.initialState.topic, speed);
  };

  return (
    <div>
      <p>Текущая скорость: <strong>{speed}</strong></p>
      <p>Топик: <code>{context.initialState.topic}</code></p>
      <button onClick={handleAction} style={{ padding: "10px 20px", cursor: "pointer" }}>
        ОТПРАВИТЬ КОМАНДУ
      </button>
    </div>
  );
}

// 4. ПАНЕЛЬ НАСТРОЕК (То, что открывается сбоку)
function SettingsSidebar() {
  const context = useContext(SuiteContext)!;

  const handleChangeSpeed = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSpeed = Number(e.target.value);
    // Когда мы здесь сохраняем — Suite перерисует ВСЁ, и панель обновится
    context.saveConfig({ ...context.initialState, speed: newSpeed });
  };

  return (
    <div>
      <label>Изменить скорость:</label> <br />
      <input 
        type="range" min="1" max="100" 
        value={context.initialState.speed} 
        onChange={handleChangeSpeed} 
      />
      <p>Значение: {context.initialState.speed}</p>
    </div>
  );
}
