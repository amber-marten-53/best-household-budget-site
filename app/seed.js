'use strict';
// Original sample household, recorded through 28 November 2026. Base unit: CNY.
window.NestSeed = {
  version: 1,
  month: '2026-11',
  currency: 'CNY',
  nextId: 100,
  categories: [
    { id: 'home', name: 'Home & rent', icon: 'home', color: '#285b50', planned: 8200 },
    { id: 'food', name: 'Groceries', icon: 'basket', color: '#7d9e77', planned: 2800 },
    { id: 'transport', name: 'Transport', icon: 'car', color: '#d9b96e', planned: 1200 },
    { id: 'utilities', name: 'Utilities', icon: 'bolt', color: '#8aa6a9', planned: 1500 },
    { id: 'dining', name: 'Dining out', icon: 'cup', color: '#cd8f76', planned: 1400 },
    { id: 'family', name: 'Family & care', icon: 'heart', color: '#a598b8', planned: 2600 },
    { id: 'joy', name: 'Little joys', icon: 'sun', color: '#c6b989', planned: 1000 },
    { id: 'health', name: 'Health', icon: 'plus', color: '#8eaaa0', planned: 1300 }
  ],
  transactions: [
    { id: 't01', date: '2026-11-01', type: 'income', category: 'salary', amount: 17500, note: 'Jia · November salary' },
    { id: 't02', date: '2026-11-01', type: 'expense', category: 'home', amount: 7800, note: 'Our apartment · monthly rent' },
    { id: 't03', date: '2026-11-02', type: 'expense', category: 'food', amount: 486.5, note: 'Weekly market & pantry staples' },
    { id: 't04', date: '2026-11-03', type: 'expense', category: 'transport', amount: 200, note: 'Metro cards · top-up' },
    { id: 't05', date: '2026-11-04', type: 'expense', category: 'utilities', amount: 328, note: 'Electricity · October usage' },
    { id: 't06', date: '2026-11-05', type: 'income', category: 'salary', amount: 11000, note: 'Wei · November salary' },
    { id: 't07', date: '2026-11-05', type: 'expense', category: 'family', amount: 1600, note: 'After-school club' },
    { id: 't08', date: '2026-11-06', type: 'expense', category: 'dining', amount: 238, note: 'Friday noodles with friends' },
    { id: 't09', date: '2026-11-07', type: 'expense', category: 'food', amount: 394.8, note: 'Fresh vegetables & breakfast supplies' },
    { id: 't10', date: '2026-11-08', type: 'expense', category: 'joy', amount: 168, note: 'A slow Sunday at the cinema' },
    { id: 't11', date: '2026-11-09', type: 'expense', category: 'utilities', amount: 149, note: 'Home internet' },
    { id: 't12', date: '2026-11-10', type: 'expense', category: 'health', amount: 360, note: 'Dental check-up' },
    { id: 't13', date: '2026-11-11', type: 'expense', category: 'transport', amount: 180, note: 'Bike repair & weekend taxi' },
    { id: 't14', date: '2026-11-12', type: 'expense', category: 'food', amount: 452.6, note: 'Weekly grocery shop' },
    { id: 't15', date: '2026-11-13', type: 'expense', category: 'dining', amount: 312, note: 'Family dumpling night' },
    { id: 't16', date: '2026-11-14', type: 'expense', category: 'family', amount: 280, note: 'School books & art supplies' },
    { id: 't17', date: '2026-11-15', type: 'expense', category: 'utilities', amount: 258, note: 'Two mobile plans' },
    { id: 't18', date: '2026-11-16', type: 'expense', category: 'home', amount: 240, note: 'Household cleaning supplies' },
    { id: 't19', date: '2026-11-17', type: 'expense', category: 'food', amount: 518.4, note: 'Fruit, rice & dinner ingredients' },
    { id: 't20', date: '2026-11-18', type: 'expense', category: 'health', amount: 86, note: 'Pharmacy essentials' },
    { id: 't21', date: '2026-11-19', type: 'expense', category: 'dining', amount: 194, note: 'Lunch at the neighborhood café' },
    { id: 't22', date: '2026-11-20', type: 'expense', category: 'transport', amount: 320, note: 'Metro top-up & train tickets' },
    { id: 't23', date: '2026-11-21', type: 'expense', category: 'joy', amount: 229, note: 'New books for rainy evenings' },
    { id: 't24', date: '2026-11-22', type: 'expense', category: 'food', amount: 476.7, note: 'Sunday market basket' },
    { id: 't25', date: '2026-11-23', type: 'expense', category: 'family', amount: 380, note: 'Winter shoes for Mei' },
    { id: 't26', date: '2026-11-24', type: 'expense', category: 'utilities', amount: 126, note: 'Water & gas' },
    { id: 't27', date: '2026-11-25', type: 'expense', category: 'dining', amount: 286, note: 'Dinner with grandparents' },
    { id: 't28', date: '2026-11-26', type: 'expense', category: 'food', amount: 214, note: 'Milk, eggs & a few good things' },
    { id: 't29', date: '2026-11-27', type: 'expense', category: 'transport', amount: 96, note: 'Taxi home in the rain' },
    { id: 't30', date: '2026-11-28', type: 'expense', category: 'joy', amount: 120, note: 'Flowers & a new plant' }
  ],
  goals: [
    { id: 'g1', name: 'A softer landing', subtitle: 'Our emergency fund', target: 50000, saved: 32500, icon: 'shield', color: '#285b50', deadline: '2027-06' },
    { id: 'g2', name: 'Somewhere by the sea', subtitle: 'Summer family getaway', target: 18000, saved: 10800, icon: 'sun', color: '#c99a52', deadline: '2027-07' },
    { id: 'g3', name: 'A kitchen to gather in', subtitle: 'Home improvement fund', target: 25000, saved: 7500, icon: 'home', color: '#8c85a3', deadline: '2027-10' }
  ],
  bills: [
    { id: 'b1', name: 'Apartment rent', category: 'home', amount: 7800, day: 1, autopay: true, paid: ['2026-11'] },
    { id: 'b2', name: 'After-school club', category: 'family', amount: 1600, day: 5, autopay: false, paid: ['2026-11'] },
    { id: 'b3', name: 'Home internet', category: 'utilities', amount: 149, day: 9, autopay: true, paid: ['2026-11'] },
    { id: 'b4', name: 'Mobile plans', category: 'utilities', amount: 258, day: 15, autopay: true, paid: ['2026-11'] },
    { id: 'b5', name: 'Electricity reserve', category: 'utilities', amount: 350, day: 29, autopay: false, paid: [] },
    { id: 'b6', name: 'Family music plan', category: 'joy', amount: 38, day: 30, autopay: true, paid: [] }
  ],
  // Explicit prior-month summary; no synthetic transaction history is implied.
  comparison: { month: '2026-10', income: 28500, categories: { home: 8120, food: 2690, transport: 1040, utilities: 910, dining: 1380, family: 2450, joy: 680, health: 740 } }
};
