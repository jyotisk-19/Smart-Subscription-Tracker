export interface PasswordStrengthResult {
  score: number; // 0-4
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  color: string;
  issues: string[];
  valid: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const issues: string[] = [];
  let score = 0;

  if (!password || password.length < 8) {
    issues.push('At least 8 characters');
  } else {
    score += 1;
  }
  if (!/[a-z]/.test(password)) issues.push('A lowercase letter');
  else score += 0.5;

  if (!/[A-Z]/.test(password)) issues.push('An uppercase letter');
  else score += 0.5;

  if (!/[0-9]/.test(password)) issues.push('A number');
  else score += 1;

  if (!/[^A-Za-z0-9]/.test(password)) issues.push('A special character');
  else score += 1;

  if (password && password.length >= 12) score += 1;

  const finalScore = Math.max(0, Math.min(4, Math.round(score)));
  const labels: PasswordStrengthResult['label'][] = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#03DAC6'];

  return {
    score: finalScore,
    label: labels[finalScore],
    color: colors[finalScore],
    issues,
    valid: password.length >= 8 && issues.length <= 1,
  };
}

export const MIN_PASSWORD_LENGTH = 8;
