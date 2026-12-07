import { createContext, useContext } from 'react';

export interface AppealFormValues {
  appellantName: string;
  confirmCaseCode: string;
  evidenceUrl: string;
  rationale: string;
}

export type AppealFormErrors = Partial<Record<keyof AppealFormValues, string>>;

export interface FormContextValue {
  values: AppealFormValues;
  errors: AppealFormErrors;
  touched: Partial<Record<keyof AppealFormValues, boolean>>;
  isValid: boolean;
  handleChange: (name: keyof AppealFormValues, value: string) => void;
  handleBlur: (name: keyof AppealFormValues) => void;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue {
  const ctx = useContext(FormContext);
  if (!ctx) {
    throw new Error('useFormContext must be used inside a FormContext.Provider');
  }
  return ctx;
}
