export type Mode = 'learn' | 'practice' | 'teach';

export type Assistant = {
  id: string;
  label: string;
  prompt: string;
  mode: Mode;
};

export type Access = {
  access: 'full' | 'team' | 'none';
  remaining: number;
};

export type User = {
  userEid: string;
};

export type ConversationMeta = {
  conversationId: string;
  title: string;
  mode: Mode;
};

export type InteractionUserMessage = {
  type: 'text';
  content: string;
  role: 'user';
};

export type InteractionAssistantMessage = {
  type: 'text' | 'status' | 'table' | 'error';
  content: string;
  role: 'assistant';
};

export type Interaction = {
  interactionId: string;
  messages: Array<InteractionUserMessage | InteractionAssistantMessage>;
};

export type Conversation = {
  interactions: Interaction[];
} & ConversationMeta;

export type Resp<
  T extends
  | { assistants: Assistant[] }
  | { conversations: ConversationMeta[] }
  | Conversation
  | ConversationMeta
  | Record<never, never>,
> =
  | {
    data: T & Access & User;
    error: null;
  }
  | {
    data: null;
    error: string;
  };

export type InteractionMetaChunk = Access &
  ConversationMeta &
  User & {
    interactionId: string;
  };

export type UserChunk = {
  type: 'text';
  content: string;
  role: 'user';
};

export type AssistantChunkStart = {
  type: 'start';
  role: 'assistant';
};

export type AssistantChunk = {
  type: 'text' | 'status' | 'table' | 'error';
  content: string;
  role: 'assistant';
};

export type AssistantChunkStop = {
  type: 'stop';
  success: boolean;
  role: 'assistant';
};

export type StreamEnd = {
  type: 'done';
};

export type StreamingInteraction = ReadableStream<
  | InteractionMetaChunk
  | UserChunk
  | AssistantChunkStart
  | AssistantChunk
  | AssistantChunkStop
  | StreamEnd
>;

export type Opts = {
  format?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  provider?: 'openai' | 'anthroptic' | 'mock';
  messageHistoryOverride?: Interaction[];
  agentic?: boolean;
  promptOverrides?: string[];
  [key: string]: unknown;
};

export type StreamingResp<T extends StreamingInteraction> =
  | {
    data: T;
    error: null;
  }
  | {
    data: null;
    error: string;
  };

export function isConversationMeta(obj: unknown): obj is ConversationMeta {
  if (typeof obj !== 'object' || obj === null) return false;

  const { conversationId, title, mode } = obj as Record<string, unknown>;

  return (
    typeof conversationId === 'string' &&
    typeof title === 'string' &&
    (mode === 'learn' || mode === 'practice' || mode === 'teach')
  );
}

export function isInteractionUserMessage(obj: unknown): obj is InteractionUserMessage {
  if (typeof obj !== 'object' || obj === null) return false;

  const { type, content, role } = obj as Record<string, unknown>;

  return type === 'text' && typeof content === 'string' && role === 'user';
}

export function isInteractionAssistantMessage(
  obj: unknown,
): obj is InteractionAssistantMessage {
  if (typeof obj !== 'object' || obj === null) return false;

  const { type, content, role } = obj as Record<string, unknown>;

  const validTypes = ['text', 'status', 'table', 'error'];

  return (
    validTypes.includes(type as string) &&
    typeof content === 'string' &&
    role === 'assistant'
  );
}

export function isAccess(obj: unknown): obj is Access {
  if (typeof obj !== 'object' || obj === null) return false;
  const { access, remaining } = obj as Record<string, unknown>;
  return (
    ['full', 'team', 'none'].includes(access as string) && typeof remaining === 'number'
  );
}

export function isUser(obj: unknown): obj is User {
  if (typeof obj !== 'object' || obj === null) return false;
  const { userEid } = obj as Record<string, unknown>;
  return typeof userEid === 'string';
}

export function isInteractionMetaChunk(obj: unknown): obj is InteractionMetaChunk {
  if (typeof obj !== 'object' || obj === null) return false;
  const { interactionId } = obj as Record<string, unknown>;

  return (
    isAccess(obj) &&
    isConversationMeta(obj) &&
    isUser(obj) &&
    typeof interactionId === 'string'
  );
}

export function isUserChunk(obj: unknown): obj is UserChunk {
  if (typeof obj !== 'object' || obj === null) return false;
  const { type, content, role } = obj as Record<string, unknown>;
  return type === 'text' && typeof content === 'string' && role === 'user';
}

export function isAssistantChunkStart(obj: unknown): obj is AssistantChunkStart {
  if (typeof obj !== 'object' || obj === null) return false;
  const { type, role } = obj as Record<string, unknown>;
  return type === 'start' && role === 'assistant';
}

export function isAssistantChunk(obj: unknown): obj is AssistantChunk {
  if (typeof obj !== 'object' || obj === null) return false;
  const { type, content, role } = obj as Record<string, unknown>;
  const validTypes = ['text', 'status', 'table', 'error'];
  return (
    validTypes.includes(type as string) &&
    typeof content === 'string' &&
    role === 'assistant'
  );
}

export function isAssistantChunkStop(obj: unknown): obj is AssistantChunkStop {
  if (typeof obj !== 'object' || obj === null) return false;
  const { type, success, role } = obj as Record<string, unknown>;
  return type === 'stop' && typeof success === 'boolean' && role === 'assistant';
}

export function isStreamEnd(obj: unknown): obj is StreamEnd {
  if (typeof obj !== 'object' || obj === null) return false;
  const { type } = obj as Record<string, unknown>;
  return type === 'done';
}

export function isAssistantMessagePart(
  obj: unknown,
): obj is AssistantChunkStart | AssistantChunk | AssistantChunkStop {
  if (typeof obj !== 'object' || obj === null) return false;

  if (isAssistantChunkStart(obj)) {
    return true;
  }

  if (isAssistantChunk(obj)) {
    return true;
  }

  if (isAssistantChunkStop(obj)) {
    return true;
  }

  return false;
}

// NOTE: use the base url 'https://pr-medicoach-api-develop.us.qa.medicuja.de/api' for all these requests

// GET /conversations/:user_eid
// async function fetchConversations(args: {
//   userEid: string
// }): Promise<Resp<ConversationMeta[]>>

// POST /conversations/:user_eid/conversation
// async function createConversation(args: {
//   userEid: string;
// }): Promise<Resp<ConversationMeta>>

// GET /conversations/:user_eid/conversation/:conversation_id
// async function fetchConversation(args: {
//   userEid: string;
//   conversationId: string
// }): Promise<Resp<Conversation>>

// DELETE /conversations/:user_eid/conversation/:conversation_id
// async function deleteConversation(args: {
//   userEid: string;
//   conversationId: string
// }): Promise<Resp<Record<never, never>>>

// POST /conversations/:user_eid/conversation/:conversation_id/interaction
// function createInteraction(args: {
//   userEid: string;
//   conversationId: string;
//   messageContent: string;
//   opts?: Opts
// }): StreamingResp<StreamingInteraction>

// GET /conversations/:user_eid/assistants
// async function fetchAssistants(args: { userEid: string} ): Promise<Assistant[]>

export type State = {
  assistants: Assistant[];
  mode: Mode;
  assistantId?: string;
  userEid: string;
  stage: string;
  status: 'initial' | 'errored' | 'ready' | 'loading';
  error: string | undefined;
  access: 'full' | 'team' | 'none';
  remaining: number;
  conversations: ConversationMeta[];
  conversationId?: string;
  conversationTitle: string;
  conversation?: Conversation;
  inFlightInteraction?: Array<InteractionUserMessage | InteractionAssistantMessage>;
  inFlightInteractionId?: string;
  textInput: string;
};

type Actions = {
  setMode: (mode: State['mode']) => void;
  setAssistantId: (assistantId: State['assistantId']) => void;
  setStatus: (status: State['status']) => void;
  setError: (error: State['error']) => void;
  setAccess: (access: State['access']) => void;
  setRemaining: (remaining: State['remaining']) => void;
  setTextInput: (textInput: State['textInput']) => void;
  setConversation: () => void;
  init: (args: { userEid?: State['userEid']; stage?: State['stage'] }) => void;
  setConversationId: (conversationId: State['conversationId']) => void;
  deleteConversation: (conversationId: string) => void;
  createConversation: () => void;
  createInteraction: (opts?: Opts) => void;
};

export type Store = State & Actions;

