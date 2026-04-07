import { MathChallenge, VerificationType, Alarm } from '@/types/alarm';

export interface ChallengeResult {
  success: boolean;
  message: string;
}

export class ChallengeService {
  static generateMathChallenge(difficulty: 'easy' | 'medium' | 'hard'): MathChallenge {
    let num1: number;
    let num2: number;
    let operator: '+' | '-' | '*' | '/';

    switch (difficulty) {
      case 'easy':
        // Simple addition/subtraction with small numbers
        num1 = Math.floor(Math.random() * 10) + 1;
        num2 = Math.floor(Math.random() * 10) + 1;
        operator = Math.random() > 0.5 ? '+' : '-';
        break;
      case 'medium':
        // Mixed operations with medium numbers
        num1 = Math.floor(Math.random() * 20) + 1;
        num2 = Math.floor(Math.random() * 10) + 1;
        const ops: ('+' | '-' | '*')[] = ['+', '-', '*'];
        operator = ops[Math.floor(Math.random() * ops.length)];
        break;
      case 'hard':
        // Complex operations
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 20) + 1;
        const hardOps: ('+' | '-' | '*' | '/')[] = ['+', '-', '*', '/'];
        operator = hardOps[Math.floor(Math.random() * hardOps.length)];
        
        // For division, ensure clean result
        if (operator === '/') {
          num1 = num2 * (Math.floor(Math.random() * 10) + 1);
        }
        break;
      default:
        num1 = 1;
        num2 = 1;
        operator = '+';
    }

    let answer: number;
    switch (operator) {
      case '+':
        answer = num1 + num2;
        break;
      case '-':
        answer = num1 - num2;
        break;
      case '*':
        answer = num1 * num2;
        break;
      case '/':
        answer = num1 / num2;
        break;
      default:
        answer = num1 + num2;
    }

    return { num1, num2, operator, answer };
  }

  static verifyMathAnswer(challenge: MathChallenge, userAnswer: number): ChallengeResult {
    const isCorrect = Math.abs(challenge.answer - userAnswer) < 0.01;
    
    return {
      success: isCorrect,
      message: isCorrect 
        ? 'Jawaban benar! Alarm dimatikan.' 
        : 'Jawaban salah. Coba lagi!',
    };
  }

  static getShakeTarget(difficulty: 'easy' | 'medium' | 'hard'): number {
    switch (difficulty) {
      case 'easy':
        return 10; // 10 shakes
      case 'medium':
        return 25; // 25 shakes
      case 'hard':
        return 50; // 50 shakes
      default:
        return 25;
    }
  }

  static getShakeDuration(difficulty: 'easy' | 'medium' | 'hard'): number {
    // Duration in milliseconds
    switch (difficulty) {
      case 'easy':
        return 5000; // 5 seconds
      case 'medium':
        return 10000; // 10 seconds
      case 'hard':
        return 20000; // 20 seconds
      default:
        return 10000;
    }
  }

  static verifyShake(shakeCount: number, target: number): ChallengeResult {
    const isComplete = shakeCount >= target;
    
    return {
      success: isComplete,
      message: isComplete
        ? `Bagus! Kamu telah menggoyangkan HP ${shakeCount} kali. Alarm dimatikan.`
        : `Goyangkan lebih kuat! ${shakeCount}/${target}`,
    };
  }

  static generateBarcodeChallenge(): string {
    // Generate a random barcode value for verification
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }

  static verifyBarcode(scannedValue: string, expectedValue: string): ChallengeResult {
    const isCorrect = scannedValue === expectedValue;
    
    return {
      success: isCorrect,
      message: isCorrect
        ? 'Barcode cocok! Alarm dimatikan.'
        : 'Barcode tidak cocok. Coba barcode lain!',
    };
  }

  static getChallengeDescription(type: VerificationType, difficulty: string): string {
    switch (type) {
      case 'math':
        return `Selesaikan soal matematika (${difficulty})`;
      case 'shake':
        const shakes = this.getShakeTarget(difficulty as 'easy' | 'medium' | 'hard');
        return `Goyangkan HP ${shakes} kali`;
      case 'barcode':
        return 'Scan barcode yang ditentukan';
      case 'none':
        return 'Tekan tombol stop';
      default:
        return 'Selesaikan tantangan';
    }
  }
}