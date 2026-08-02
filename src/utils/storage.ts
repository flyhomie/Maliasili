import { User, LocationItem, DealerRequest, ChatMessage, TradeRoute } from '../types';
import { DEFAULT_LOCATIONS, TRADE_ROUTES } from '../data/defaultData';

const USERS_KEY = 'maliasili_users';
const CURRENT_USER_KEY = 'maliasili_currentUser';
const AUTH_TOKEN_KEY = 'maliasili_auth_token';
const AUTH_SESSION_KEY = 'maliasili_auth_session';
const EXPLICIT_SIGNOUT_KEY = 'maliasili_explicit_signout';
const LOCATIONS_KEY = 'maliasili_locations';
const DEALER_REQUESTS_KEY = 'maliasili_dealerRequests';
const TRADE_ROUTES_KEY = 'maliasili_tradeRoutes';
const CHAT_HISTORY_KEY = 'maliasili_chatHistory';

export interface AuthSession {
  token: string;
  userId: string;
  userEmail: string;
  issuedAt: number;
}

export const DEFAULT_USERS: User[] = [
  {
    id: 'u_1',
    email: 'kili.prospector@maliasili.co.ke',
    password: 'password123',
    name: 'Kipchoge Keino',
    country: 'Kenya',
    role: 'user',
    dealerVerified: false,
  },
  {
    id: 'u_2',
    email: 'tsavo.dealer@maliasili.co.ke',
    password: 'password123',
    name: 'Tsavo Gemstones Ltd (Sammy Omari)',
    country: 'Kenya',
    role: 'dealer',
    dealerVerified: true,
    dealerInfo: {
      business: 'Tsavo Gemstones Ltd',
      reg: 'PVT-TSV9821',
      country: 'Kenya',
      category: 'Gemstone Dealer',
      status: 'approved',
    },
  },
  {
    id: 'u_3',
    email: 'geologist.amina@maliasili.co.ke',
    password: 'password123',
    name: 'Dr. Amina Mohamed',
    country: 'Tanzania',
    role: 'user',
    dealerVerified: false,
  },
];

export function getUsers(): User[] {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return parsed;
  } catch (e) {
    console.error('Error reading users from localStorage', e);
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch (e) {
    return null;
  }
}

export function generateAuthToken(user: User): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `mal_token_${user.id}_${timestamp}_${random}`;
}

export function verifyAuthToken(token: string): User | null {
  if (!token) return null;
  try {
    const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (storedToken !== token) return null;

    const sessionData = localStorage.getItem(AUTH_SESSION_KEY);
    if (sessionData) {
      const session: AuthSession = JSON.parse(sessionData);
      const users = getUsers();
      const matched = users.find(
        (u) => u.id === session.userId || u.email.toLowerCase() === session.userEmail.toLowerCase()
      );
      if (matched) return matched;
    }

    const currentStr = localStorage.getItem(CURRENT_USER_KEY);
    if (currentStr) {
      return JSON.parse(currentStr);
    }
    return null;
  } catch (e) {
    console.error('Error verifying auth token:', e);
    return null;
  }
}

export function getCurrentUser(): User | null {
  try {
    const isExplicitSignout = localStorage.getItem(EXPLICIT_SIGNOUT_KEY) === 'true';
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const sessionData = localStorage.getItem(AUTH_SESSION_KEY);
    const currentUserStr = localStorage.getItem(CURRENT_USER_KEY);

    // 1. If valid token and session exist, resolve user from saved users list
    if (token && sessionData) {
      const session: AuthSession = JSON.parse(sessionData);
      const users = getUsers();
      const matchedUser = users.find(
        (u) => u.id === session.userId || u.email.toLowerCase() === session.userEmail.toLowerCase()
      );

      if (matchedUser) {
        // Keep current user object synced in storage
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matchedUser));
        return matchedUser;
      }
    }

    // 2. Fallback to currentUserStr if token matches or is present
    if (token && currentUserStr) {
      return JSON.parse(currentUserStr);
    }

    // 3. If user explicitly signed out, do not auto-login
    if (isExplicitSignout) {
      return null;
    }

    // 4. Initial load scenario: restore or initialize persistent token for active account
    const users = getUsers();
    if (users.length > 0) {
      const initialUser = currentUserStr ? JSON.parse(currentUserStr) : users[0];
      const newToken = generateAuthToken(initialUser);
      const newSession: AuthSession = {
        token: newToken,
        userId: initialUser.id,
        userEmail: initialUser.email,
        issuedAt: Date.now(),
      };

      localStorage.setItem(AUTH_TOKEN_KEY, newToken);
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newSession));
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(initialUser));
      return initialUser;
    }

    return null;
  } catch (e) {
    console.error('Error reading currentUser from localStorage', e);
    return null;
  }
}

export function setCurrentUser(user: User | null): string | null {
  try {
    if (user) {
      localStorage.removeItem(EXPLICIT_SIGNOUT_KEY);
      
      const token = localStorage.getItem(AUTH_TOKEN_KEY) || generateAuthToken(user);
      const session: AuthSession = {
        token,
        userId: user.id,
        userEmail: user.email,
        issuedAt: Date.now(),
      };

      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

      // Ensure user is present in saved users array
      const users = getUsers();
      const existingIndex = users.findIndex(
        (u) => u.email.toLowerCase() === user.email.toLowerCase() || u.id === user.id
      );
      if (existingIndex > -1) {
        users[existingIndex] = { ...users[existingIndex], ...user };
      } else {
        users.unshift(user);
      }
      saveUsers(users);

      return token;
    } else {
      localStorage.setItem(EXPLICIT_SIGNOUT_KEY, 'true');
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
      return null;
    }
  } catch (e) {
    console.error('Error setting current user in localStorage', e);
    return null;
  }
}

export function removeSavedUser(userId: string): User[] {
  const users = getUsers().filter((u) => u.id !== userId);
  saveUsers(users);
  const current = getCurrentUser();
  if (current && current.id === userId) {
    const nextUser = users.length > 0 ? users[0] : null;
    setCurrentUser(nextUser);
  }
  return users;
}

export function getLocations(): LocationItem[] {
  try {
    const data = localStorage.getItem(LOCATIONS_KEY);
    if (!data) {
      localStorage.setItem(LOCATIONS_KEY, JSON.stringify(DEFAULT_LOCATIONS));
      return DEFAULT_LOCATIONS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading locations from localStorage', e);
    return DEFAULT_LOCATIONS;
  }
}

export function saveLocations(locations: LocationItem[]): void {
  localStorage.setItem(LOCATIONS_KEY, JSON.stringify(locations));
}

export function addLocation(location: LocationItem): LocationItem[] {
  const current = getLocations();
  const updated = [location, ...current];
  saveLocations(updated);
  return updated;
}

export function getDealerRequests(): DealerRequest[] {
  try {
    const data = localStorage.getItem(DEALER_REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading dealerRequests from localStorage', e);
    return [];
  }
}

export function saveDealerRequests(requests: DealerRequest[]): void {
  localStorage.setItem(DEALER_REQUESTS_KEY, JSON.stringify(requests));
}

export function addDealerRequest(req: DealerRequest): void {
  const current = getDealerRequests();
  saveDealerRequests([req, ...current]);
}

export function getChatHistory(): ChatMessage[] {
  try {
    const data = localStorage.getItem(CHAT_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function saveChatHistory(history: ChatMessage[]): void {
  localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(history));
}

export function getTradeRoutes(): TradeRoute[] {
  try {
    const data = localStorage.getItem(TRADE_ROUTES_KEY);
    if (!data) {
      localStorage.setItem(TRADE_ROUTES_KEY, JSON.stringify(TRADE_ROUTES));
      return TRADE_ROUTES;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading tradeRoutes from localStorage', e);
    return TRADE_ROUTES;
  }
}

export function saveTradeRoutes(routes: TradeRoute[]): void {
  localStorage.setItem(TRADE_ROUTES_KEY, JSON.stringify(routes));
}

export function addTradeRoute(route: TradeRoute): TradeRoute[] {
  const current = getTradeRoutes();
  const updated = [route, ...current];
  saveTradeRoutes(updated);
  return updated;
}
