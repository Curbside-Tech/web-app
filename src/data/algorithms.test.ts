import { describe, expect, it } from 'vitest';
import { ALGORITHMS, type TreatmentAlgorithm } from './algorithms';

const TERMINAL_STEPS = new Set(['er', 'form']);

/**
 * Links that point at a question that doesn't exist yet, waiting on the clinical team.
 * The app shows a safe "can't continue online" message for these instead of a blank card.
 * Remove an entry once the clinicians supply the missing step. Any NEW broken link fails the build.
 */
const PENDING_CLINICAL_INPUT = [{ algorithm: 'uti', from: 'q2_surg', option: 'NO', to: 'q5' }];

function isPending(algorithmId: string, from: string, option: string, to: string) {
  return PENDING_CLINICAL_INPUT.some(
    (p) => p.algorithm === algorithmId && p.from === from && p.option === option && p.to === to,
  );
}

/** Every answer path from the first question to its outcome, e.g. "q1:FEMALE > q2:NO > … => form". */
function enumeratePaths(algorithm: TreatmentAlgorithm): string[] {
  const paths: string[] = [];
  const walk = (stepId: string, trail: string[], visited: Set<string>) => {
    if (TERMINAL_STEPS.has(stepId) || !Object.hasOwn(algorithm.questions, stepId)) {
      const outcome = TERMINAL_STEPS.has(stepId) ? stepId : `MISSING(${stepId})`;
      paths.push(`${trail.join(' > ')} => ${outcome}`);
      return;
    }
    if (visited.has(stepId)) throw new Error(`Cycle in ${algorithm.id} at ${stepId}`);
    const question = algorithm.questions[stepId];
    for (const option of question.options ?? []) {
      walk(option.nextStep, [...trail, `${stepId}:${option.label}`], new Set([...visited, stepId]));
    }
  };
  walk(algorithm.startQuestionId, [], new Set());
  return paths;
}

describe.each(Object.values(ALGORITHMS))('triage algorithm "$id"', (algorithm) => {
  it('is registered under its own id', () => {
    expect(ALGORITHMS[algorithm.id]).toBe(algorithm);
  });

  it('starts at a question that exists', () => {
    expect(algorithm.questions).toHaveProperty(algorithm.startQuestionId);
  });

  it('keys every question by its own id', () => {
    for (const [key, question] of Object.entries(algorithm.questions)) {
      expect(question.id).toBe(key);
    }
  });

  it('gives every button question at least two options with unique labels', () => {
    for (const question of Object.values(algorithm.questions)) {
      if (question.type !== 'button') continue;
      const labels = (question.options ?? []).map((o) => o.label);
      expect(labels.length, question.id).toBeGreaterThanOrEqual(2);
      expect(new Set(labels).size, question.id).toBe(labels.length);
    }
  });

  it('links every answer to an existing question or an outcome (er / form)', () => {
    const broken: string[] = [];
    for (const question of Object.values(algorithm.questions)) {
      for (const option of question.options ?? []) {
        const next = option.nextStep;
        const resolves = TERMINAL_STEPS.has(next) || Object.hasOwn(algorithm.questions, next);
        if (!resolves && !isPending(algorithm.id, question.id, option.label, next)) {
          broken.push(`${question.id} --${option.label}--> ${next}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('reaches every question from the start (no orphans)', () => {
    const reached = new Set<string>();
    for (const path of enumeratePaths(algorithm)) {
      for (const step of path.split(' => ')[0].split(' > ')) reached.add(step.split(':')[0]);
    }
    expect([...reached].sort()).toEqual(Object.keys(algorithm.questions).sort());
  });

  it('has no cycles and can end in both outcomes', () => {
    const outcomes = enumeratePaths(algorithm).map((p) => p.split(' => ')[1]);
    expect(outcomes).toContain('er');
    expect(outcomes).toContain('form');
  });

  // Change control: any change to the clinical routing shows up as a snapshot diff,
  // which must be checked against the protocol the clinicians supplied before updating.
  it('matches the clinician-approved routing (snapshot)', () => {
    expect(enumeratePaths(algorithm)).toMatchSnapshot();
  });
});

describe('pending clinical input', () => {
  it('lists only links that are still actually missing', () => {
    for (const p of PENDING_CLINICAL_INPUT) {
      const question = ALGORITHMS[p.algorithm].questions[p.from];
      const option = question.options?.find((o) => o.label === p.option);
      expect(option?.nextStep).toBe(p.to);
      expect(ALGORITHMS[p.algorithm].questions).not.toHaveProperty(p.to);
    }
  });
});
