export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  netMonthly: number;
  startDate?: string;
  seniorityYears?: number;
  years?: number;
  days?: number;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
}

export const initialEmployees: Employee[] = [
  { id: '1', name: 'BRENDA PALACIOS AQUINO', role: 'Responsable Sanitario', department: 'MEDICA', netMonthly: 28244.81, startDate: '01/05/2024', seniorityYears: 2.14247, years: 2, days: 15 },
  { id: '2', name: 'SARA VILLANUEVA PEREZ', role: 'Gerente de Operaciones', department: 'ADMON Y FINANZAS', netMonthly: 33374.50, startDate: '24/06/2024', seniorityYears: 1.99452, years: 2, days: 15 },
  { id: '3', name: 'RICARDO CANO GARCIA', role: 'Coordinador de Diseño', department: 'MERCADOTECNIA', netMonthly: 15000.01, startDate: '19/02/2025', seniorityYears: 1.33699, years: 1, days: 15 },
  { id: '4', name: 'IVAN MANUEL CAMPOS PALACIOS', role: 'Gerente Planeación y Finanzas', department: 'ADMON Y FINANZAS', netMonthly: 35000.00, startDate: '01/05/2025', seniorityYears: 1.14247, years: 1, days: 15 },
  { id: '5', name: 'EMMA HERNANDEZ CORTES', role: 'Gerente de Sistemas', department: 'SISTEMAS', netMonthly: 40000.00, startDate: '01/05/2025', seniorityYears: 1.14247, years: 1, days: 15 },
  { id: '6', name: 'JUAN ANTONIO AGUILAR ARELLANO', role: 'Responsable Clinica HSAI Patriotismo', department: 'MEDICA', netMonthly: 15000.00, startDate: '15/05/2025', seniorityYears: 1.10411, years: 1, days: 15 },
  { id: '7', name: 'VERONICA CARRION FALCON', role: 'Directora Medica', department: 'MEDICA', netMonthly: 60000.00, startDate: '01/06/2025', seniorityYears: 1.05753, years: 1, days: 15 },
  { id: '8', name: 'EDGAR GONZALEZ ALVARADO', role: 'Gerente de Mercadotecnia', department: 'MERCADOTECNIA', netMonthly: 46440.00, startDate: '09/06/2025', seniorityYears: 1.03562, years: 1, days: 15 },
  { id: '9', name: 'MARIANA RODRIGUEZ ROMERO', role: 'Coordinadora de Contenido', department: 'MERCADOTECNIA', netMonthly: 18891.65, startDate: '01/06/2025', seniorityYears: 1.05753, years: 1, days: 15 },
  { id: '10', name: 'CARLOS ALBERTO CUETO RAYGOZA', role: 'Aplicador', department: 'MEDICA', netMonthly: 14000.00, startDate: '01/08/2025', seniorityYears: 0.89041, years: 1, days: 15 },
  { id: '11', name: 'ANA PATRICIA ROJAS BALCAZAR', role: 'Coordinador', department: 'ADMON Y FINANZAS', netMonthly: 13000.01, startDate: '01/08/2025', seniorityYears: 0.89041, years: 1, days: 15 },
  { id: '12', name: 'JULIA ISABEL TAVERA SAN JUAN', role: 'Call Center para empresas', department: 'ADMON Y FINANZAS', netMonthly: 10000.00, startDate: '05/09/2025', seniorityYears: 0.79452, years: 1, days: 15 },
  { id: '13', name: 'DIEGO ARMANDO CRUZ BAUTISTA', role: 'ATENCION A CLIENTES', department: 'ADMON Y FINANZAS', netMonthly: 10000.00, startDate: '03/03/2026', seniorityYears: 0.30411, years: 0, days: 13 },
  { id: '14', name: 'EMMANUEL MANCILLA SILVA', role: 'Aplicador', department: 'MEDICA', netMonthly: 14000.00 },
  { id: '15', name: 'SYLVIA MELANIA CARDENAS MONTIEL', role: 'Directora de Ventas', department: 'VENTAS', netMonthly: 35000.00 },
  { id: '16', name: 'SANDRA MARISELA SALAS PEREZ', role: 'Ejecutiva de Ventas', department: 'VENTAS', netMonthly: 15000.00 },
  { id: '17', name: 'ARTURO RODRIGUEZ NUÑEZ', role: 'DG', department: '', netMonthly: 100000.00, startDate: '01/08/2025', seniorityYears: 0.89041, years: 1, days: 15 },
  { id: '18', name: 'ARTURO GIL CERON', role: 'Sistemas', department: '', netMonthly: 26000.00, startDate: '15/10/2025', seniorityYears: 0.68493, years: 1, days: 15 },
  { id: '19', name: 'DIEGO ARMANDO NOVERON MANZANARES', role: 'Sistemas', department: '', netMonthly: 6000.00, startDate: '13/10/2025', seniorityYears: 0.69041, years: 1, days: 15 },
];

export const initialFixedExpenses: FixedExpense[] = [
  { id: 'e1', name: 'Renta Barranca', amount: 29000 },
  { id: 'e2', name: 'AWS', amount: 1311 },
  { id: 'e3', name: 'Totalplay', amount: 895 },
  { id: 'e4', name: 'Mailchimp', amount: 697 },
  { id: 'e5', name: 'Chat Bot', amount: 11600 },
  { id: 'e6', name: 'Pago OUI', amount: 2890 },
  { id: 'e7', name: 'Maquila', amount: 12760 },
  { id: 'e8', name: 'Plexian (mail)', amount: 7676 },
  { id: 'e9', name: 'Servicios contables', amount: 7238 },
  { id: 'e10', name: 'Impuestos', amount: 0 },
  { id: 'e11', name: 'Luz (Mensualizado)', amount: 4611 / 2 },
  { id: 'e12', name: 'GNP Seguro', amount: 791 },
  { id: 'e13', name: 'Campaña Google', amount: 12000 },
  { id: 'e14', name: 'Despensa oficina', amount: 3000 },
];
