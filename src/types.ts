export type LocationType = 'gemstone' | 'mineral' | 'shop' | 'quarry' | 'trader' | 'equipment' | 'user' | 'discovery';

export type CountryCode = 'Kenya' | 'Tanzania' | 'Uganda' | 'Ethiopia' | 'Somalia';

export interface LocationItem {
  id: string;
  name: string;
  type: LocationType;
  county: string;
  country: CountryCode;
  lat: number;
  lng: number;
  value?: string;
  status?: 'active' | 'pending' | 'under_review';
  description?: string;
  shop?: string;
  contact?: string;
  specialty?: string;
  rating?: string;
  products?: string;
  material?: string;
  production?: string;
  verified?: boolean;
  userId?: string;
  userName?: string;
  photos?: string[];
  createdAt?: string;
  possessionType?: 'discovery' | 'possession' | 'standard';
  offeringDetails?: {
    weightOrQuantity?: string;
    purityGrade?: string;
    askingPrice?: string;
    cameraVerified?: boolean;
  };
}

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  country?: CountryCode;
  role: 'user' | 'dealer' | 'admin';
  dealerVerified?: boolean;
  dealerInfo?: {
    business: string;
    reg: string;
    country: CountryCode;
    category: 'Gemstone Dealer' | 'Gold & Bullion Buyer' | 'Mining Equipment Supplier' | 'Lapidary & Assay Lab';
    status: 'pending' | 'approved' | 'rejected';
  } | null;
}

export interface DealerRequest {
  id: string;
  userId: string;
  business: string;
  reg: string;
  country: CountryCode;
  category: string;
  licenseImage?: string;
  idImage: string;
  faceImage: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted: string;
}

export interface Commodity {
  id: string;
  name: string;
  price: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  category: 'Gemstone' | 'Precious Metal' | 'Industrial' | 'Construction' | 'Energy';
  countryOrigin?: string;
}

export interface TradeRoute {
  id: string;
  origin: string;
  destination: string;
  commodity: string;
  status: 'Active' | 'Pending' | 'Restricted';
  estimatedTime: string;
  securityLevel: 'High' | 'Medium' | 'Standard';
  transitCountries?: string[];
}

export interface ExportHub {
  id: string;
  name: string;
  country: CountryCode;
  type: 'Sea Port' | 'Air Cargo' | 'Dry Port' | 'Border Control';
  status: 'Active' | 'Pending' | 'Operational';
  capacity: string;
}

export interface LegalLicense {
  id: string;
  country: CountryCode;
  name: string;
  required: boolean;
  description: string;
  agency: string;
  validity: string;
}

export interface RegionData {
  regionName: string;
  country: CountryCode;
  depositsCount: number;
  valueMillions: number;
  topMinerals: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
