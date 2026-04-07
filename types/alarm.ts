export type VerificationType = 'math' | 'shake' | 'barcode' | 'none';

export interface Alarm {
  id: string;
  time: string; // Format: "HH:mm"
  label: string;
  isActive: boolean;
  repeatDays: number[]; // 0 = Sunday, 1 = Monday, etc.
  verificationType: VerificationType;
  verificationDifficulty: 'easy' | 'medium' | 'hard';
  sound: string;
  vibrate: boolean;
  snoozeEnabled: boolean;
  snoozeDuration: number; // minutes
  createdAt: number;
  updatedAt: number;
}

export interface MathChallenge {
  num1: number;
  num2: number;
  operator: '+' | '-' | '*' | '/';
  answer: number;
}

export const DEFAULT_ALARM: Omit<Alarm, 'id' | 'createdAt' | 'updatedAt'> = {
  time: '07:00',
  label: 'Alarm',
  isActive: true,
  repeatDays: [1, 2, 3, 4, 5], // Mon-Fri
  verificationType: 'math',
  verificationDifficulty: 'medium',
  sound: 'default',
  vibrate: true,
  snoozeEnabled: true,
  snoozeDuration: 5,
};

export const DAYS_OF_WEEK = [
  { label: 'Min', value: 0, full: 'Minggu' },
  { label: 'Sen', value: 1, full: 'Senin' },
  { label: 'Sel', value: 2, full: 'Selasa' },
  { label: 'Rab', value: 3, full: 'Rabu' },
  { label: 'Kam', value: 4, full: 'Kamis' },
  { label: 'Jum', value: 5, full: 'Jumat' },
  { label: 'Sab', value: 6, full: 'Sabtu' },
];

export const VERIFICATION_OPTIONS = [
  { label: 'Matematika', value: 'math' as VerificationType, description: 'Selesaikan soal matematika' },
  { label: 'Goyangkan HP', value: 'shake' as VerificationType, description: 'Goyangkan HP 30 detik' },
  { label: 'Scan Barcode', value: 'barcode' as VerificationType, description: 'Scan barcode di ruangan lain' },
  { label: 'Tidak Ada', value: 'none' as VerificationType, description: 'Tekan tombol stop saja' },
];

export const SOUND_OPTIONS = [
  { label: 'Default', value: 'default' },
  { label: 'Loud Alarm', value: 'loud' },
  { label: 'Gentle', value: 'gentle' },
  { label: 'Emergency', value: 'emergency' },
];
