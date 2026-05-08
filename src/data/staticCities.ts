import type { CityProfile, Landmark } from '@/types/city.types'

// Fremon, CA — primary CivicPlan AI demo city
// Represents a fast-growing American suburb facing infrastructure pressure
const FREMON_LANDMARKS: Landmark[] = [
  { name: 'Fremon Regional Medical Center', lat: 37.558, lng: -121.978, zone_type_id: 'HEALTH_HOSPITAL', category: 'Healthcare', data_source: 'estimated', w_deg: 0.007, h_deg: 0.005 },
  { name: 'South Emergency Gap (No Clinic)', lat: 37.530, lng: -121.960, zone_type_id: 'HEALTH_HOSPITAL', category: 'Healthcare', data_source: 'gap', w_deg: 0.009, h_deg: 0.007 },
  { name: 'Fremon Unified High School', lat: 37.572, lng: -121.995, zone_type_id: 'EDU_HIGH', category: 'Education', data_source: 'estimated', w_deg: 0.006, h_deg: 0.005 },
  { name: 'East Education District School', lat: 37.548, lng: -121.945, zone_type_id: 'EDU_HIGH', category: 'Education', data_source: 'estimated', w_deg: 0.006, h_deg: 0.005 },
  { name: 'Fremon Community College', lat: 37.580, lng: -121.970, zone_type_id: 'EDU_HIGH', category: 'Education', data_source: 'estimated', w_deg: 0.009, h_deg: 0.007 },
  { name: 'Fremon BART Station', lat: 37.557, lng: -122.058, zone_type_id: 'METRO_STATION', category: 'Transit', data_source: 'real', w_deg: 0.004, h_deg: 0.003 },
  { name: 'Central Bus Terminal', lat: 37.549, lng: -121.987, zone_type_id: 'BUS_STATION', category: 'Transit', data_source: 'estimated', w_deg: 0.003, h_deg: 0.003 },
  { name: 'North Transit Gap (Underserved)', lat: 37.593, lng: -121.972, zone_type_id: 'BUS_STATION', category: 'Transit', data_source: 'gap', w_deg: 0.006, h_deg: 0.005 },
  { name: 'Central Community Park', lat: 37.563, lng: -121.998, zone_type_id: 'PARK_SMALL', category: 'Parks & Green', data_source: 'estimated', w_deg: 0.008, h_deg: 0.006 },
  { name: 'Central Green Space Gap', lat: 37.545, lng: -122.005, zone_type_id: 'PARK_SMALL', category: 'Parks & Green', data_source: 'gap', w_deg: 0.007, h_deg: 0.006 },
  { name: 'New Housing Expansion Zone', lat: 37.530, lng: -121.975, zone_type_id: 'RES_MED_APARTMENT', category: 'Residential', data_source: 'estimated', w_deg: 0.014, h_deg: 0.010 },
  { name: 'South Affordable Housing', lat: 37.520, lng: -121.960, zone_type_id: 'RES_AFFORDABLE', category: 'Residential', data_source: 'estimated', w_deg: 0.009, h_deg: 0.007 },
  { name: 'Downtown Fremon Commercial Core', lat: 37.558, lng: -122.010, zone_type_id: 'COM_SMALL_SHOP', category: 'Commercial', data_source: 'estimated', w_deg: 0.010, h_deg: 0.006 },
]

export const STATIC_CITIES: CityProfile[] = [
  city(
    'fremon',
    'Fremon',
    'United States',
    37.548,
    -121.988,
    13,
    'Mediterranean',
    240000,
    62000,
    3.8,
    'Fast-growing suburb with unequal access to clinics, schools, transit, and parks as population expands south and east.',
    'Freeway corridors, rail access gaps, underserved southern districts, new housing pressure',
    [-122.10, 37.49, -121.90, 37.62],
    FREMON_LANDMARKS
  ),
]

function city(
  id: string,
  name: string,
  country: string,
  center_lat: number,
  center_lng: number,
  default_zoom: number,
  climate_zone: string,
  population_current: number,
  gdp_per_capita: number,
  urban_growth_rate: number,
  key_planning_challenge: string,
  expansion_constraint: string,
  bbox: [number, number, number, number],
  landmarks: Landmark[] = []
): CityProfile {
  return {
    id,
    name,
    country,
    center_lat,
    center_lng,
    default_zoom,
    climate_zone,
    population_current,
    gdp_per_capita,
    urban_growth_rate,
    key_planning_challenge,
    expansion_constraint,
    bbox,
    landmarks,
    historical_snapshots: [
      { year: 1970, population: Math.round(population_current * 0.35), area_km2: 120, key_event: 'Post-war suburban expansion begins' },
      { year: 1990, population: Math.round(population_current * 0.55), area_km2: 180, key_event: 'Tech boom drives rapid housing demand' },
      { year: 2010, population: Math.round(population_current * 0.80), area_km2: 240, key_event: 'Infrastructure gaps emerge in southern districts' },
      { year: 2025, population: population_current, area_km2: 290, key_event: 'Current planning baseline for CivicPlan AI analysis' },
    ],
  }
}
