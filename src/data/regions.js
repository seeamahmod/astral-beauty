// States, provinces and regions for countries whose addresses need one — pure data, shared by
// the checkout page and the /api/order function (which checks the value is in the list).
// Each list is [code, name]. `postal` is the country's name for its postal code.

export const REGIONS = {
  US: { label: 'State', postal: 'ZIP code', list: [
    ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'],
    ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
    ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'],
    ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'],
    ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
    ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'],
    ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'],
    ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
  ] },
  CA: { label: 'Province / territory', postal: 'Postal code', list: [
    ['AB', 'Alberta'], ['BC', 'British Columbia'], ['MB', 'Manitoba'], ['NB', 'New Brunswick'], ['NL', 'Newfoundland and Labrador'],
    ['NS', 'Nova Scotia'], ['NT', 'Northwest Territories'], ['NU', 'Nunavut'], ['ON', 'Ontario'], ['PE', 'Prince Edward Island'],
    ['QC', 'Quebec'], ['SK', 'Saskatchewan'], ['YT', 'Yukon'],
  ] },
  AU: { label: 'State / territory', postal: 'Postcode', list: [
    ['ACT', 'Australian Capital Territory'], ['NSW', 'New South Wales'], ['NT', 'Northern Territory'], ['QLD', 'Queensland'],
    ['SA', 'South Australia'], ['TAS', 'Tasmania'], ['VIC', 'Victoria'], ['WA', 'Western Australia'],
  ] },
  IN: { label: 'State / union territory', postal: 'PIN code', list: [
    ['AN', 'Andaman and Nicobar Islands'], ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'], ['AS', 'Assam'], ['BR', 'Bihar'],
    ['CH', 'Chandigarh'], ['CT', 'Chhattisgarh'], ['DH', 'Dadra and Nagar Haveli and Daman and Diu'], ['DL', 'Delhi'], ['GA', 'Goa'],
    ['GJ', 'Gujarat'], ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu and Kashmir'], ['JH', 'Jharkhand'], ['KA', 'Karnataka'],
    ['KL', 'Kerala'], ['LA', 'Ladakh'], ['LD', 'Lakshadweep'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'], ['MN', 'Manipur'],
    ['ML', 'Meghalaya'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OR', 'Odisha'], ['PY', 'Puducherry'], ['PB', 'Punjab'], ['RJ', 'Rajasthan'],
    ['SK', 'Sikkim'], ['TN', 'Tamil Nadu'], ['TG', 'Telangana'], ['TR', 'Tripura'], ['UP', 'Uttar Pradesh'], ['UT', 'Uttarakhand'],
    ['WB', 'West Bengal'],
  ] },
  BD: { label: 'Division', postal: 'Postal code', list: [
    ['BAR', 'Barishal'], ['CTG', 'Chattogram'], ['DHA', 'Dhaka'], ['KHU', 'Khulna'], ['MYM', 'Mymensingh'], ['RAJ', 'Rajshahi'],
    ['RAN', 'Rangpur'], ['SYL', 'Sylhet'],
  ] },
  MY: { label: 'State / federal territory', postal: 'Postcode', list: [
    ['JHR', 'Johor'], ['KDH', 'Kedah'], ['KTN', 'Kelantan'], ['KUL', 'Kuala Lumpur'], ['LBN', 'Labuan'], ['MLK', 'Melaka'],
    ['NSN', 'Negeri Sembilan'], ['PHG', 'Pahang'], ['PNG', 'Penang'], ['PRK', 'Perak'], ['PLS', 'Perlis'], ['PJY', 'Putrajaya'],
    ['SBH', 'Sabah'], ['SWK', 'Sarawak'], ['SGR', 'Selangor'], ['TRG', 'Terengganu'],
  ] },
  AE: { label: 'Emirate', postal: 'Postal code', list: [
    ['AZ', 'Abu Dhabi'], ['AJ', 'Ajman'], ['DU', 'Dubai'], ['FU', 'Fujairah'], ['RK', 'Ras Al Khaimah'], ['SH', 'Sharjah'], ['UQ', 'Umm Al Quwain'],
  ] },
  SA: { label: 'Region', postal: 'Postal code', list: [
    ['01', 'Riyadh'], ['02', 'Makkah'], ['03', 'Madinah'], ['04', 'Eastern Province'], ['05', 'Al-Qassim'], ['06', 'Ha’il'], ['07', 'Tabuk'],
    ['08', 'Northern Borders'], ['09', 'Jazan'], ['10', 'Najran'], ['11', 'Al-Bahah'], ['12', 'Al-Jawf'], ['14', 'Asir'],
  ] },
  JP: { label: 'Prefecture', postal: 'Postal code', list: [
    ['01', 'Hokkaido'], ['02', 'Aomori'], ['03', 'Iwate'], ['04', 'Miyagi'], ['05', 'Akita'], ['06', 'Yamagata'], ['07', 'Fukushima'],
    ['08', 'Ibaraki'], ['09', 'Tochigi'], ['10', 'Gunma'], ['11', 'Saitama'], ['12', 'Chiba'], ['13', 'Tokyo'], ['14', 'Kanagawa'],
    ['15', 'Niigata'], ['16', 'Toyama'], ['17', 'Ishikawa'], ['18', 'Fukui'], ['19', 'Yamanashi'], ['20', 'Nagano'], ['21', 'Gifu'],
    ['22', 'Shizuoka'], ['23', 'Aichi'], ['24', 'Mie'], ['25', 'Shiga'], ['26', 'Kyoto'], ['27', 'Osaka'], ['28', 'Hyogo'], ['29', 'Nara'],
    ['30', 'Wakayama'], ['31', 'Tottori'], ['32', 'Shimane'], ['33', 'Okayama'], ['34', 'Hiroshima'], ['35', 'Yamaguchi'], ['36', 'Tokushima'],
    ['37', 'Kagawa'], ['38', 'Ehime'], ['39', 'Kochi'], ['40', 'Fukuoka'], ['41', 'Saga'], ['42', 'Nagasaki'], ['43', 'Kumamoto'],
    ['44', 'Oita'], ['45', 'Miyazaki'], ['46', 'Kagoshima'], ['47', 'Okinawa'],
  ] },
  DE: { label: 'State (Land)', postal: 'Postleitzahl', list: [
    ['BW', 'Baden-Württemberg'], ['BY', 'Bavaria'], ['BE', 'Berlin'], ['BB', 'Brandenburg'], ['HB', 'Bremen'], ['HH', 'Hamburg'],
    ['HE', 'Hesse'], ['MV', 'Mecklenburg-Vorpommern'], ['NI', 'Lower Saxony'], ['NW', 'North Rhine-Westphalia'], ['RP', 'Rhineland-Palatinate'],
    ['SL', 'Saarland'], ['SN', 'Saxony'], ['ST', 'Saxony-Anhalt'], ['SH', 'Schleswig-Holstein'], ['TH', 'Thuringia'],
  ] },
  NZ: { label: 'Region', postal: 'Postcode', list: [
    ['AUK', 'Auckland'], ['BOP', 'Bay of Plenty'], ['CAN', 'Canterbury'], ['GIS', 'Gisborne'], ['HKB', 'Hawke’s Bay'], ['MWT', 'Manawatū-Whanganui'],
    ['MBH', 'Marlborough'], ['NSN', 'Nelson'], ['NTL', 'Northland'], ['OTA', 'Otago'], ['STL', 'Southland'], ['TKI', 'Taranaki'],
    ['TAS', 'Tasman'], ['WKO', 'Waikato'], ['WGN', 'Wellington'], ['WTC', 'West Coast'],
  ] },
}

// Countries without a region list still get a country-specific postal code label.
const POSTAL = { GB: 'Postcode', IE: 'Eircode', SG: 'Postal code', SE: 'Postnummer', NL: 'Postcode', FR: 'Code postal', IT: 'CAP', ES: 'Código postal' }

export const regionsFor = (country) => REGIONS[country] || null
export const postalLabel = (country) => REGIONS[country]?.postal || POSTAL[country] || 'Postal code'

/** Name for a region code, e.g. ('US', 'CA') → 'California'. */
export const regionName = (country, code) => REGIONS[country]?.list.find(([c]) => c === code)?.[1] || ''

/** True when the country needs no region, or `code` is one of its regions. */
export const isValidRegion = (country, code) => !REGIONS[country] || REGIONS[country].list.some(([c]) => c === code)
