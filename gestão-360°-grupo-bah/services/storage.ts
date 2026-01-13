
import { MonthlyReport, RestaurantName } from '../types';

const STORAGE_KEY = 'bah_wine_mgmt_data';

export const initialData: MonthlyReport[] = [
  {
    month: '2025-12',
    notes: 'Tendência de crescimento das vendas de vinhos ao longo do ano com queda acentuada em Dezembro.',
    restaurants: {
      [RestaurantName.BRIQUE]: {
        sales: 8471,
        bottlesSold: 43,
        glassesSold: 51,
        avgPrice: 151.74,
        cmv: 41,
        wineGlassStock: 20,
        sparklingGlassStock: 18,
        bottleStock: 365
      },
      [RestaurantName.QUINTANA]: {
        sales: 12793,
        bottlesSold: 76,
        glassesSold: 9,
        avgPrice: 163.83,
        cmv: 45,
        wineGlassStock: 60,
        sparklingGlassStock: 27,
        bottleStock: 383
      },
      [RestaurantName.VERISSIMO]: {
        sales: 14699,
        bottlesSold: 79,
        glassesSold: 58,
        avgPrice: 157.96,
        cmv: 43,
        wineGlassStock: 60,
        sparklingGlassStock: 38,
        bottleStock: 262
      },
      [RestaurantName.VISTTA]: {
        sales: 15563,
        bottlesSold: 67,
        glassesSold: 27,
        avgPrice: 232.28,
        cmv: 37,
        wineGlassStock: 69,
        sparklingGlassStock: 27,
        bottleStock: 251
      },
      [RestaurantName.HAMPEL]: {
        sales: 12789,
        bottlesSold: 72,
        glassesSold: 36,
        avgPrice: 160.13,
        cmv: 46,
        wineGlassStock: 68,
        sparklingGlassStock: 216,
        bottleStock: 242
      },
      [RestaurantName.NAPOLI]: {
        sales: 0,
        bottlesSold: 0,
        glassesSold: 10,
        avgPrice: 0,
        cmv: 0,
        wineGlassStock: 0,
        sparklingGlassStock: 0,
        bottleStock: 0
      }
    }
  }
];

export const loadReports = (): MonthlyReport[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(stored);
};

export const saveReport = (report: MonthlyReport) => {
  const reports = loadReports();
  const index = reports.findIndex(r => r.month === report.month);
  if (index >= 0) {
    reports[index] = { ...reports[index], ...report, restaurants: { ...reports[index].restaurants, ...report.restaurants } };
  } else {
    reports.push(report);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
};

export const saveMultipleReports = (newReports: MonthlyReport[]) => {
  const reports = loadReports();
  newReports.forEach(newReport => {
    const index = reports.findIndex(r => r.month === newReport.month);
    if (index >= 0) {
      // Mesclar dados de restaurantes mantendo os outros
      reports[index] = { 
        ...reports[index], 
        ...newReport, 
        restaurants: { ...reports[index].restaurants, ...newReport.restaurants } 
      };
    } else {
      reports.push(newReport);
    }
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
};

export const deleteReport = (month: string) => {
  const reports = loadReports();
  const filtered = reports.filter(r => r.month !== month);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};
