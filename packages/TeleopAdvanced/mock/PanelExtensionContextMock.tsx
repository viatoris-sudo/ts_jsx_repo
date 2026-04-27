

// mock/PanelExtensionContext_mock.ts

export type PanelExtensionContext = {
  readonly panelElement: HTMLDivElement;
  readonly initialState: unknown;
  readonly layout: any; // Используем any для упрощения внутренних типов
  readonly dataSourceProfile?: string;
  
  // Методы управления состоянием
  watch: (field: string) => void;
  saveState: (state: any) => void;
  setParameter: (name: string, value: any) => void;
  setVariable: (name: string, value: any) => void;
  setSharedPanelState: (state: any) => void;
  setPreviewTime: (time: number | undefined) => void;
  
  // Работа с данными (ROS/MCAP)
  subscribe: (topics: any) => void;
  unsubscribeAll: () => void;
  subscribeAppSettings: (settings: string[]) => void;
  advertise?: (topic: string, schemaName: string, options?: any) => void;
  unadvertise?: (topic: string) => void;
  publish?: (topic: string, message: unknown) => void;
  callService?: (service: string, request: unknown) => Promise<unknown>;
  
  // Отрисовка и настройки
  onRender?: (renderState: any, done: () => void) => void;
  updatePanelSettingsEditor: (settings: any) => void;
  setDefaultPanelTitle: (defaultTitle: string | undefined) => void;
  unstable_subscribeMessageRange: (args: any) => () => void;
};

// Вспомогательная функция для создания объекта в Stories
export const createMockContext = (overrides: Partial<PanelExtensionContext> = {}): PanelExtensionContext => ({
  panelElement: typeof document !== 'undefined' ? document.createElement('div') : {} as any,
  initialState: {},
  layout: {},
  watch: () => {},
  saveState: () => {},
  setParameter: () => {},
  setVariable: () => {},
  setSharedPanelState: () => {},
  setPreviewTime: () => {},
  subscribe: () => {},
  unsubscribeAll: () => {},
  subscribeAppSettings: () => {},
  advertise: () => {},
  publish: () => {},
  updatePanelSettingsEditor: () => {},
  setDefaultPanelTitle: () => {},
  unstable_subscribeMessageRange: () => () => {},
  ...overrides,
} as PanelExtensionContext);
