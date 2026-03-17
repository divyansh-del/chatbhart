
export type AIProvider = 'Gemini' | 'DeepSeek' | 'Grok' | 'OpenRouter' | 'Ollama';

export interface ChatMetrics {
    latency: number;
    provider: AIProvider;
    // Added fields for extended metrics tracking
    tokens?: number;
    cost?: number;
    cached?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  metrics?: ChatMetrics;
}

export interface ChatSession {
  id: string;
  title: string;
  preview: string;
  updatedAt: number;
  messages: Message[];
}

export enum ViewMode {
  Chat = 'CHAT',
  Settings = 'SETTINGS',
  // Added missing view modes used in Sidebar navigation
  MARKETPLACE = 'MARKETPLACE',
  WORKFLOWS = 'WORKFLOWS',
  LIBRARY = 'LIBRARY'
}

export type Theme = 'System' | 'Dark' | 'Light';
export type ModelMode = 'Flash' | 'Pro' | 'Reasoning';

// Interface for external app integration definitions
export interface AppDefinition {
  app_id: string;
  display_name: string;
  logo_icon: string;
  description: string;
  color: string;
  auth_type: 'apiKey' | 'oauth2';
  oauth: {
    client_id: string;
    auth_url: string;
    token_url: string;
    scopes: string[];
  };
  actions: any[];
}

// Interface for user-app connection state
export interface AppConnection {
  user_id: string;
  app_id: string;
  access_token: string;
  refresh_token?: string;
  expires_at: number;
  scope?: any;
  updated_at: number;
  connected_email?: string;
}

// Interface for Sidebar navigation items
export interface SidebarItemProps {
  icon: any;
  label: string;
  onClick: () => void;
  active: boolean;
  badge?: string;
}

// Interface for custom GPT agent definitions
export interface GPT {
  id: string;
  name: string;
  description: string;
  author: string;
  systemInstruction: string;
  icon?: string;
  category?: string;
}

// Interface for saved media/chat library items
export interface LibraryItem {
  id: string;
  title: string;
  content: string;
  type: 'image' | 'chat' | 'doc';
  date: number;
}

// Interface for system developer configuration
export interface DeveloperSettings {
    debug_mode: boolean;
    primary_provider?: string;
    openrouter_key?: string;
}

// Interface for code editor state
export interface CanvasState {
    isOpen: boolean;
    content: string;
    language: string;
    title?: string;
}

// Interface for vector database memory configuration
export interface WeaviateSettings {
    enabled: boolean;
    endpoint: string;
    admin_key: string;
    viewer_key: string;
    index_name: string;
}

// Interface for tool feedback/reviews
export interface Review {
    id: string;
    userName: string;
    rating: number;
    comment: string;
    date: number;
}

// Interface for AI Tool Hub items
export interface AITool {
    id: string;
    tool_name: string;
    category: string;
    sub_category: string;
    description: string;
    website: string;
    tool_type: string;
    free_or_paid: string;
    login_required: string;
    difficulty_score: number;
    api_available: string;
    tags: string[];
    thumbnail?: string;
    avg_rating?: number;
    pricing?: string;
    features?: string[];
    performance?: string;
    sample_preview?: string;
    reviews?: Review[];
}

// Interface for visual workflow designer nodes
export interface WorkflowNode {
    toolId: string;
    toolName: string;
    order: number;
    status?: 'idle' | 'running' | 'success' | 'error';
    connectionLabel?: string;
    errorMessage?: string;
}

// Interface for individual steps in an agent workflow
export interface WorkflowStep {
    id: string;
    action: string;
    params: any;
    label?: string;
    status?: string;
}

// Interface for automated background agents
export interface AgentWorkflow {
    id: string;
    name: string;
    trigger: string;
    status: 'active' | 'paused';
    steps: WorkflowStep[];
    lastRun?: number;
    description?: string;
}

// Interface for conversational memory facts
export interface MemoryFact {
    id: string;
    key: string;
    value: string;
    timestamp: number;
    confidence: number;
}

// Interface for built-in AI tool definitions
export interface ToolDefinition {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: Record<string, any>;
        required: string[];
    };
}

// Interface for tool execution results
export interface ToolResult {
    toolName: string;
    result: any;
    error?: string;
}

export interface GeneralSettings {
  theme: Theme;
  accentColor: string;
  language: string;
}

export interface AppSettings {
  theme: Theme;
  layoutMode: string;
  accentColor: string;
  language: string;
  custom_instructions: string;
  memory_depth: number;
  general?: GeneralSettings;
  plugins?: {
      enabled: boolean;
  };
  personalization?: {
      custom_instructions: string;
      roast_mode: boolean;
  };
  brain?: {
      creativity_level: number;
      memory_depth: number;
      fact_check: boolean;
  };
  developer?: DeveloperSettings;
  data?: {
      save_history: boolean;
  };
  memory_config?: WeaviateSettings;
}

export const getColorVariants = (color: string = 'Blue') => {
    switch (color) {
        case 'Green': return { bg: 'bg-emerald-600', text: 'text-emerald-600', ring: 'focus:ring-emerald-500' };
        case 'Purple': return { bg: 'bg-purple-600', text: 'text-purple-600', ring: 'focus:ring-purple-500' };
        case 'Orange': return { bg: 'bg-orange-500', text: 'text-orange-500', ring: 'focus:ring-orange-500' };
        default: return { bg: 'bg-blue-600', text: 'text-blue-600', ring: 'focus:ring-blue-500' };
    }
};
