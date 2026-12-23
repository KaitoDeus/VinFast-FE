export interface CarBrandCatalogItem {
  brand: string;
  country: string;
  models: string[];
}

export const CAR_CATEGORIES = [
  "Sedan",
  "SUV",
  "Crossover",
  "Hatchback",
  "Coupe",
  "Convertible",
  "MPV",
  "Pickup Truck",
  "Luxury",
  "Sports",
  "Compact",
  "E-Scooter",
] as const;

export type CarCategory = (typeof CAR_CATEGORIES)[number];

export const CAR_BRAND_CATALOG: CarBrandCatalogItem[] = [
  {
    brand: "VinFast",
    country: "Vietnam",
    models: ["VF 9", "VF 8", "VF 7", "VF 6", "VF 5", "VF 3", "VF e34", "Lux A2.0", "Lux SA2.0", "Klara S", "Feliz S", "Vento S"],
  },
  {
    brand: "Toyota",
    country: "Japan",
    models: ["Camry", "Corolla Altis", "Vios", "Corolla Cross", "Fortuner", "Land Cruiser", "Veloz Cross", "Innova Cross", "Hilux"],
  },
  {
    brand: "Honda",
    country: "Japan",
    models: ["Civic", "Accord", "City", "CR-V", "HR-V", "BR-V"],
  },
  {
    brand: "Hyundai",
    country: "South Korea",
    models: ["Elantra", "Sonata", "Accent", "Tucson", "Santa Fe", "Palisade", "Creta", "IONIQ 5", "IONIQ 6"],
  },
  {
    brand: "Kia",
    country: "South Korea",
    models: ["K3", "K5", "Seltos", "Sportage", "Sorento", "Carnival", "EV6", "EV9"],
  },
  {
    brand: "Mazda",
    country: "Japan",
    models: ["Mazda 2", "Mazda 3", "Mazda 6", "CX-3", "CX-5", "CX-8", "CX-30", "BT-50"],
  },
  {
    brand: "Ford",
    country: "USA",
    models: ["Ranger", "Everest", "Territory", "Explorer", "Mustang Mach-E"],
  },
  {
    brand: "Mercedes-Benz",
    country: "Germany",
    models: ["C-Class", "E-Class", "S-Class", "GLC", "GLE", "GLS", "EQE", "EQS", "AMG GT"],
  },
  {
    brand: "BMW",
    country: "Germany",
    models: ["3 Series", "5 Series", "7 Series", "X3", "X5", "X7", "i4", "iX", "Z4"],
  },
  {
    brand: "Audi",
    country: "Germany",
    models: ["A4", "A6", "A8", "Q3", "Q5", "Q7", "Q8", "e-tron GT"],
  },
  {
    brand: "Lexus",
    country: "Japan",
    models: ["ES 250", "LS 500", "NX 350", "RX 350", "LX 600", "LM 500h"],
  },
  {
    brand: "Porsche",
    country: "Germany",
    models: ["Macan", "Cayenne", "Panamera", "Taycan", "911 Carrera"],
  },
  {
    brand: "Tesla",
    country: "USA",
    models: ["Model 3", "Model Y", "Model S", "Model X", "Cybertruck"],
  },
  {
    brand: "Volkswagen",
    country: "Germany",
    models: ["Virtus", "Tiguan", "Teramont", "Touareg", "Viloran", "ID.4"],
  },
  {
    brand: "Mitsubishi",
    country: "Japan",
    models: ["Xpander", "Xforce", "Outlander", "Pajero Sport", "Triton"],
  },
  {
    brand: "Nissan",
    country: "Japan",
    models: ["Almera", "Kicks", "X-Trail", "Navara"],
  },
  {
    brand: "Chevrolet",
    country: "USA",
    models: ["Trailblazer", "Tahoe", "Bolt EV", "Camaro", "Colorado"],
  },
  {
    brand: "Volvo",
    country: "Sweden",
    models: ["S90", "XC40", "XC60", "XC90", "EX30"],
  },
  {
    brand: "Subaru",
    country: "Japan",
    models: ["Forester", "Outback", "WRX", "BRZ"],
  },
  {
    brand: "Suzuki",
    country: "Japan",
    models: ["Swift", "XL7", "Ertiga", "Jimny"],
  },
];
