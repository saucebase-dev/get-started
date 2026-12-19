/** One setup step, as the module's `Steps::all()` lists it. */
export interface GetStartedStep {
    key: string;
    /** Who owns the step: `get-started` for the guide's own, else a module's name. */
    group: string;
    title: string;
    description: string;
    action: { url?: string; label?: string; command?: string };
    done: boolean;
}
