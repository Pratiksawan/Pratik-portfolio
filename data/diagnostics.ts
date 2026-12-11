export interface DiagnosticCase {
  id: string;
  mode: "car" | "bike";
  regNo: string;
  vehicle: string;
  complaint: string;
  dialect: string;
  latency: string;
  paymentBadge: string;
  stockAlert?: string;
  predictions: {
    component: string;
    confidence: number;
    fault: string;
  }[];
  bom: {
    sku: string;
    desc: string;
    qty: number;
    unit_cost_inr: number;
  }[];
  estimated_labor_hours: number;
  deterministic_total_inr: number;
}

export const DIAGNOSTIC_CASES: DiagnosticCase[] = [
  {
    id: "case-creta",
    mode: "car",
    regNo: "MH46VL2545",
    vehicle: "Hyundai Creta SX 1.5L CRDi (2021)",
    complaint:
      "Gaddi 2000 RPM pe miss kar rahi hai, engine light jali hai aur highway pe average gir gaya.",
    dialect: "Hinglish Colloquial · Mumbai / Pune",
    latency: "394ms · Zod Verified",
    paymentBadge: "All Dues Clear",
    predictions: [
      {
        component: "Fuel Injector #3",
        confidence: 0.94,
        fault: "Clogged / Solenoid Stutter",
      },
      {
        component: "MAF Airflow Sensor",
        confidence: 0.81,
        fault: "Carbon Deposition",
      },
    ],
    bom: [
      {
        sku: "HYU-CRD-INJ3",
        desc: "Common Rail Injector Nozzle",
        qty: 1,
        unit_cost_inr: 4200,
      },
      {
        sku: "SRV-MAF-CLN",
        desc: "Ultrasonic MAF Clean & Recalibration",
        qty: 1,
        unit_cost_inr: 850,
      },
    ],
    estimated_labor_hours: 2.25,
    deterministic_total_inr: 5050,
  },
  {
    id: "case-swift",
    mode: "car",
    regNo: "MH12AB1234",
    vehicle: "Maruti Swift VXi 1.2L DualJet (2022)",
    complaint:
      "Subah start karne me lamba self leti hai aur AC on karte hi engine vibrate hota hai.",
    dialect: "Urban Hindi Colloquial",
    latency: "412ms · Zod Verified",
    paymentBadge: "Due: ₹1,500",
    stockAlert: "Low Stock Alert: Only 4 Pcs left in Bay Store",
    predictions: [
      {
        component: "Starter Relay / Battery",
        confidence: 0.89,
        fault: "Under-voltage (<11.8V)",
      },
      {
        component: "AC Compressor Pulley",
        confidence: 0.86,
        fault: "Bearing Friction",
      },
    ],
    bom: [
      {
        sku: "EXD-MF45-BAT",
        desc: "Exide Maintenance Free 45Ah",
        qty: 1,
        unit_cost_inr: 4800,
      },
      {
        sku: "MAR-PULY-IAC",
        desc: "Idler Pulley Assembly",
        qty: 1,
        unit_cost_inr: 1150,
      },
    ],
    estimated_labor_hours: 1.5,
    deterministic_total_inr: 5950,
  },
  {
    id: "case-classic",
    mode: "bike",
    regNo: "MH43CD8890",
    vehicle: "Royal Enfield Classic 350 (2023)",
    complaint:
      "Chain se kat-kat awaaz aa rahi hai aur rear brake press karne pe squeal aur play lagta hai.",
    dialect: "Workshop Floor Note · 2-Wheeler Bay",
    latency: "361ms · Zod Verified",
    paymentBadge: "UPI QR Ready",
    predictions: [
      {
        component: "Chain & Sprocket Kit",
        confidence: 0.93,
        fault: "Uneven link slack > 30mm",
      },
      {
        component: "Rear Disc Pads",
        confidence: 0.9,
        fault: "Glazed pad surface",
      },
    ],
    bom: [
      {
        sku: "RE-350-CHNKIT",
        desc: "Heavy-Duty Drive Chain & Sprocket",
        qty: 1,
        unit_cost_inr: 2450,
      },
      {
        sku: "RE-BRK-REAR",
        desc: "Sintered Rear Brake Pad Set",
        qty: 1,
        unit_cost_inr: 780,
      },
    ],
    estimated_labor_hours: 1.0,
    deterministic_total_inr: 3230,
  },
];

export interface SplitParticipant {
  initial: string;
  name: string;
  role: string;
  paidInr: number;
  shareInr: number;
  netInr: number;
  tone: "blue" | "green" | "amber" | "slate";
}

export interface SplitStage {
  id: string;
  label: string;
  expenseTitle: string;
  addedAmountInr: number;
  paidBy: string;
  splitRule: string;
  groupSpendInr: number;
  perPersonShareInr: number;
  participants: SplitParticipant[];
}

export const APNASPLIT_TRIP_STAGES: SplitStage[] = [
  {
    id: "stay",
    label: "The stay",
    expenseTitle: "Stay by the sea · Anjuna",
    addedAmountInr: 12000,
    paidBy: "Aarav",
    splitRule: "Equal split across 4 friends",
    groupSpendInr: 12000,
    perPersonShareInr: 3000,
    participants: [
      {
        initial: "A",
        name: "Aarav",
        role: "Android Organiser",
        paidInr: 12000,
        shareInr: 3000,
        netInr: 9000,
        tone: "green",
      },
      {
        initial: "K",
        name: "Kabir",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 3000,
        netInr: -3000,
        tone: "amber",
      },
      {
        initial: "M",
        name: "Meera",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 3000,
        netInr: -3000,
        tone: "amber",
      },
      {
        initial: "R",
        name: "Riya",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 3000,
        netInr: -3000,
        tone: "amber",
      },
    ],
  },
  {
    id: "ride",
    label: "The ride",
    expenseTitle: "Road-trip fuel & tolls (Pune → Goa)",
    addedAmountInr: 3600,
    paidBy: "Kabir",
    splitRule: "Equal split across 4 friends",
    groupSpendInr: 15600,
    perPersonShareInr: 3900,
    participants: [
      {
        initial: "A",
        name: "Aarav",
        role: "Android Organiser",
        paidInr: 12000,
        shareInr: 3900,
        netInr: 8100,
        tone: "green",
      },
      {
        initial: "K",
        name: "Kabir",
        role: "Web Guest (Added via browser)",
        paidInr: 3600,
        shareInr: 3900,
        netInr: -300,
        tone: "amber",
      },
      {
        initial: "M",
        name: "Meera",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 3900,
        netInr: -3900,
        tone: "amber",
      },
      {
        initial: "R",
        name: "Riya",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 3900,
        netInr: -3900,
        tone: "amber",
      },
    ],
  },
  {
    id: "dinner",
    label: "The dinner",
    expenseTitle: "Dinner, feet in the sand",
    addedAmountInr: 2400,
    paidBy: "Meera",
    splitRule: "Equal split · Firestore real-time sync",
    groupSpendInr: 18000,
    perPersonShareInr: 4500,
    participants: [
      {
        initial: "A",
        name: "Aarav",
        role: "Android Organiser",
        paidInr: 12000,
        shareInr: 4500,
        netInr: 7500,
        tone: "green",
      },
      {
        initial: "K",
        name: "Kabir",
        role: "Web Guest",
        paidInr: 3600,
        shareInr: 4500,
        netInr: -900,
        tone: "amber",
      },
      {
        initial: "M",
        name: "Meera",
        role: "Web Guest",
        paidInr: 2400,
        shareInr: 4500,
        netInr: -2100,
        tone: "amber",
      },
      {
        initial: "R",
        name: "Riya",
        role: "Web Guest",
        paidInr: 0,
        shareInr: 4500,
        netInr: -4500,
        tone: "amber",
      },
    ],
  },
  {
    id: "settled",
    label: "All clear",
    expenseTitle: "Minimal transfers settled via UPI QR",
    addedAmountInr: 0,
    paidBy: "3 UPI transfers clear all 4 balances",
    splitRule: "Kabir ₹900 + Meera ₹2,100 + Riya ₹4,500 → Aarav ₹7,500",
    groupSpendInr: 18000,
    perPersonShareInr: 4500,
    participants: [
      {
        initial: "A",
        name: "Aarav",
        role: "Receives ₹7,500",
        paidInr: 12000,
        shareInr: 4500,
        netInr: 0,
        tone: "blue",
      },
      {
        initial: "K",
        name: "Kabir",
        role: "Settled ₹900 via UPI",
        paidInr: 4500,
        shareInr: 4500,
        netInr: 0,
        tone: "blue",
      },
      {
        initial: "M",
        name: "Meera",
        role: "Settled ₹2,100 via UPI",
        paidInr: 4500,
        shareInr: 4500,
        netInr: 0,
        tone: "blue",
      },
      {
        initial: "R",
        name: "Riya",
        role: "Settled ₹4,500 via UPI",
        paidInr: 4500,
        shareInr: 4500,
        netInr: 0,
        tone: "blue",
      },
    ],
  },
];
