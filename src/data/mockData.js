// src/data/mockData.js
export const mockAQIData = {
  location: {
    name: 'Indore',
    state: 'Madhya Pradesh',
    country: 'India',
    aqi: 86,
    status: 'Moderate',
    lastUpdated: '2025-11-02 19:00',
    coordinates: [22.7196, 75.8577]
  },
  weather: {
    temp: 25,
    condition: 'Mist',
    humidity: 65,
    windSpeed: 2.5,
    uvIndex: 3
  },
  pollutants: [
    { name: 'PM2.5', fullName: 'Particulate Matter', value: 34, unit: 'µg/m³', color: '#59B61F', level: 'Good' },
    { name: 'PM10', fullName: 'Particulate Matter', value: 67, unit: 'µg/m³', color: '#EA8C34', level: 'Moderate' },
    { name: 'CO', fullName: 'Carbon Monoxide', value: 126, unit: 'µg/m³', color: '#59B61F', level: 'Good' },
    { name: 'SO2', fullName: 'Sulfur Dioxide', value: 19, unit: 'ppb', color: '#59B61F', level: 'Good' },
    { name: 'NO2', fullName: 'Nitrogen Dioxide', value: 31, unit: 'ppb', color: '#59B61F', level: 'Good' },
    { name: 'O3', fullName: 'Ozone', value: 42, unit: 'ppb', color: '#59B61F', level: 'Good' }
  ],
  historicalData: {
    '12hrs': [
      { time: '07 PM', aqi: 89 }, { time: '08 PM', aqi: 96 }, { time: '09 PM', aqi: 97 },
      { time: '10 PM', aqi: 104 }, { time: '11 PM', aqi: 121 }, { time: '12 AM', aqi: 131 },
      { time: '01 AM', aqi: 139 }, { time: '02 AM', aqi: 144 }, { time: '03 AM', aqi: 160 },
      { time: '04 AM', aqi: 155 }, { time: '05 AM', aqi: 148 }, { time: '06 AM', aqi: 142 }
    ],
    '24hrs': Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      aqi: Math.floor(Math.random() * 100) + 50
    }))
  },
  rankings: [
    { rank: 1, city: 'Barnala', country: 'India', aqi: 1362, status: 'Hazardous', whoComparison: '91x' },
    { rank: 2, city: 'Delhi', country: 'India', aqi: 456, status: 'Hazardous', whoComparison: '45x' },
    { rank: 3, city: 'Lahore', country: 'Pakistan', aqi: 398, status: 'Hazardous', whoComparison: '38x' },
    { rank: 4, city: 'Dhaka', country: 'Bangladesh', aqi: 267, status: 'Unhealthy', whoComparison: '26x' },
    { rank: 5, city: 'Mumbai', country: 'India', aqi: 198, status: 'Unhealthy', whoComparison: '19x' }
  ]
};
