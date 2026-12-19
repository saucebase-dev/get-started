import { describe, expect, it } from 'vitest';
import type { GetStartedStep } from '../types';
import { groupSteps, nextStep } from './steps';

const step = (key: string, done = false): GetStartedStep => ({
    key,
    group: key.split('.')[0],
    title: key,
    description: '',
    action: {},
    done,
});

describe('groupSteps', () => {
    it("puts the guide's own steps first, then each module by name", () => {
        const groups = groupSteps([
            step('billing.stripe'),
            step('get-started.brand'),
            step('auth.admin'),
            step('billing.plan'),
            step('get-started.module'),
        ]);

        expect(groups.map((group) => group.name)).toEqual([
            'get-started',
            'auth',
            'billing',
        ]);
        expect(groups[2].steps.map((s) => s.key)).toEqual([
            'billing.stripe',
            'billing.plan',
        ]);
    });
});

describe('nextStep', () => {
    it('is the first step to do, in the order the guide lists them', () => {
        const steps = [
            step('billing.stripe'),
            step('get-started.brand', true),
            step('get-started.module'),
        ];

        expect(nextStep(steps)).toBe('get-started.module');
    });

    it('is null once everything is done', () => {
        expect(nextStep([step('get-started.brand', true)])).toBeNull();
    });
});
