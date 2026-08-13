'use strict';

/* Shared product catalog — referenced by charcuterie.js and checkout.js */

var TAX_RATE = 0.065;

var BOARDS = {
  small: {
    id: 'small', name: 'Small', fullName: 'Small Charcuterie Board',
    price: 70, serves: '2–4', size: '11.8″ × 7.87″',
    meats: { standard: 'Salami & Pepperoni', no_pork: 'Turkey (2 varieties)', no_meat: 'No Meat' },
    jamCount: 1, includesHoney: false,
    photo: 'assets/images/boards/small-board.jpg'
  },
  medium: {
    id: 'medium', name: 'Medium', fullName: 'Medium Charcuterie Board',
    price: 100, serves: '5–8', size: '13.38″ × 9.84″',
    meats: { standard: 'Salami & Pepperoni', no_pork: 'Turkey (2 varieties)', no_meat: 'No Meat' },
    jamCount: 1, includesHoney: true,
    photo: 'assets/images/boards/medium-board.jpg'
  },
  large: {
    id: 'large', name: 'Large', fullName: 'Large Charcuterie Board',
    price: 125, serves: '9–12', size: '17.7″ × 12.2″',
    meats: { standard: 'Salami, Pepperoni & Prosciutto', no_pork: 'Turkey (3 varieties)', no_meat: 'No Meat' },
    jamCount: 2, includesHoney: true,
    photo: 'assets/images/boards/large-board.jpg'
  }
};

var JAMS = [
  { id: 'red_raspberry', label: 'Red Raspberry' },
  { id: 'fig',           label: 'Fig' }
];

var CHOCOLATES = [
  { id: 'choc_pretzels', label: 'Chocolate Covered Pretzels' },
  { id: 'choc_nuts',     label: 'Chocolate Covered Nuts' }
];

var PICKLE_OPTIONS = [
  { id: 'pickles',     label: 'Cornichon Pickles' },
  { id: 'olives',      label: 'Spanish Olives' },
  { id: 'dried_fruit', label: 'Dried Fruit' },
  { id: 'neither',     label: 'Skip' }
];

var ADDONS = [
  { id: 'honey',      label: 'Honey Drizzle Jar',          desc: 'Local wildflower honey served alongside your board', price: 4,  smallOnly: true  },
  { id: 'gf_chips',   label: 'Gluten-Free Bread Chips',     desc: 'Upgrade to certified gluten-free chips',             price: 5,  smallOnly: false },
  { id: 'imp_cheese', label: 'High End Imported Cheeses',   desc: 'Upgrade to a selection of premium imported cheeses', price: 12, smallOnly: false }
];

/* ── Wine list ───────────────────────────────────────────────────
   Update each price to match what you charge per bottle before going live.
──────────────────────────────────────────────────────────────── */
var WINES = [
  /* Red */
  { id: 'w_19crimes',  type: 'red',   name: '19 Crimes Red Blend',                           region: '',                                price: 22 },
  { id: 'w_avv',       type: 'red',   name: 'Alexander Valley Vineyards Cabernet Sauvignon', region: 'Alexander Valley, Sonoma · 2022', price: 38 },
  { id: 'w_daou23',    type: 'red',   name: 'Daou Cabernet Sauvignon',                       region: 'Paso Robles · 2023',              price: 32 },
  { id: 'w_daou24',    type: 'red',   name: 'Daou Cabernet Sauvignon',                       region: 'Paso Robles · 2024',              price: 32 },
  { id: 'w_decoy_cab', type: 'red',   name: 'Decoy Cabernet Sauvignon',                      region: '2022',                            price: 28 },
  { id: 'w_decoy_mer', type: 'red',   name: 'Decoy Merlot',                                  region: '2022',                            price: 28 },
  { id: 'w_frank',     type: 'red',   name: 'Frank Family Vineyards Cabernet Sauvignon',     region: 'Napa Valley · 2022',              price: 55 },
  { id: 'w_hess_pn',   type: 'red',   name: 'Hess Select Pinot Noir',                        region: 'California · 2023',               price: 20 },
  { id: 'w_josh',      type: 'red',   name: 'Josh Cellars Cabernet Sauvignon',               region: '2022',                            price: 20 },
  { id: 'w_marques',   type: 'red',   name: 'Marqués de Cáceres Crianza Rioja',              region: 'Spain · 2020',                    price: 24 },
  { id: 'w_menage',    type: 'red',   name: 'Ménage à Trois Lavish Merlot',                  region: 'California · 2022',               price: 20 },
  { id: 'w_papi_mal',  type: 'red',   name: 'Papi Demi Sec Malbec',                          region: 'Central Valley, Chile · 2024',    price: 18 },
  { id: 'w_papi_mer',  type: 'red',   name: 'Papi Demi Sec Merlot',                          region: 'Central Valley, Chile · 2024',    price: 18 },
  /* White */
  { id: 'w_daou_ch',   type: 'white', name: 'Daou Chardonnay',                               region: 'Paso Robles · 2023',              price: 28 },
  { id: 'w_hess_ch',   type: 'white', name: 'Hess Select Chardonnay',                        region: 'California · 2024',               price: 20 },
  { id: 'w_kj_ch',     type: 'white', name: "Kendall-Jackson Vintner's Reserve Chardonnay",  region: 'California · 2023',               price: 24 },
  { id: 'w_kj_pg',     type: 'white', name: "Kendall-Jackson Vintner's Reserve Pinot Gris",  region: 'California · 2024',               price: 24 },
  { id: 'w_matua',     type: 'white', name: 'Matua Sauvignon Blanc',                         region: 'Marlborough, New Zealand · 2023', price: 20 },
  { id: 'w_papi_ch',   type: 'white', name: 'Papi Chardonnay Demi Sec',                      region: 'Central Valley, Chile · 2024',    price: 16 },
  { id: 'w_papi_mosc', type: 'white', name: 'Papi Moscato',                                  region: 'Chile',                           price: 16 },
  { id: 'w_papi_pg',   type: 'white', name: 'Papi Pinot Grigio Demi Sec',                    region: 'Italy · 2024',                    price: 16 },
  { id: 'w_santa',     type: 'white', name: 'Santa Marina Pinot Grigio',                     region: 'Italy · 2024',                    price: 20 },
  { id: 'w_sonoma',    type: 'white', name: 'Sonoma-Cutrer Sonoma Coast Chardonnay',         region: '2023',                            price: 30 },
  /* Rosé */
  { id: 'w_ck_wz',     type: 'rose',  name: 'CK Mondavi & Family White Zinfandel',           region: 'California',                      price: 16 }
];
