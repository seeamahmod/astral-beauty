import {
  BangladeshColored32, UnitedStatesColored32, UnitedKingdomColored32, CanadaColored32, AustraliaColored32, IndiaColored32,
  UnitedArabEmiratesColored32, SaudiArabiaColored32, SingaporeColored32, MalaysiaColored32, GermanyColored32, FranceColored32,
  ItalyColored32, SpainColored32, NetherlandsColored32, SwedenColored32, IrelandColored32, JapanColored32, NewZealandColored32,
} from './icons'

/** Countries we ship to: ISO code, name, international dialling code and flag. */
export const COUNTRIES = [
  { code: 'BD', name: 'Bangladesh', dial: '+880', Flag: BangladeshColored32 },
  { code: 'US', name: 'United States', dial: '+1', Flag: UnitedStatesColored32 },
  { code: 'GB', name: 'United Kingdom', dial: '+44', Flag: UnitedKingdomColored32 },
  { code: 'CA', name: 'Canada', dial: '+1', Flag: CanadaColored32 },
  { code: 'AU', name: 'Australia', dial: '+61', Flag: AustraliaColored32 },
  { code: 'IN', name: 'India', dial: '+91', Flag: IndiaColored32 },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', Flag: UnitedArabEmiratesColored32 },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', Flag: SaudiArabiaColored32 },
  { code: 'SG', name: 'Singapore', dial: '+65', Flag: SingaporeColored32 },
  { code: 'MY', name: 'Malaysia', dial: '+60', Flag: MalaysiaColored32 },
  { code: 'DE', name: 'Germany', dial: '+49', Flag: GermanyColored32 },
  { code: 'FR', name: 'France', dial: '+33', Flag: FranceColored32 },
  { code: 'IT', name: 'Italy', dial: '+39', Flag: ItalyColored32 },
  { code: 'ES', name: 'Spain', dial: '+34', Flag: SpainColored32 },
  { code: 'NL', name: 'Netherlands', dial: '+31', Flag: NetherlandsColored32 },
  { code: 'SE', name: 'Sweden', dial: '+46', Flag: SwedenColored32 },
  { code: 'IE', name: 'Ireland', dial: '+353', Flag: IrelandColored32 },
  { code: 'JP', name: 'Japan', dial: '+81', Flag: JapanColored32 },
  { code: 'NZ', name: 'New Zealand', dial: '+64', Flag: NewZealandColored32 },
]

export const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]))
